import { supabase } from "./supabaseClient";

export type GalleryStatus = "draft" | "published";
export type UpdateStatus = "draft" | "published";

export type GalleryRow = {
  id: string;
  title: string;
  category: string;
  description: string;
  image_url: string;
  event_date: string | null;
  status: GalleryStatus;
  love_count: number;
  comment_count: number;
  created_at: string;
};

export type UpdateRow = {
  id: string;
  title: string;
  body: string;
  image_url: string;
  status: UpdateStatus;
  love_count: number;
  comment_count: number;
  created_at: string;
};

export type GalleryInput = {
  title: string;
  category: string;
  description: string;
  image_url: string;
  event_date: string | null;
  status: GalleryStatus;
};

export type UpdateInput = {
  title: string;
  body: string;
  image_url: string;
  status: UpdateStatus;
};

export async function fetchGalleryItems() {
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as GalleryRow[];
}

export async function fetchAdminGalleryItems() {
  const { data, error } = await supabase
    .from("gallery_items")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as GalleryRow[];
}

export async function createGalleryItem(input: GalleryInput) {
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    throw new Error("Please login as admin before adding gallery photos.");
  }

  const { data, error } = await supabase
    .from("gallery_items")
    .insert({
      ...input,
      created_by: userData.user.id,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as GalleryRow;
}

export async function updateGalleryItem(
  galleryId: string,
  input: GalleryInput
) {
  const { data, error } = await supabase
    .from("gallery_items")
    .update(input)
    .eq("id", galleryId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as GalleryRow;
}

export async function deleteGalleryItem(galleryId: string) {
  await supabase
    .from("comments")
    .delete()
    .eq("target_type", "gallery")
    .eq("target_id", galleryId);

  await supabase
    .from("loves")
    .delete()
    .eq("target_type", "gallery")
    .eq("target_id", galleryId);

  const { error } = await supabase
    .from("gallery_items")
    .delete()
    .eq("id", galleryId);

  if (error) throw new Error(error.message);
}

export async function fetchUpdates() {
  const { data, error } = await supabase
    .from("updates")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as UpdateRow[];
}

export async function fetchAdminUpdates() {
  const { data, error } = await supabase
    .from("updates")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as UpdateRow[];
}

export async function createUpdate(input: UpdateInput) {
  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    throw new Error("Please login as admin before adding updates.");
  }

  const { data, error } = await supabase
    .from("updates")
    .insert({
      ...input,
      created_by: userData.user.id,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as UpdateRow;
}

export async function updateUpdate(updateId: string, input: UpdateInput) {
  const { data, error } = await supabase
    .from("updates")
    .update(input)
    .eq("id", updateId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as UpdateRow;
}

export async function deleteUpdate(updateId: string) {
  await supabase
    .from("comments")
    .delete()
    .eq("target_type", "update")
    .eq("target_id", updateId);

  await supabase
    .from("loves")
    .delete()
    .eq("target_type", "update")
    .eq("target_id", updateId);

  const { error } = await supabase.from("updates").delete().eq("id", updateId);

  if (error) throw new Error(error.message);
}