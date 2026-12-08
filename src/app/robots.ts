import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

// Search engines may read the public pages (home, stores, products) but not
// the seller area, sign-in, order and payment pages, or the API.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/app", "/login", "/auth", "/api", "/o/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
