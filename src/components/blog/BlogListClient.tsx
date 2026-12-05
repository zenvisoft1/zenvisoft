'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, BookOpen, Clock } from 'lucide-react';
import type { BlogArticle, BlogCategory } from '@/data/blog';
import { isNextOptimizableImage } from '@/lib/service-icons';
import { cn } from '@/lib/utils';

export interface BlogListClientProps {
  articles: readonly BlogArticle[];
  categories: readonly BlogCategory[];
}

const MONTH_FORMATTER = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

function formatArticleDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return MONTH_FORMATTER.format(parsed);
}

export function BlogListClient({ articles, categories }: BlogListClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | BlogCategory>(
    'All'
  );

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return articles;
    return articles.filter((a) => a.category === selectedCategory);
  }, [articles, selectedCategory]);

  return (
    <div className="space-y-10">
      {/* Category Filter Pills */}
      <div
        role="tablist"
        aria-label="Filter articles by category"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategory === 'All'}
          onClick={() => setSelectedCategory('All')}
          className={cn(
            'h-10 px-4 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]',
            selectedCategory === 'All'
              ? 'bg-[#01163B] text-white border-[#01163B] shadow-xs'
              : 'bg-white text-zinc-600 border-zinc-200 hover:border-[#01163B]/40 hover:text-[#01163B]'
          )}
        >
          All Articles
        </button>

        {categories.map((category) => {
          const active = selectedCategory === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(category)}
              className={cn(
                'h-10 px-4 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#01163B]',
                active
                  ? 'bg-[#01163B] text-white border-[#01163B] shadow-xs'
                  : 'bg-white text-zinc-600 border-zinc-200 hover:border-[#01163B]/40 hover:text-[#01163B]'
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      {/* Articles Grid */}
      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {filtered.map((article) => (
            <article
              key={article.slug}
              className="group relative rounded-3xl border border-zinc-200/80 bg-white overflow-hidden flex flex-col shadow-2xs hover:shadow-xl hover:border-[#01163B]/25 transition-all duration-300"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-gradient-to-br from-[#01163B] via-[#092b6d] to-blue-700 border-b border-zinc-100">
                {article.coverImageUrl ? (
                  <Image
                    src={article.coverImageUrl}
                    alt={article.title}
                    fill
                    loading="lazy"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    unoptimized={!isNextOptimizableImage(article.coverImageUrl)}
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-blue-200">
                    <BookOpen className="w-10 h-10" aria-hidden="true" />
                  </div>
                )}

                <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[11px] font-bold text-[#01163B] shadow-xs">
                  {article.category}
                </span>
              </div>

              <div className="p-6 sm:p-8 flex-1 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-xs font-medium text-zinc-500">
                    <time dateTime={article.publishedAt}>
                      {formatArticleDate(article.publishedAt)}
                    </time>
                    <span aria-hidden="true">•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      {article.readTime}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 group-hover:text-[#01163B] transition-colors leading-snug">
                    <Link
                      href={`/blog/${article.slug}`}
                      className="focus:outline-none after:absolute after:inset-0 after:content-['']"
                    >
                      {article.title}
                    </Link>
                  </h2>

                  <p className="text-sm text-zinc-600 leading-relaxed line-clamp-3">
                    {article.excerpt}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-100 flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-zinc-500">
                    {article.authorRole}
                  </span>

                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#01163B] group-hover:text-blue-600 transition-colors">
                    <span>Read article</span>
                    <ArrowRight
                      className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                      aria-hidden="true"
                    />
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-zinc-200/80 bg-zinc-50/70 p-12 text-center">
          <p className="text-sm font-medium text-zinc-600">
            No articles published in this category yet.
          </p>
        </div>
      )}
    </div>
  );
}

