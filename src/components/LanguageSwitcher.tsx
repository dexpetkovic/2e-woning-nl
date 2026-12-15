import React from 'react';
import { useRouter } from 'next/router';
import { trackEvent, AnalyticsEvent } from '@/utils/analytics';

const LanguageSwitcher: React.FC = () => {
  const router = useRouter();
  const { locales, locale: activeLocale } = router;

  const availableLocales = locales || ['nl', 'en'];
  const currentLocale = activeLocale || 'nl';

  const handleLanguageChange = (newLocale: string) => {
    if (newLocale === currentLocale) return;
    trackEvent(AnalyticsEvent.CHANGE_LANGUAGE, {
      language: newLocale,
      previousLanguage: currentLocale,
    });
    router.push(router.asPath, router.asPath, { locale: newLocale });
  };

  return (
    <span className="inline-flex gap-1 text-xs" role="group" aria-label="Language">
      {availableLocales.map((locale) => (
        <button
          key={locale}
          onClick={() => handleLanguageChange(locale)}
          className={`rounded-full px-2 py-1 transition-colors ${locale === currentLocale ? 'text-appleGray-900 font-semibold' : 'text-appleGray-500 hover:text-appleGray-900'}`}
          aria-pressed={locale === currentLocale}
        >
          {locale.toUpperCase()}
        </button>
      ))}
    </span>
  );
};

export default LanguageSwitcher;
