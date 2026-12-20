import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import type { BlogArticle } from '@/utils/blogArticles';

const BlogArticleCard: React.FC<{ article: BlogArticle; headingLevel?: 'h2' | 'h3' }> = ({ article, headingLevel = 'h2' }) => {
  const { t } = useTranslation('common');
  const Heading = headingLevel;
  return (
    <Link
      href={article.path}
      className="group flex flex-col rounded-2xl bg-white p-6 md:p-7 no-underline transition-shadow hover:shadow-card focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
    >
      <p className="text-[13px] text-appleGray-500 tabular-nums">
        {t('blog.readingTime', { minutes: article.readingMinutes })}
      </p>
      <Heading className="mt-2 text-[21px] leading-snug font-semibold tracking-display text-appleGray-900">
        {t(`blog.articles.${article.translationKey}.title`)}
      </Heading>
      <p className="mt-2 text-[15px] text-appleGray-600 leading-relaxed flex-1">
        {t(`blog.articles.${article.translationKey}.description`)}
      </p>
      <span className="mt-5 text-[15px] text-accent-500 group-hover:underline">{t('blog.readArticle')} ›</span>
    </Link>
  );
};

export default BlogArticleCard;
