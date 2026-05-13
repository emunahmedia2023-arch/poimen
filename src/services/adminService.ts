import { supabase } from "./supabaseClient";
import type { TargetType } from "./engagementService";

export type AdminProfileRow = {
  id: string;
  full_name: string;
  email: string | null;
  phone: string | null;
  role: "user" | "admin";
  account_status: "active" | "banned" | "deleted";
  banned_reason: string | null;
  banned_at: string | null;
  deleted_at: string | null;
  created_at: string;
};

export type AdminCommentRow = {
  id: string;
  target_type: TargetType;
  target_id: string;
  user_id: string;
  body: string;
  is_hidden: boolean;
  created_at: string;
  user_name: string;
  user_email: string | null;
  target_title: string;
};

export type DashboardStats = {
  totalBooks: number;
  publishedBooks: number;
  draftBooks: number;
  totalOrders: number;
  pendingOrders: number;
  approvedOrders: number;
  rejectedOrders: number;
  totalUsers: number;
  totalComments: number;
  visibleComments: number;
  hiddenComments: number;
  totalGallery: number;
  totalUpdates: number;
  totalLoves: number;
  totalDownloads: number;
};

type RawComment = {
  id: string;
  target_type: TargetType;
  target_id: string;
  user_id: string;
  body: string;
  is_hidden: boolean;
  created_at: string;
};

type TargetTitle = {
  id: string;
  title: string;
};

type BookStatsRow = {
  id: string;
  status: "draft" | "published";
  download_count: number | null;
};

type OrderStatsRow = {
  id: string;
  status: "pending" | "approved" | "rejected";
};

type CommentStatsRow = {
  id: string;
  is_hidden: boolean;
};

export async function fetchAdminUsers() {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, phone, role, account_status, banned_reason, banned_at, deleted_at, created_at"
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as AdminProfileRow[];
}

export async function updateUserRole(userId: string, role: "user" | "admin") {
  const { error } = await supabase
    .from("profiles")
    .update({
      role,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) throw new Error(error.message);
}

export async function banUser(userId: string, reason: string) {
  const { error } = await supabase
    .from("profiles")
    .update({
      account_status: "banned",
      banned_reason: reason || "Banned by admin",
      banned_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) throw new Error(error.message);
}

export async function unbanUser(userId: string) {
  const { error } = await supabase
    .from("profiles")
    .update({
      account_status: "active",
      banned_reason: null,
      banned_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) throw new Error(error.message);
}

export async function softDeleteUser(userId: string) {
  const { error } = await supabase
    .from("profiles")
    .update({
      account_status: "deleted",
      deleted_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) throw new Error(error.message);
}

export async function restoreUser(userId: string) {
  const { error } = await supabase
    .from("profiles")
    .update({
      account_status: "active",
      deleted_at: null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", userId);

  if (error) throw new Error(error.message);
}

export async function fetchAdminComments() {
  const { data: commentData, error: commentError } = await supabase
    .from("comments")
    .select("id, target_type, target_id, user_id, body, is_hidden, created_at")
    .order("created_at", { ascending: false });

  if (commentError) throw new Error(commentError.message);

  const comments = (commentData ?? []) as RawComment[];

  const userIds = Array.from(
    new Set(comments.map((comment) => comment.user_id))
  );

  const profileMap: Record<
    string,
    { full_name: string; email: string | null }
  > = {};

  if (userIds.length > 0) {
    const { data: profiles, error: profileError } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", userIds);

    if (profileError) throw new Error(profileError.message);

    for (const profile of profiles ?? []) {
      profileMap[profile.id] = {
        full_name: profile.full_name,
        email: profile.email,
      };
    }
  }

  const titleMap: Record<string, string> = {};

  async function loadTitles(
    type: TargetType,
    tableName: "books" | "gallery_items" | "updates"
  ) {
    const ids = Array.from(
      new Set(
        comments
          .filter((comment) => comment.target_type === type)
          .map((comment) => comment.target_id)
      )
    );

    if (ids.length === 0) return;

    const { data } = await supabase.from(tableName).select("id, title").in("id", ids);

    for (const item of (data ?? []) as TargetTitle[]) {
      titleMap[item.id] = item.title;
    }
  }

  await Promise.all([
    loadTitles("book", "books"),
    loadTitles("gallery", "gallery_items"),
    loadTitles("update", "updates"),
  ]);

  return comments.map((comment) => {
    const profile = profileMap[comment.user_id];

    return {
      ...comment,
      user_name: profile?.full_name || "Unknown user",
      user_email: profile?.email || null,
      target_title: titleMap[comment.target_id] || "Unknown target",
    };
  }) as AdminCommentRow[];
}

export async function setCommentHidden(commentId: string, hidden: boolean) {
  const { error } = await supabase
    .from("comments")
    .update({ is_hidden: hidden })
    .eq("id", commentId);

  if (error) throw new Error(error.message);
}

export async function deleteComment(commentId: string) {
  const { error } = await supabase.from("comments").delete().eq("id", commentId);

  if (error) throw new Error(error.message);
}

export async function fetchAdminDashboardStats(): Promise<DashboardStats> {
  const [
    booksResult,
    ordersResult,
    usersResult,
    commentsResult,
    galleryResult,
    updatesResult,
    lovesResult,
  ] = await Promise.all([
    supabase.from("books").select("id, status, download_count"),
    supabase.from("orders").select("id, status"),
    supabase.from("profiles").select("id"),
    supabase.from("comments").select("id, is_hidden"),
    supabase.from("gallery_items").select("id"),
    supabase.from("updates").select("id"),
    supabase.from("loves").select("id"),
  ]);

  if (booksResult.error) throw new Error(booksResult.error.message);
  if (ordersResult.error) throw new Error(ordersResult.error.message);
  if (usersResult.error) throw new Error(usersResult.error.message);
  if (commentsResult.error) throw new Error(commentsResult.error.message);
  if (galleryResult.error) throw new Error(galleryResult.error.message);
  if (updatesResult.error) throw new Error(updatesResult.error.message);
  if (lovesResult.error) throw new Error(lovesResult.error.message);

  const books = (booksResult.data ?? []) as BookStatsRow[];
  const orders = (ordersResult.data ?? []) as OrderStatsRow[];
  const comments = (commentsResult.data ?? []) as CommentStatsRow[];

  return {
    totalBooks: books.length,
    publishedBooks: books.filter((book) => book.status === "published").length,
    draftBooks: books.filter((book) => book.status === "draft").length,
    totalOrders: orders.length,
    pendingOrders: orders.filter((order) => order.status === "pending").length,
    approvedOrders: orders.filter((order) => order.status === "approved").length,
    rejectedOrders: orders.filter((order) => order.status === "rejected").length,
    totalUsers: usersResult.data?.length ?? 0,
    totalComments: comments.length,
    visibleComments: comments.filter((comment) => !comment.is_hidden).length,
    hiddenComments: comments.filter((comment) => comment.is_hidden).length,
    totalGallery: galleryResult.data?.length ?? 0,
    totalUpdates: updatesResult.data?.length ?? 0,
    totalLoves: lovesResult.data?.length ?? 0,
    totalDownloads: books.reduce(
      (sum, book) => sum + Number(book.download_count || 0),
      0
    ),
  };
}