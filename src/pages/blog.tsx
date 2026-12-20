import React from 'react';
import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { NextSeo } from 'next-seo';
import BlogArticleCard from '@/components/BlogArticleCard';
import { BLOG_ARTICLES } from '@/utils/blogArticles';

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale || 'nl', ['common'])),
  },
});

const BlogIndex: React.FC = () => {
  const { t } = useTranslation('common');
  return (
    <>
      <NextSeo title={t('blog.metaTitle')} description={t('blog.metaDescription')} />
      <main className="min-h-screen bg-appleGray-50 text-appleGray-900">
        <div className="max-w-[1024px] mx-auto px-5 md:px-8 pt-14 md:pt-20 pb-20">
          <header className="max-w-[640px] mb-10 md:mb-14">
            <h1 className="text-[40px] md:text-[56px] leading-[1.07] font-semibold tracking-display">{t('blog.title')}</h1>
            <p className="mt-4 text-[19px] md:text-[21px] text-appleGray-500 leading-snug">{t('blog.intro')}</p>
          </header>
          <div className="grid md:grid-cols-2 gap-4 md:gap-5">
            {BLOG_ARTICLES.map((article) => (
              <BlogArticleCard key={article.path} article={article} />
            ))}
          </div>
        </div>
      </main>
    </>
  );
};

export default BlogIndex;
