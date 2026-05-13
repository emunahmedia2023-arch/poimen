import { supabase } from "./supabaseClient";

export type TargetType = "book" | "gallery" | "update";

export type CommentRow = {
  id: string;
  target_type: TargetType;
  target_id: string;
  user_id: string;
  body: string;
  is_hidden: boolean;
  created_at: string;
};

export async function fetchComments(targetType: TargetType, targetId: string) {
  const { data, error } = await supabase
    .from("comments")
    .select("id, target_type, target_id, user_id, body, is_hidden, created_at")
    .eq("target_type", targetType)
    .eq("target_id", targetId)
    .eq("is_hidden", false)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as CommentRow[];
}

export async function addComment(
  targetType: TargetType,
  targetId: string,
  body: string
) {
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    throw new Error("Please login to comment.");
  }

  const { data, error } = await supabase
    .from("comments")
    .insert({
      target_type: targetType,
      target_id: targetId,
      body,
      user_id: userData.user.id,
    })
    .select("id, target_type, target_id, user_id, body, is_hidden, created_at")
    .single();

  if (error) throw new Error(error.message);

  return data as CommentRow;
}

export async function hasLoved(targetType: TargetType, targetId: string) {
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) return false;

  const { data, error } = await supabase
    .from("loves")
    .select("id")
    .eq("target_type", targetType)
    .eq("target_id", targetId)
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return Boolean(data);
}

export async function toggleLove(targetType: TargetType, targetId: string) {
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    throw new Error("Please login to love this.");
  }

  const { data: existing, error: existingError } = await supabase
    .from("loves")
    .select("id")
    .eq("target_type", targetType)
    .eq("target_id", targetId)
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (existingError) throw new Error(existingError.message);

  if (existing) {
    const { error } = await supabase
      .from("loves")
      .delete()
      .eq("id", existing.id);

    if (error) throw new Error(error.message);

    return false;
  }

  const { error } = await supabase.from("loves").insert({
    target_type: targetType,
    target_id: targetId,
    user_id: userData.user.id,
  });

  if (error) throw new Error(error.message);

  return true;
}