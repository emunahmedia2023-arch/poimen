import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const CHAPA_SECRET_KEY = process.env.CHAPA_SECRET_KEY;
const APP_URL = process.env.APP_URL || "http://localhost:5173";

function requireEnv() {
  const missing = [];

  if (!SUPABASE_URL) missing.push("VITE_SUPABASE_URL");
  if (!SUPABASE_ANON_KEY) missing.push("VITE_SUPABASE_ANON_KEY");
  if (!SUPABASE_SERVICE_ROLE_KEY) missing.push("SUPABASE_SERVICE_ROLE_KEY");
  if (!CHAPA_SECRET_KEY) missing.push("CHAPA_SECRET_KEY");

  if (missing.length > 0) {
    throw new Error(`Missing server env: ${missing.join(", ")}`);
  }
}

async function getUserFromRequest(req) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.replace("Bearer ", "");

  if (!token) {
    throw new Error("Login required.");
  }

  const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const { data, error } = await authClient.auth.getUser(token);

  if (error || !data.user) {
    throw new Error("Invalid session.");
  }

  return data.user;
}

export default async function handler(req, res) {
  try {
    requireEnv();

    if (req.method !== "POST") {
      return res.status(405).json({ error: "Method not allowed." });
    }

    const user = await getUserFromRequest(req);
    const { bookId } = req.body || {};

    if (!bookId) {
      return res.status(400).json({ error: "Book ID is required." });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });

    const { data: profile, error: profileError } = await admin
      .from("profiles")
      .select("id, full_name, email, phone, account_status")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError) {
      throw new Error(profileError.message);
    }

    if (!profile) {
      return res.status(403).json({ error: "Profile not found." });
    }

    if (profile.account_status === "banned" || profile.account_status === "deleted") {
      return res.status(403).json({ error: "This account is not active." });
    }

    const { data: book, error: bookError } = await admin
      .from("books")
      .select("id, title, price, is_free, status")
      .eq("id", bookId)
      .maybeSingle();

    if (bookError) {
      throw new Error(bookError.message);
    }

    if (!book || book.status !== "published") {
      return res.status(404).json({ error: "Book not found." });
    }

    if (book.is_free || Number(book.price || 0) <= 0) {
      return res.status(400).json({ error: "This book is free. No payment needed." });
    }

    const txRef = `POIMEN-${Date.now()}-${book.id.slice(0, 8)}`;
    const amount = Number(book.price || 0);

    const { data: order, error: orderError } = await admin
      .from("orders")
      .insert({
        user_id: user.id,
        book_id: book.id,
        amount,
        status: "pending",
        payment_provider: "chapa",
        payment_status: "pending",
        tx_ref: txRef,
        payment_reference: txRef,
        payment_note: "Chapa checkout initialized",
      })
      .select("*")
      .single();

    if (orderError) {
      throw new Error(orderError.message);
    }

    const names = (profile.full_name || "Poimen Reader").trim().split(" ");
    const firstName = names[0] || "Poimen";
    const lastName = names.slice(1).join(" ") || "Reader";
    const email = profile.email || user.email || `poimen-${user.id}@example.com`;

    const chapaPayload = {
      amount: String(amount),
      currency: "ETB",
      email,
      first_name: firstName,
      last_name: lastName,
      phone_number: profile.phone || undefined,
      tx_ref: txRef,
      callback_url: `${APP_URL}/api/chapa/verify?tx_ref=${encodeURIComponent(txRef)}`,
      return_url: `${APP_URL}/payment/callback?tx_ref=${encodeURIComponent(txRef)}`,
      customization: {
        title: "Poimen Ministry Library",
        description: `Payment for ${book.title}`,
      },
    };

    const chapaResponse = await fetch("https://api.chapa.co/v1/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${CHAPA_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(chapaPayload),
    });

    const chapaData = await chapaResponse.json();

    if (!chapaResponse.ok || !chapaData?.data?.checkout_url) {
      await admin
        .from("orders")
        .update({
          payment_status: "failed",
          provider_response: chapaData,
        })
        .eq("id", order.id);

      return res.status(400).json({
        error: chapaData?.message || "Failed to initialize Chapa payment.",
        details: chapaData,
      });
    }

    await admin
      .from("orders")
      .update({
        checkout_url: chapaData.data.checkout_url,
        provider_response: chapaData,
      })
      .eq("id", order.id);

    return res.status(200).json({
      orderId: order.id,
      txRef,
      checkoutUrl: chapaData.data.checkout_url,
    });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Server error.",
    });
  }
}