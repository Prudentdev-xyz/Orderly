import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { listLiveStores } from "@/lib/storefront";
import { SITE_URL, productPath, storePath } from "@/lib/seo";

// Every live store and its visible products. Rebuilt when a store goes live
// or offline (the "stores:live" tag), and at least every few hours.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag("stores:live");
  cacheLife("hours");

  const stores = await listLiveStores();
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/features`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/pricing`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.5 },
    ...stores.flatMap((s) => [
      {
        url: `${SITE_URL}${storePath(s.slug)}`,
        lastModified: s.updatedAt,
        changeFrequency: "daily" as const,
        priority: 1,
      },
      ...s.products.map((p) => ({
        url: `${SITE_URL}${productPath(s.slug, p.name, p.id)}`,
        lastModified: p.updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images: p.photo ? [p.photo] : undefined,
      })),
    ]),
  ];
}
