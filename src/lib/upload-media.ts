import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/compress-image";

// Compress a photo and upload it into the seller's own folder in the media
// bucket. Returns the storage path to save on the product or store.
// Browser only.
export async function uploadMedia(
  file: File,
  folder: "products" | "store",
  opts?: { maxSide?: number },
): Promise<string> {
  const supabase = createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) throw new Error("signed-out");

  const blob = await compressImage(file, opts);
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  const path = `${userId}/${folder}/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("media").upload(path, blob, {
    contentType: blob.type,
    cacheControl: "31536000", // Paths are unique, so cache for a year.
    upsert: false,
  });
  if (error) throw new Error(error.message);
  return path;
}
