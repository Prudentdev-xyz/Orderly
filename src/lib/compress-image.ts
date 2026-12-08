// Shrinks a photo in the browser before upload, so store pages stay light on
// mobile data (Build Guide step 6). A 4 MB phone photo usually becomes
// 100 to 250 KB. Browser only.

export async function compressImage(
  file: File,
  { maxSide = 1600, quality = 0.8 }: { maxSide?: number; quality?: number } = {},
): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("not-image");

  // imageOrientation keeps phone photos the right way up.
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no-canvas");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const webp = await toBlob(canvas, "image/webp", quality);
  // Old Safari cannot encode WebP and silently returns PNG; use JPEG then.
  if (webp && webp.type === "image/webp") return webp;
  const jpeg = await toBlob(canvas, "image/jpeg", quality);
  if (!jpeg) throw new Error("encode-failed");
  return jpeg;
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}
