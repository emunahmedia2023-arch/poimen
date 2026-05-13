import { supabase } from "./supabaseClient";

const IMAGE_BUCKET = "poimen-images";
const BOOK_BUCKET = "poimen-books";

function safeFileName(fileName: string) {
  return fileName
    .toLowerCase()
    .replace(/[^a-z0-9.]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function makeStoragePath(folder: string, file: File) {
  const cleanName = safeFileName(file.name);
  return `${folder}/${crypto.randomUUID()}-${cleanName}`;
}

export function isExternalUrl(value: string) {
  return value.startsWith("http://") || value.startsWith("https://");
}

export async function uploadPublicImage(file: File, folder: string) {
  const path = makeStoragePath(folder, file);

  const { error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);

  return data.publicUrl;
}

export async function uploadPrivateBookFile(file: File, folder = "books") {
  const path = makeStoragePath(folder, file);

  const { error } = await supabase.storage
    .from(BOOK_BUCKET)
    .upload(path, file, {
      cacheControl: "3600",
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  return path;
}

export async function getBookFileUrl(fileUrlOrPath: string) {
  if (!fileUrlOrPath) {
    throw new Error("No book file has been added yet.");
  }

  if (isExternalUrl(fileUrlOrPath)) {
    return fileUrlOrPath;
  }

  const { data, error } = await supabase.storage
    .from(BOOK_BUCKET)
    .createSignedUrl(fileUrlOrPath, 60 * 60);

  if (error) {
    throw new Error(error.message);
  }

  return data.signedUrl;
}