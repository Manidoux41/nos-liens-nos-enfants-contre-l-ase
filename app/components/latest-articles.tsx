import { database } from "@/lib/db";
import { logFailure } from "@/lib/request-security";
import { ArticleCarousel, type ArticleCarouselItem } from "./article-carousel";

export async function LatestArticles() {
  let articles: ArticleCarouselItem[] = [];
  try {
    const rows = await database().article.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
      take: 6,
      select: {
        slug: true,
        title: true,
        excerpt: true,
        category: { select: { name: true } },
        media: {
          where: { media: { deleting: false, mimeType: { startsWith: "image/" } } },
          orderBy: { position: "asc" },
          take: 1,
          select: { media: { select: { id: true, alt: true } } },
        },
      },
    });
    articles = rows.map((article) => ({
      slug: article.slug,
      title: article.title,
      excerpt: article.excerpt,
      category: article.category.name,
      imageId: article.media[0]?.media.id ?? null,
      imageAlt: article.media[0]?.media.alt ?? article.title,
    }));
  } catch (error) {
    logFailure("latest-articles", error);
    return null;
  }

  if (!articles.length) return null;
  return <ArticleCarousel articles={articles} />;
}
