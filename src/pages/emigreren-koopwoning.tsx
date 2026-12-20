import React from 'react';
import { GetStaticProps } from 'next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';
import { NextSeo } from 'next-seo';
import Link from 'next/link';
import Script from 'next/script';
import BlogBackLink from '@/components/BlogBackLink';

export const getStaticProps: GetStaticProps = async ({ locale }) => ({
  props: {
    ...(await serverSideTranslations(locale || 'nl', ['common', 'emigreren-koopwoning'])),
  },
});

// Paragraphs, list items and table cells hold trusted locale HTML with inline source links.
type ArticleTable = { headers: string[]; rows: string[][] };
type ArticleSection = {
  title: string;
  paragraphs: string[];
  list?: string[];
  assumptions?: string[];
  table?: ArticleTable;
  afterTable?: string[];
};
type ArticleSource = { label: string; href: string };

const ARTICLE_PUBLISHED_DATE = '2026-12-19';

const ArticleParagraphs: React.FC<{ paragraphs: string[] }> = ({ paragraphs }) => (
  <>
    {paragraphs.map((paragraph) => (
      <p key={paragraph} dangerouslySetInnerHTML={{ __html: paragraph }} />
    ))}
  </>
);

const ArticleTableView: React.FC<{ table: ArticleTable }> = ({ table }) => (
  <div className="overflow-x-auto -mx-1">
    <table className="w-full text-left text-[14px] border-collapse">
      <thead>
        <tr className="border-b border-appleGray-200">
          {table.headers.map((header, columnIndex) => (
            <th key={columnIndex} className="py-2 px-1 pr-4 font-semibold text-appleGray-900 align-bottom">{header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <tr key={row.join('|')} className="border-b border-appleGray-100 last:border-b-0">
            {row.map((cell, columnIndex) => (
              <td key={columnIndex} className={`py-2 px-1 pr-4 align-top tabular-nums ${columnIndex === 0 ? 'text-appleGray-900' : 'text-appleGray-700'}`}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const EmigrationRentOrSellArticle: React.FC = () => {
  const { t } = useTranslation('emigreren-koopwoning');
  const sections = t('sections', { returnObjects: true }) as ArticleSection[];
  const sources = t('sources', { returnObjects: true }) as ArticleSource[];

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: t('meta.title'),
    description: t('meta.description'),
    author: { '@type': 'Person', name: 'Dejan Petković', url: 'https://2e-woning.nl/over' },
    publisher: {
      '@type': 'Organization',
      name: 'Elands AI',
      logo: { '@type': 'ImageObject', url: 'https://2e-woning.nl/images/elands-studio-logo.png' },
    },
    datePublished: ARTICLE_PUBLISHED_DATE,
    dateModified: ARTICLE_PUBLISHED_DATE,
  };

  return (
    <>
      <NextSeo
        title={t('meta.title')}
        description={t('meta.description')}
        additionalMetaTags={[{ name: 'keywords', content: t('meta.keywords') }]}
      />
      <Script
        id="structured-data-emigration"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <main className="min-h-screen bg-appleGray-50">
        <section>
          <div className="max-w-3xl mx-auto px-6 pt-16 pb-10 text-center">
            <div className="mb-6"><BlogBackLink /></div>
            <h1 className="text-4xl md:text-5xl font-semibold text-appleGray-900 mb-4 tracking-tight">{t('hero.title')}</h1>
            <p className="text-lg text-appleGray-500 max-w-xl mx-auto leading-relaxed">{t('hero.subtitle')}</p>
          </div>
        </section>

        <div className="max-w-3xl mx-auto px-6 pb-16 space-y-5">
          <div className="card p-4 md:p-5 flex items-center gap-4 flex-wrap text-sm">
            <div className="flex-shrink-0 w-10 h-10 rounded-full bg-appleGray-100 flex items-center justify-center font-display text-sm font-semibold text-accent-600">
              DP
            </div>
            <div className="flex-1 min-w-[160px] leading-tight">
              <p className="text-appleGray-700">
                <span className="text-appleGray-500">{t('byline.prefix')}</span>{' '}
                <Link href="/over" className="font-semibold text-appleGray-900 no-underline hover:text-accent-600">{t('byline.author')}</Link>
              </p>
              <p className="text-xs text-appleGray-500 mt-0.5">{t('byline.context')}</p>
            </div>
            <div className="text-xs text-appleGray-500">{t('byline.lastUpdated')}</div>
          </div>

          {sections.map((section) => (
            <div key={section.title} className="card">
              <h2 className="text-lg font-semibold text-appleGray-900 mb-4">{section.title}</h2>
              <div className="text-[15px] text-appleGray-700 leading-relaxed space-y-4">
                <ArticleParagraphs paragraphs={section.paragraphs} />
                {section.assumptions && (
                  <ul className="list-disc pl-5 space-y-1.5 rounded-xl bg-appleGray-50 py-3 pr-4">
                    {section.assumptions.map((assumption) => <li key={assumption}>{assumption}</li>)}
                  </ul>
                )}
                {section.list && (
                  <ul className="space-y-3">
                    {section.list.map((item) => (
                      <li key={item} className="pl-4 border-l-2 border-appleGray-200" dangerouslySetInnerHTML={{ __html: item }} />
                    ))}
                  </ul>
                )}
                {section.table && <ArticleTableView table={section.table} />}
                {section.afterTable && <ArticleParagraphs paragraphs={section.afterTable} />}
              </div>
            </div>
          ))}

          <div className="card">
            <h2 className="text-lg font-semibold text-appleGray-900 mb-4">{t('sourcesTitle')}</h2>
            <ul className="space-y-2 text-[15px]">
              {sources.map((source) => (
                <li key={source.href}>
                  <a href={source.href} target="_blank" rel="noopener noreferrer" className="text-accent-500 hover:underline">{source.label}</a>
                </li>
              ))}
            </ul>
          </div>

          <div className="card bg-appleGray-50 border-dashed border-appleGray-200">
            <p className="text-sm text-appleGray-700 leading-relaxed">
              <strong className="text-appleGray-900">{t('disclaimerBold')}</strong>{t('disclaimerText')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Link href="/" className="btn btn-primary inline-flex items-center gap-2">{t('cta.calculator')}</Link>
            <Link href="/box3-uitleg" className="btn btn-outline inline-flex items-center gap-2">{t('cta.uitleg')}</Link>
          </div>
        </div>
      </main>
    </>
  );
};

export default EmigrationRentOrSellArticle;
