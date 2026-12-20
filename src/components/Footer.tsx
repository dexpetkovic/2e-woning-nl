import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { onGoogleConsentDialogAvailable, showGoogleConsentDialog } from '@/utils/googleConsent';
import { BLOG_ARTICLES, BLOG_INDEX_PATH } from '@/utils/blogArticles';

const FOOTER_LINK_CLASS = 'block no-underline text-appleGray-600 hover:text-appleGray-900 hover:underline transition-colors';
const FOOTER_HEADING_CLASS = 'text-[13px] leading-5 text-appleGray-900 mb-3 font-semibold tracking-normal';

const Footer: React.FC = () => {
  const { t } = useTranslation('common');
  const [consentDialogAvailable, setConsentDialogAvailable] = useState(false);

  useEffect(() => {
    onGoogleConsentDialogAvailable(() => setConsentDialogAvailable(true));
  }, []);

  return (
    <footer className="bg-appleGray-50 text-appleGray-500 border-t border-appleGray-200 mt-auto">
      <div className="max-w-[1024px] mx-auto px-5 md:px-8 pt-12 pb-10 text-[13px]">
        <div className="grid grid-cols-2 md:grid-cols-[1.4fr_1fr_1.4fr_1fr] gap-x-8 gap-y-10">
          <div className="col-span-2 md:col-span-1">
            <div className="text-[15px] font-semibold text-appleGray-900 mb-2">2e-woning</div>
            <p className="leading-relaxed max-w-[36ch]">{t('footer.disclaimer')}</p>
            <Link href="/over" className="inline-block mt-3 text-accent-500 hover:underline">{t('footer.author')}</Link>
          </div>

          <nav aria-label={t('footer.siteHeading')}>
            <h2 className={FOOTER_HEADING_CLASS}>{t('footer.siteHeading')}</h2>
            <div className="space-y-2.5">
              <Link href="/" className={FOOTER_LINK_CLASS}>{t('navigation.calculator')}</Link>
              <Link href={BLOG_INDEX_PATH} className={FOOTER_LINK_CLASS}>{t('navigation.blog')}</Link>
              <Link href="/over" className={FOOTER_LINK_CLASS}>{t('footer.about')}</Link>
              <Link href="/contact" className={FOOTER_LINK_CLASS}>{t('navigation.contact')}</Link>
            </div>
          </nav>

          <nav aria-label={t('footer.blogHeading')} className="col-span-2 md:col-span-1 order-last md:order-none">
            <h2 className={FOOTER_HEADING_CLASS}>
              <Link href={BLOG_INDEX_PATH} className="no-underline text-appleGray-900 hover:underline">{t('footer.blogHeading')} ›</Link>
            </h2>
            <div className="space-y-2.5">
              {BLOG_ARTICLES.map((article) => (
                <Link key={article.path} href={article.path} className={FOOTER_LINK_CLASS}>
                  {t(`blog.articles.${article.translationKey}.title`)}
                </Link>
              ))}
            </div>
          </nav>

          <nav aria-label={t('footer.privacyHeading')}>
            <h2 className={FOOTER_HEADING_CLASS}>{t('footer.privacyHeading')}</h2>
            <div className="space-y-2.5">
              <Link href="/privacy" className={FOOTER_LINK_CLASS}>{t('cookie.privacyPolicy')}</Link>
              <Link href="/cookies" className={FOOTER_LINK_CLASS}>{t('cookies.title')}</Link>
              {consentDialogAvailable && (
                <button type="button" onClick={showGoogleConsentDialog} className={`${FOOTER_LINK_CLASS} text-left`}>
                  {t('footer.privacySettings')}
                </button>
              )}
            </div>
          </nav>
        </div>

        <div className="mt-10 pt-5 border-t border-appleGray-200 flex flex-wrap justify-between gap-3 text-[12px] text-appleGray-500">
          <span>© {new Date().getFullYear()} · 2e-woning.nl · {t('footer.copyright')}</span>
          <span>{t('footer.notAdvice')}</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
