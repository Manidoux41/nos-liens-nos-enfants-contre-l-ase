import type { MetadataRoute } from "next";

const siteUrl = "https://nos-liens-nos-enfants-contre-l-ase.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
