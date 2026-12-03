import type { MetadataRoute } from "next";
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/cart"],
    },
    sitemap: `${process.env.NEXT_PUBLIC_SITE_URL || "https://uniglow-five.vercel.app"}/sitemap.xml`,
  };
}
