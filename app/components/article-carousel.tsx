"use client";

import { useState } from "react";
import Link from "next/link";

export type ArticleCarouselItem = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  imageId: string | null;
  imageAlt: string;
};

export function ArticleCarousel({ articles }: { articles: ArticleCarouselItem[] }) {
  const [active, setActive] = useState(0);

  if (!articles.length) return null;

  const visible = Array.from({ length: Math.min(3, articles.length) }, (_, offset) =>
    articles[(active + offset) % articles.length],
  );

  function move(direction: number) {
    setActive((current) => (current + direction + articles.length) % articles.length);
  }

  return (
    <section className="latest-articles section-width section-space" aria-labelledby="latest-articles-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">LE JOURNAL — DERNIÈRES PUBLICATIONS</p>
          <h2 id="latest-articles-title">À lire en ce moment.<br /><em>Des histoires à découvrir.</em></h2>
        </div>
        <div className="article-carousel-controls">
          <Link className="text-link" href="/articles">Tout le journal <span aria-hidden="true">→</span></Link>
          {articles.length > 1 && <>
            <button type="button" onClick={() => move(-1)} aria-label="Articles précédents">←</button>
            <button type="button" onClick={() => move(1)} aria-label="Articles suivants">→</button>
          </>}
        </div>
      </div>
      <div className="article-carousel-grid" aria-live="polite">
        {visible.map((article) => (
          <Link className="journal-card journal-card-featured" href={`/articles/${article.slug}`} key={article.slug}>
            <div className="journal-card-image">
              {article.imageId ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/medias/${article.imageId}`} alt={article.imageAlt} loading="lazy" />
              ) : <div className="journal-image-placeholder" aria-hidden="true"><span>Nos liens, notre histoire</span></div>}
            </div>
            <div className="journal-card-copy">
              <p className="eyebrow">{article.category}</p>
              <h3>{article.title}</h3>
              <p>{article.excerpt}</p>
              <span className="text-link">Lire l’article <span aria-hidden="true">→</span></span>
            </div>
          </Link>
        ))}
      </div>
      {articles.length > 1 && <p className="article-carousel-position">Publication {active + 1} sur {articles.length}</p>}
    </section>
  );
}
