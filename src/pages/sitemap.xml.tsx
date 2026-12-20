import { GetServerSideProps } from 'next';
import { hreflangAlternatesForPage, localizedPageUrl } from '@/utils/localizedUrls';

const Sitemap = () => null;

const SITEMAP_PAGE_PATHS = [
  '/',
  '/blog',
  '/box3-uitleg',
  '/box3-tips',
  '/emigreren-koopwoning',
  '/rechtbank',
  '/over',
  '/contact',
  '/privacy',
  '/cookies',
];

export const getServerSideProps: GetServerSideProps = async ({ res, locales = ['nl'], defaultLocale = 'nl' }) => {
  const urlEntries = SITEMAP_PAGE_PATHS.flatMap((path) => {
    const alternateLinks = hreflangAlternatesForPage(path, locales, defaultLocale)
      .map(({ hrefLang, href }) => `<xhtml:link rel="alternate" hreflang="${hrefLang}" href="${href}"/>`)
      .join('');
    return locales.map(
      (locale) => `<url><loc>${localizedPageUrl(path, locale, defaultLocale)}</loc>${alternateLinks}</url>`
    );
  });

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries.join('\n')}
</urlset>`;

  res.setHeader('Content-Type', 'text/xml');
  res.write(sitemap);
  res.end();

  return {
    props: {},
  };
};

export default Sitemap;
