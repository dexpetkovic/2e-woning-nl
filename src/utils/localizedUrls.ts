// Production serves www; the bare domain redirects to it with a 308.
export const SITE_URL = 'https://www.2e-woning.nl';

// Next.js serves the default locale without a prefix and other locales under /<locale>.
export const localizedPageUrl = (path: string, locale: string, defaultLocale: string) => {
  const localePrefix = locale === defaultLocale ? '' : `/${locale}`;
  const pagePath = path === '/' ? '' : path;
  return `${SITE_URL}${localePrefix}${pagePath}`;
};

export const hreflangAlternatesForPage = (path: string, locales: string[], defaultLocale: string) => [
  ...locales.map((locale) => ({ hrefLang: locale, href: localizedPageUrl(path, locale, defaultLocale) })),
  { hrefLang: 'x-default', href: localizedPageUrl(path, defaultLocale, defaultLocale) },
];
