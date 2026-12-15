import '@/styles/globals.css';
import type { AppProps } from 'next/app';
import { appWithTranslation } from 'next-i18next';
import { DefaultSeo } from 'next-seo';
import SEO from '@/next-seo.config';
import Navigation from '@/components/Navigation';
import Footer from '@/components/Footer';
import { useEffect } from 'react';
import { useRouter } from 'next/router';
import { initAnalytics } from '@/utils/analytics';
import { hreflangAlternatesForPage, localizedPageUrl } from '@/utils/localizedUrls';

function App({ Component, pageProps }: AppProps) {
  const { pathname, locale = 'nl', locales = ['nl'], defaultLocale = 'nl' } = useRouter();
  const canonicalPageUrl = localizedPageUrl(pathname, locale, defaultLocale);

  useEffect(() => {
    initAnalytics();
  }, []);

  return (
    <div className="min-h-screen flex flex-col">
      <DefaultSeo
        {...SEO}
        canonical={canonicalPageUrl}
        languageAlternates={hreflangAlternatesForPage(pathname, locales, defaultLocale)}
        openGraph={{ ...SEO.openGraph, url: canonicalPageUrl }}
      />
      <Navigation />
      <Component {...pageProps} />
      <Footer />
    </div>
  );
}

export default appWithTranslation(App);
