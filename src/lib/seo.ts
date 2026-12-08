// Search and link-preview helpers shared by the public pages.

// The public address. Set NEXT_PUBLIC_SITE_URL when a custom domain is added;
// Vercel's production address is the fallback.
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://orderly-ecru.vercel.app")
).replace(/\/$/, "");

const UUID = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;

// Readable product links: /s/tola-s-kicks/p/jordan-4-retro-b1c70f8f-...
// The id at the end finds the product, so renaming it never breaks a link;
// the name in front is for people and search engines.
export function productSegment(name: string, id: string): string {
  const words = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/g, "");
  return words ? `${words}-${id}` : id;
}

export function productIdFrom(segment: string): string | null {
  return UUID.exec(segment)?.[1] ?? null;
}

export const storePath = (slug: string) => `/s/${slug}`;
export const productPath = (slug: string, name: string, id: string) =>
  `/s/${slug}/p/${productSegment(name, id)}`;

// JSON-LD for a <script> tag. "<" is escaped so text a seller typed can't
// close the script tag.
export function jsonLd(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
