import { supabase } from "./supabaseClient";

export type BookRow = {
  id: string;
  title: string;
  subtitle: string;
  isbn: string;
  author: string;
  publisher: string;
  category: string;
  language: string;
  description: string;
  price: number;
  is_free: boolean;
  cover_url: string;
  file_url: string;
  preview_url: string;
  publication_year: string;
  status: "draft" | "published";
  featured: boolean;
  love_count: number;
  comment_count: number;
  download_count: number;
  created_at: string;
};

export type CreateBookInput = {
  title: string;
  subtitle: string;
  isbn: string;
  author: string;
  publisher: string;
  category: string;
  language: string;
  description: string;
  price: number;
  is_free: boolean;
  cover_url: string;
  file_url: string;
  preview_url: string;
  publication_year: string;
  status: "draft" | "published";
  featured: boolean;
};

export async function fetchAdminBooks() {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as BookRow[];
}

export async function fetchPublishedBooks() {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as BookRow[];
}

export async function fetchFeaturedBooks() {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("status", "published")
    .eq("featured", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return data as BookRow[];
}

export async function fetchBookById(bookId: string) {
  const { data, error } = await supabase
    .from("books")
    .select("*")
    .eq("id", bookId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return data as BookRow | null;
}

export async function createBook(input: CreateBookInput) {
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError) throw new Error(userError.message);

  if (!userData.user) {
    throw new Error("Please login as admin before adding books.");
  }

  const { data, error } = await supabase
    .from("books")
    .insert({
      ...input,
      created_by: userData.user.id,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as BookRow;
}

export async function updateBook(bookId: string, input: CreateBookInput) {
  const { data, error } = await supabase
    .from("books")
    .update({
      ...input,
      updated_at: new Date().toISOString(),
    })
    .eq("id", bookId)
    .select("*")
    .single();

  if (error) throw new Error(error.message);

  return data as BookRow;
}

export async function deleteBook(bookId: string) {
  const { error } = await supabase.from("books").delete().eq("id", bookId);

  if (error) throw new Error(error.message);
}

export async function fetchMyLibraryBooks() {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;

  if (!userId) return [];

  const { data: accessRows, error: accessError } = await supabase
    .from("book_access")
    .select("book_id")
    .eq("user_id", userId);

  if (accessError) throw new Error(accessError.message);

  const bookIds = accessRows.map((row) => row.book_id);

  let query = supabase
    .from("books")
    .select("*")
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (bookIds.length > 0) {
    query = query.or(`is_free.eq.true,id.in.(${bookIds.join(",")})`);
  } else {
    query = query.eq("is_free", true);
  }

  const { data, error } = await query;

  if (error) throw new Error(error.message);

  return data as BookRow[];
}

export async function incrementBookDownload(bookId: string) {
  const { error } = await supabase.rpc("increment_book_download", {
    book_uuid: bookId,
  });

  if (error) throw new Error(error.message);
}

export async function userHasBookAccess(bookId: string) {
  const { data: userData } = await supabase.auth.getUser();
  const userId = userData.user?.id;

  if (!userId) return false;

  const { data, error } = await supabase
    .from("book_access")
    .select("id")
    .eq("user_id", userId)
    .eq("book_id", bookId)
    .maybeSingle();

  if (error) throw new Error(error.message);

  return Boolean(data);
}