import { supabase } from "./supabaseClient";

export type PaymentProvider = "manual" | "chapa" | "telebirr";
export type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";
export type OrderStatus = "pending" | "approved" | "rejected";

export type OrderRow = {
  id: string;
  user_id: string;
  book_id: string;
  amount: number;
  payment_reference: string | null;
  payment_note: string | null;
  proof_url: string | null;
  status: OrderStatus;
  payment_provider: PaymentProvider;
  tx_ref: string | null;
  checkout_url: string | null;
  payment_status: PaymentStatus;
  paid_at: string | null;
  verified_at: string | null;
  created_at: string;

  user_name?: string;
  user_email?: string | null;
  user_phone?: string | null;
  book_title?: string;
};

export type CreateOrderInput = {
  bookId: string;
  amount: number;
  paymentProvider?: PaymentProvider;
  paymentReference?: string;
  paymentNote?: string;
  proofUrl?: string;
};

type RawOrder = {
  id: string;
  user_id: string;
  book_id: string;
  amount: number;
  payment_reference: string | null;
  payment_note: string | null;
  proof_url: string | null;
  status: OrderStatus;
  payment_provider: PaymentProvider;
  tx_ref: string | null;
  checkout_url: string | null;
  payment_status: PaymentStatus;
  paid_at: string | null;
  verified_at: string | null;
  created_at: string;
};

type ProfileSummary = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
};

type BookSummary = {
  id: string;
  title: string;
};

export async function createOrder(input: CreateOrderInput) {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;

  if (!userId) {
    throw new Error("Please login before requesting access.");
  }

  const { data, error } = await supabase
    .from("orders")
    .insert({
      user_id: userId,
      book_id: input.bookId,
      amount: input.amount,
      payment_reference: input.paymentReference || null,
      payment_note: input.paymentNote || null,
      proof_url: input.proofUrl || null,
      status: "pending",
      payment_provider: input.paymentProvider || "manual",
      payment_status: "pending",
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as OrderRow;
}

export async function fetchAdminOrders() {
  const { data: orderData, error: orderError } = await supabase
    .from("orders")
    .select(
      "id, user_id, book_id, amount, payment_reference, payment_note, proof_url, status, payment_provider, tx_ref, checkout_url, payment_status, paid_at, verified_at, created_at"
    )
    .order("created_at", { ascending: false });

  if (orderError) throw new Error(orderError.message);

  const orders = (orderData ?? []) as RawOrder[];

  const userIds = Array.from(new Set(orders.map((order) => order.user_id)));
  const bookIds = Array.from(new Set(orders.map((order) => order.book_id)));

  const profilesById: Record<string, ProfileSummary> = {};
  const booksById: Record<string, BookSummary> = {};

  if (userIds.length > 0) {
    const { data: profileData, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, email, phone")
      .in("id", userIds);

    if (profileError) throw new Error(profileError.message);

    for (const profile of (profileData ?? []) as ProfileSummary[]) {
      profilesById[profile.id] = profile;
    }
  }

  if (bookIds.length > 0) {
    const { data: bookData, error: bookError } = await supabase
      .from("books")
      .select("id, title")
      .in("id", bookIds);

    if (bookError) throw new Error(bookError.message);

    for (const book of (bookData ?? []) as BookSummary[]) {
      booksById[book.id] = book;
    }
  }

  return orders.map((order) => ({
    ...order,
    user_name: profilesById[order.user_id]?.full_name || "Unknown user",
    user_email: profilesById[order.user_id]?.email || null,
    user_phone: profilesById[order.user_id]?.phone || null,
    book_title: booksById[order.book_id]?.title || "Unknown book",
  })) as OrderRow[];
}

export async function approveOrder(orderId: string) {
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, user_id, book_id, payment_provider")
    .eq("id", orderId)
    .maybeSingle();

  if (orderError) throw new Error(orderError.message);
  if (!order) throw new Error("Order not found.");

  const now = new Date().toISOString();

  const { error: updateError } = await supabase
    .from("orders")
    .update({
      status: "approved",
      payment_status:
        order.payment_provider === "chapa" ? undefined : "paid",
      paid_at: order.payment_provider === "chapa" ? undefined : now,
      verified_at: now,
      updated_at: now,
    })
    .eq("id", orderId);

  if (updateError) throw new Error(updateError.message);

  const { data: existingAccess } = await supabase
    .from("book_access")
    .select("id")
    .eq("user_id", order.user_id)
    .eq("book_id", order.book_id)
    .maybeSingle();

  if (!existingAccess) {
    const { error: accessError } = await supabase.from("book_access").insert({
      user_id: order.user_id,
      book_id: order.book_id,
      order_id: order.id,
      access_type: "purchase",
    });

    if (accessError) throw new Error(accessError.message);
  }
}
export async function rejectOrder(orderId: string) {
  const { error } = await supabase
    .from("orders")
    .update({
      status: "rejected",
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);

  if (error) throw new Error(error.message);
}