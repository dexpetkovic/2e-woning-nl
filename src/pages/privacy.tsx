import React from 'react';
import Head from 'next/head';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import type { GetStaticProps } from 'next';

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  return {
    props: {
      ...(await serverSideTranslations(locale || 'nl', ['common'])),
    },
  };
};

const PRIVACY_POLICY_LAST_UPDATED = '2026-12-19';

type PrivacySection = { title: string; paragraphs: string[] };

const PrivacyPolicy: React.FC = () => {
  const { t } = useTranslation('common');
  const privacySections = t('privacy.sections', { returnObjects: true }) as PrivacySection[];

  return (
    <>
      <Head>
        <title>{t('privacy.title')} | 2e-woning.nl</title>
        <meta name="description" content={t('privacy.description')} />
      </Head>

      <main className="min-h-screen bg-neutral-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-xl shadow-md p-8">
            <h1 className="text-3xl font-bold text-primary-800 mb-8">
              {t('privacy.title')}
            </h1>

            <div className="prose max-w-none">
              {privacySections.map((section) => (
                <section key={section.title} className="mb-8">
                  <h2>{section.title}</h2>
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph} dangerouslySetInnerHTML={{ __html: paragraph }} />
                  ))}
                </section>
              ))}
              <p className="text-sm text-neutral-500 mt-4">
                {t('privacy.lastUpdated')}: {PRIVACY_POLICY_LAST_UPDATED}
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
};

export default PrivacyPolicy; 