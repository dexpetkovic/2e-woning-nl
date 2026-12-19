import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import { onGoogleConsentDialogAvailable, showGoogleConsentDialog } from '@/utils/googleConsent';

const Footer: React.FC = () => {
  const { t } = useTranslation('common');
  const [consentDialogAvailable, setConsentDialogAvailable] = useState(false);

  useEffect(() => {
    onGoogleConsentDialogAvailable(() => setConsentDialogAvailable(true));
  }, []);

  return (
    <footer className="bg-appleGray-50 text-appleGray-500 border-t border-appleGray-200 mt-auto">
      <div className="max-w-[1024px] mx-auto px-5 md:px-8 pt-10 pb-8 text-xs">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          {/* Brand column */}
          <div className="col-span-2 md:col-span-1">
            <div className="text-sm font-semibold text-appleGray-900 mb-2">2e-woning</div>
            <p className="leading-relaxed max-w-[36ch]">
              {t('footer.disclaimer')}
            </p>
          </div>

          {/* Tool column */}
          <div>
            <h5 className="text-xs text-appleGray-900 mb-2 font-semibold tracking-normal">
              Tool
            </h5>
            <div className="space-y-2">
              <Link href="/" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                {t('navigation.home')}
              </Link>
              <Link href="/box3-tips" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                Box 3 tips
              </Link>
              <Link href="/rechtbank" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                {t('navigation.rechtbank')}
              </Link>
            </div>
          </div>

          {/* Lezen column */}
          <div>
            <h5 className="text-xs text-appleGray-900 mb-2 font-semibold tracking-normal">
              Lezen
            </h5>
            <div className="space-y-2">
              <Link href="/box3-uitleg" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                Box 3 uitgelegd
              </Link>
              <Link href="/box3-tips" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                Zo verlaag je je Box 3
              </Link>
              <Link href="/emigreren-koopwoning" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                {t('navigation.emigrationArticle')}
              </Link>
              <Link href="/rechtbank" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                Box 3 &amp; de Rechter
              </Link>
            </div>
          </div>

          {/* Contact column */}
          <div>
            <h5 className="text-xs text-appleGray-900 mb-2 font-semibold tracking-normal">
              Contact
            </h5>
            <div className="space-y-2">
              <Link href="/over" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                Over de auteur
              </Link>
              <Link href="/contact" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                {t('contact.title')}
              </Link>
              <Link href="/privacy" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                {t('cookie.privacyPolicy')}
              </Link>
              <Link href="/cookies" className="block no-underline text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors">
                Cookies
              </Link>
              {consentDialogAvailable && (
                <button
                  type="button"
                  onClick={showGoogleConsentDialog}
                  className="block text-left text-appleGray-500 hover:text-appleGray-900 hover:underline transition-colors"
                >
                  {t('footer.privacySettings')}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-appleGray-200 flex flex-wrap justify-between gap-3 text-xs text-appleGray-500">
          <span>© {new Date().getFullYear()} · 2e-woning.nl · {t('footer.copyright')}</span>
          <span>Hulpmiddel, geen fiscaal advies</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
