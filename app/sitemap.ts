import type { MetadataRoute } from "next";
import { database } from "@/lib/db";

const siteUrl = "https://nos-liens-nos-enfants-contre-l-ase.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/articles`, changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/statistiques`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${siteUrl}/confidentialite`, changeFrequency: "yearly", priority: 0.3 },
  ];

  try {
    const articles = await database().article.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, publishedAt: true },
      orderBy: { publishedAt: "desc" },
    });

    return [
      ...staticRoutes,
      ...articles.map((article) => ({
        url: `${siteUrl}/articles/${article.slug}`,
        lastModified: article.publishedAt ?? undefined,
        changeFrequency: "monthly" as const,
        priority: 0.8,
      })),
    ];
  } catch {
    return staticRoutes;
  }
}
