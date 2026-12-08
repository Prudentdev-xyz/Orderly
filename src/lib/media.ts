import { supabaseUrl } from "@/lib/supabase/env";

// Photos live in the public "media" bucket, in a folder named after the
// seller's id (storage policies only let her write there). The database
// stores the path; this turns it into the public URL.
export function mediaUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  return `${supabaseUrl}/storage/v1/object/public/media/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
}

// A path is only accepted from the browser if it sits in the seller's own
// folder. Storage policies already enforce this on upload; this stops a
// seller saving someone else's photo path on her product.
export function isOwnMediaPath(path: string, userId: string): boolean {
  return (
    path.startsWith(`${userId}/`) &&
    !path.includes("..") &&
    /^[0-9a-f-]{36}\/[a-z]+\/[0-9a-f-]{36}\.(webp|jpg|jpeg|png)$/.test(path)
  );
}
