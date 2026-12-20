import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'next-i18next';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { GetStaticProps } from 'next';
import { useRouter } from 'next/router';
import Link from 'next/link';
import SourceChip from '@/components/SourceChip';
import AmountSlider from '@/components/AmountSlider';
import ResultCard from '@/components/ResultCard';
import TaxChangeTimeline from '@/components/TaxChangeTimeline';
import AdBanner from '@/components/AdBanner';
import BlogArticleCard from '@/components/BlogArticleCard';
import { BLOG_ARTICLES, BLOG_INDEX_PATH } from '@/utils/blogArticles';
import CompanyInfo from '@/components/CompanyInfo';
import EmailCapture from '@/components/EmailCapture';
import { Assets, TaxYear, calculateBox3TaxForYear, estimateBox3TaxFromNewSystem, NEW_SYSTEM_START_YEAR, getThresholdsForYear, TaxCalculationResult, TAX_RATES_2024, TAX_RATES_2025, TAX_RATES_2026, BELASTINGDIENST_BOX3_URL_BY_YEAR } from '@/utils/taxCalculations';
import { NextSeo } from 'next-seo';
import Script from 'next/script';
import { trackEvent, AnalyticsEvent } from '@/utils/analytics';

const GOOGLE_ADSENSE_CLIENT = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT || '';
const GOOGLE_ADSENSE_SLOT_HORIZONTAL = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_SLOT_HORIZONTAL || '';
const HOME_BLOG_TEASER_COUNT = 3;

export const getStaticProps: GetStaticProps = async ({ locale }) => {
  try {
    return {
      props: {
        ...(await serverSideTranslations(locale || 'nl', ['common'])),
      },
    };
  } catch (error) {
    console.error('Error loading translations:', error);
    return { props: {} };
  }
};

const EMPTY_ASSETS: Assets = {
  bankSavings: 0,
  investments: 0,
  properties: 0,
  foreignTreatyProperties: 0,
  otherAssets: 0,
  greenInvestments: 0,
  debts: 0,
};

const fmtEUR = (n: number) => {
  if (!isFinite(n)) n = 0;
  return new Intl.NumberFormat('nl-NL').format(Math.round(n));
};

const pctNL = (n: number) => (n * 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';

const RATES_BY_YEAR: Record<TaxYear, { savings: string; invest: string; debt: string }> = {
  '2024': { savings: pctNL(TAX_RATES_2024.BANK_SAVINGS_RATE), invest: pctNL(TAX_RATES_2024.INVESTMENTS_RATE), debt: pctNL(TAX_RATES_2024.DEBT_RATE) },
  '2025': { savings: pctNL(TAX_RATES_2025.BANK_SAVINGS_RATE), invest: pctNL(TAX_RATES_2025.INVESTMENTS_RATE), debt: pctNL(TAX_RATES_2025.DEBT_RATE) },
  '2026': { savings: pctNL(TAX_RATES_2026.BANK_SAVINGS_RATE), invest: pctNL(TAX_RATES_2026.INVESTMENTS_RATE), debt: pctNL(TAX_RATES_2026.DEBT_RATE) },
};

type FaqItem = { q: string; a: string; sources?: { label: string; href: string }[] };
type PropertyLocation = 'nl' | 'treaty' | 'noTreaty';
type PropertyEntry = { id: string; value: number; location: PropertyLocation; mortgage: number; hasMortgage: boolean; isPrimaryResidence: boolean };

const Home = () => {
  const { t } = useTranslation('common');
  const router = useRouter();
  const faqItems = t('faq.items', { returnObjects: true }) as FaqItem[];
  const [copied, setCopied] = useState(false);
  const didInitFromUrl = useRef(false);

  const [assets, setAssets] = useState<Assets>(EMPTY_ASSETS);
  const [hasFiscalPartner, setHasFiscalPartner] = useState<boolean>(false);
  const [showResults, setShowResults] = useState<boolean>(false);
  const [calculationResult, setCalculationResult] = useState<TaxCalculationResult | null>(null);
  const [resultPrevYear, setResultPrevYear] = useState<TaxCalculationResult | null>(null);
  const [alternativeTaxAmount, setAlternativeTaxAmount] = useState<number | undefined>(undefined);

  const [selectedYear, setSelectedYear] = useState<TaxYear>('2025');

  const [propertyEntries, setPropertyEntries] = useState<PropertyEntry[]>([
    { id: '1', value: 0, location: 'nl', mortgage: 0, hasMortgage: false, isPrimaryResidence: false },
  ]);
  const [otherDebts, setOtherDebts] = useState(0);
  const [realisedInvestmentReturnPercent, setRealisedInvestmentReturnPercent] = useState(4);
  const newSystemTaxAmount = estimateBox3TaxFromNewSystem(assets, hasFiscalPartner, realisedInvestmentReturnPercent / 100).taxAmount;

  // Live preview (always-on rough preview shown above the formal "Bereken" result)
  const previewResult = (() => {
    try {
      return calculateBox3TaxForYear(assets, hasFiscalPartner, selectedYear);
    } catch {
      return null;
    }
  })();

  const syncPropertyTotals = (entries: PropertyEntry[], oDebts = otherDebts) => {
    const nlTotal = entries.filter(e => e.location === 'nl' && !e.isPrimaryResidence).reduce((s, e) => s + e.value, 0);
    const ftpTotal = entries.filter(e => e.location !== 'nl').reduce((s, e) => s + e.value, 0);
    const mortgageTotal = entries.filter(e => !e.isPrimaryResidence).reduce((s, e) => s + (e.hasMortgage ? e.mortgage : 0), 0);
    setAssets(a => ({ ...a, properties: nlTotal, foreignTreatyProperties: ftpTotal, debts: oDebts + mortgageTotal }));
  };

  const addPropertyEntry = () => {
    setPropertyEntries(prev => [...prev, { id: Date.now().toString(), value: 0, location: 'nl', mortgage: 0, hasMortgage: false, isPrimaryResidence: false }]);
  };

  const removePropertyEntry = (id: string) => {
    setPropertyEntries(prev => {
      const updated = prev.filter(e => e.id !== id);
      syncPropertyTotals(updated);
      return updated;
    });
    if (showResults) setShowResults(false);
  };

  const updatePropertyEntry = (id: string, field: keyof Omit<PropertyEntry, 'id'>, val: number | PropertyLocation | boolean) => {
    setPropertyEntries(prev => {
      const updated = prev.map(e => {
        if (field === 'isPrimaryResidence' && val === true && e.id !== id) {
          return { ...e, isPrimaryResidence: false };
        }
        if (e.id !== id) return e;
        const next = { ...e, [field]: val };
        if (field === 'hasMortgage' && val === false) next.mortgage = 0;
        if (field === 'isPrimaryResidence' && val === true) {
          next.location = 'nl';
          next.hasMortgage = false;
          next.mortgage = 0;
        }
        if (field === 'location' && val !== 'nl') {
          next.isPrimaryResidence = false;
        }
        return next;
      });
      syncPropertyTotals(updated);
      return updated;
    });
    if (showResults) setShowResults(false);
  };

  useEffect(() => {
    if (didInitFromUrl.current) return;
    didInitFromUrl.current = true;
    const p = new URLSearchParams(window.location.search);
    const fromUrl: Assets = {
      bankSavings: parseFloat(p.get('bs') || '0') || 0,
      investments: parseFloat(p.get('inv') || '0') || 0,
      properties: parseFloat(p.get('prop') || '0') || 0,
      foreignTreatyProperties: parseFloat(p.get('ftp') || '0') || 0,
      otherAssets: parseFloat(p.get('oth') || '0') || 0,
      greenInvestments: parseFloat(p.get('gri') || '0') || 0,
      debts: parseFloat(p.get('dbt') || '0') || 0,
    };
    const fp = p.get('fp') === '1';
    if (Object.values(fromUrl).some((v) => v > 0)) {
      setAssets(fromUrl);
      const entries: PropertyEntry[] = [];
      if (fromUrl.properties > 0) entries.push({ id: '1', value: fromUrl.properties, location: 'nl', mortgage: 0, hasMortgage: false, isPrimaryResidence: false });
      if (fromUrl.foreignTreatyProperties > 0) entries.push({ id: '2', value: fromUrl.foreignTreatyProperties, location: 'treaty', mortgage: 0, hasMortgage: false, isPrimaryResidence: false });
      if (entries.length > 0) setPropertyEntries(entries);
      if (fromUrl.debts > 0) setOtherDebts(fromUrl.debts);
      const urlYear = (p.get('yr') as TaxYear) || '2025';
      setSelectedYear(urlYear);
      setHasFiscalPartner(fp);
      const r = calculateBox3TaxForYear(fromUrl, fp, urlYear);
      setCalculationResult(r);
      const urlPrevYear = urlYear === '2026' ? '2025' : urlYear === '2025' ? '2024' : null;
      setResultPrevYear(urlPrevYear ? calculateBox3TaxForYear(fromUrl, fp, urlPrevYear) : null);
      setAlternativeTaxAmount(calculateBox3TaxForYear(fromUrl, !fp, urlYear).taxAmount);
      setShowResults(true);
    }
  }, []);

  const handleInputChange = (field: keyof Assets, value: number) => {
    setAssets((prev) => ({ ...prev, [field]: value }));
    if (showResults) setShowResults(false);
  };

  const trackAssetUpdate = (field: keyof Assets, value: number) => {
    trackEvent(AnalyticsEvent.UPDATE_ASSET, { assetType: field, assetValue: value });
  };

  const handleOtherDebtsChange = (v: number) => {
    setOtherDebts(v);
    syncPropertyTotals(propertyEntries, v);
    if (showResults) setShowResults(false);
  };

  const buildShareUrl = (currentAssets: Assets, fp: boolean, year: TaxYear): string => {
    const p = new URLSearchParams();
    if (currentAssets.bankSavings) p.set('bs', String(currentAssets.bankSavings));
    if (currentAssets.investments) p.set('inv', String(currentAssets.investments));
    if (currentAssets.properties) p.set('prop', String(currentAssets.properties));
    if (currentAssets.foreignTreatyProperties) p.set('ftp', String(currentAssets.foreignTreatyProperties));
    if (currentAssets.otherAssets) p.set('oth', String(currentAssets.otherAssets));
    if (currentAssets.greenInvestments) p.set('gri', String(currentAssets.greenInvestments));
    if (currentAssets.debts) p.set('dbt', String(currentAssets.debts));
    if (fp) p.set('fp', '1');
    if (year !== '2025') p.set('yr', year);
    const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
    return `${base}?${p.toString()}`;
  };

  const handleCalculate = () => {
    const r = calculateBox3TaxForYear(assets, hasFiscalPartner, selectedYear);
    const prevYear = selectedYear === '2026' ? '2025' : selectedYear === '2025' ? '2024' : null;
    const rPrev = prevYear ? calculateBox3TaxForYear(assets, hasFiscalPartner, prevYear) : null;
    const altAmount = calculateBox3TaxForYear(assets, !hasFiscalPartner, selectedYear).taxAmount;

    setCalculationResult(r);
    setResultPrevYear(rPrev);
    setAlternativeTaxAmount(altAmount);
    setShowResults(true);

    router.replace(buildShareUrl(assets, hasFiscalPartner, selectedYear), undefined, { shallow: true });

    trackEvent(AnalyticsEvent.CALCULATE_TAX, {
      hasFiscalPartner,
      totalAssets: Object.values(assets).reduce((s, v) => s + v, 0) - assets.debts,
      totalDebts: assets.debts,
      taxAmount: r.taxAmount,
    });

    // Scroll detailed result into view
    setTimeout(() => {
      document.getElementById('detailed-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  };

  const handleReset = () => {
    setAssets(EMPTY_ASSETS);
    setHasFiscalPartner(false);
    setShowResults(false);
    setCalculationResult(null);
    setResultPrevYear(null);
    setAlternativeTaxAmount(undefined);
    setPropertyEntries([{ id: '1', value: 0, location: 'nl', mortgage: 0, hasMortgage: false, isPrimaryResidence: false }]);
    setOtherDebts(0);
    setSelectedYear('2025');
    router.replace(router.pathname, undefined, { shallow: true });
    trackEvent(AnalyticsEvent.RESET_CALCULATOR);
  };

  const handleCopyLink = () => {
    const url = buildShareUrl(assets, hasFiscalPartner, selectedYear);
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Use a single JSON-LD object with @graph for multiple records. Some SEO validator
  // extensions fail on a top-level array where each entry has its own @context.
  const faqItemsArr = Array.isArray(faqItems) ? faqItems : [];
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "name": "Box 3 Belastingcalculator",
        "applicationCategory": "FinanceApplication",
        "operatingSystem": "Web Browser",
        "offers": { "@type": "Offer", "price": "0", "priceCurrency": "EUR" },
        "description": "Box 3 belasting uitrekenen voor tweede woning, beleggingen, spaargeld en schulden. Met de tarieven voor 2024, 2025 en 2026, en wat de nieuwe box 3 vanaf 2029 voor je betekent.",
        "author": {
          "@type": "Person",
          "name": "Dejan Petković",
          "url": "https://2e-woning.nl/over",
        },
        "publisher": {
          "@type": "Organization",
          "name": "Elands AI",
        },
      },
      {
        "@type": "FAQPage",
        "mainEntity": faqItemsArr.map((it) => ({
          "@type": "Question",
          "name": it.q,
          "acceptedAnswer": { "@type": "Answer", "text": it.a },
        })),
      },
    ],
  };

  const currentRates = RATES_BY_YEAR[selectedYear];

  return (
    <>
      <NextSeo
        title={t('title')}
        description={t('subtitle')}
        openGraph={{ title: t('title'), description: t('subtitle') }}
      />
      <Script
        id="structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <main className="min-h-screen bg-appleGray-50 text-appleGray-900">
        <section id="calculator" className="px-5 md:px-8 pt-14 md:pt-20 pb-16">
          <div className="max-w-[1024px] mx-auto">
            <header className="text-center mb-10 md:mb-14">
              <h1 className="text-[40px] md:text-[56px] leading-[1.07] font-semibold tracking-display">
                {t('calculator.heroTitle')}
              </h1>
              <p className="mt-4 text-[19px] md:text-[21px] text-appleGray-500 max-w-[38ch] mx-auto leading-snug">
                {t('calculator.heroSubtitle')}
              </p>
            </header>

            <div data-no-auto-ads>
              <CalculatorCard
                selectedYear={selectedYear}
                setSelectedYear={(y) => { setSelectedYear(y); if (showResults) setShowResults(false); }}
                assets={assets}
                handleInputChange={handleInputChange}
                trackAssetUpdate={trackAssetUpdate}
                hasFiscalPartner={hasFiscalPartner}
                setHasFiscalPartner={(v) => { setHasFiscalPartner(v); if (showResults) setShowResults(false); }}
                propertyEntries={propertyEntries}
                addPropertyEntry={addPropertyEntry}
                removePropertyEntry={removePropertyEntry}
                updatePropertyEntry={updatePropertyEntry}
                otherDebts={otherDebts}
                handleOtherDebtsChange={handleOtherDebtsChange}
                previewResult={previewResult}
                newSystemTaxAmount={newSystemTaxAmount}
                onCalculate={handleCalculate}
                onCopyLink={handleCopyLink}
                onReset={handleReset}
                copied={copied}
              />
            </div>
          </div>
        </section>

        <section id="wat-verandert" className="px-5 md:px-8 pb-16 md:pb-24">
          <div className="max-w-[1024px] mx-auto">
            <h2 className="text-[32px] md:text-[40px] leading-tight font-semibold tracking-display mb-3">
              {t('timeline.title')}
            </h2>
            <p className="text-[17px] text-appleGray-500 max-w-[60ch] leading-relaxed mb-10">
              {t('timeline.intro')}
            </p>
            <TaxChangeTimeline
              assets={assets}
              hasFiscalPartner={hasFiscalPartner}
              realisedInvestmentReturnPercent={realisedInvestmentReturnPercent}
              onRealisedInvestmentReturnChange={setRealisedInvestmentReturnPercent}
            />
          </div>
        </section>

        {showResults && calculationResult && (
          <section id="detailed-result" className="bg-white px-5 md:px-8 py-16 md:py-20">
            <div className="max-w-[1024px] mx-auto">
              <h2 className="text-[32px] md:text-[40px] leading-tight font-semibold tracking-display mb-3">
                {t('home.stepByStepTitle')}
              </h2>
              <p className="text-[17px] text-appleGray-500 max-w-[60ch] leading-relaxed mb-10">
                {t('home.stepByStepIntro')}
              </p>
              <div className="grid lg:grid-cols-[2fr_1fr] gap-6 items-start">
                <ResultCard
                  result={calculationResult}
                  resultPrevYear={resultPrevYear ?? undefined}
                  alternativeTaxAmount={alternativeTaxAmount}
                  alternativeHasFiscalPartner={!hasFiscalPartner}
                  selectedYear={selectedYear}
                  className="bg-appleGray-50"
                />
                <div className="space-y-6 lg:sticky lg:top-20">
                  <EmailCapture />
                  <CompanyInfo />
                </div>
              </div>
              <h3 className="mt-14 text-[21px] font-semibold tracking-display mb-4">{t('home.ratesTitle', { year: selectedYear })}</h3>
              <div className="grid sm:grid-cols-3 gap-4">
                <RateCell category={t('home.rateSavings')} rate={currentRates.savings} />
                <RateCell category={t('home.rateInvestments')} rate={currentRates.invest} />
                <RateCell category={t('home.rateDebts')} rate={currentRates.debt} />
              </div>
              <p className="mt-4 text-[13px] text-appleGray-500">
                <a href={BELASTINGDIENST_BOX3_URL_BY_YEAR[selectedYear]} target="_blank" rel="noopener noreferrer" className="text-accent-500 hover:underline">
                  {t('home.ratesSource', { year: selectedYear })}
                </a>
              </p>
            </div>
          </section>
        )}

        <section id="faq" className="px-5 md:px-8 py-16 md:py-24">
          <div className="max-w-[680px] mx-auto">
            <h2 className="text-[32px] md:text-[40px] leading-tight font-semibold tracking-display mb-8">{t('home.faqTitle')}</h2>
            <div className="border-t border-appleGray-200">
              {faqItems.map((item, index) => (
                <details key={index} className="group border-b border-appleGray-200">
                  <summary className="flex justify-between items-center gap-6 py-5 cursor-pointer list-none">
                    <h3 className="m-0 text-[17px] md:text-[19px] font-semibold tracking-normal leading-snug flex-1">
                      {item.q}
                    </h3>
                    <svg className="w-4 h-4 text-appleGray-500 transition-transform group-open:rotate-180 flex-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </summary>
                  <div className="pb-5 text-[17px] text-appleGray-700 leading-relaxed">
                    {item.a}
                    {item.sources && <SourceChip sources={item.sources} />}
                  </div>
                </details>
              ))}
            </div>
            <div className="mt-12 flex items-start gap-4 rounded-2xl bg-white p-5 md:p-6">
              <div aria-hidden="true" className="flex-none w-10 h-10 rounded-full bg-appleGray-100 flex items-center justify-center text-sm font-semibold text-accent-600">
                DP
              </div>
              <div>
                <h2 className="text-[17px] leading-snug font-semibold tracking-normal">{t('home.authorTitle')}</h2>
                <p className="mt-1 text-[15px] text-appleGray-600 leading-relaxed">{t('home.authorBody')}</p>
                <Link href="/over" className="mt-2 inline-block text-[15px] text-accent-500 no-underline hover:underline">{t('home.authorLink')} ›</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-white px-5 md:px-8 py-16 md:py-24">
          <div className="max-w-[1024px] mx-auto">
            <div className="flex items-baseline justify-between gap-6 mb-8">
              <h2 className="text-[32px] md:text-[40px] leading-tight font-semibold tracking-display">{t('blog.homeTitle')}</h2>
              <Link href={BLOG_INDEX_PATH} className="flex-none text-[17px] text-accent-500 no-underline hover:underline">{t('blog.allArticles')} ›</Link>
            </div>
            <div className="grid md:grid-cols-3 gap-4 [&>a]:bg-appleGray-50">
              {BLOG_ARTICLES.slice(0, HOME_BLOG_TEASER_COUNT).map((article) => (
                <BlogArticleCard key={article.path} article={article} headingLevel="h3" />
              ))}
            </div>
            <AdBanner client={GOOGLE_ADSENSE_CLIENT} slot={GOOGLE_ADSENSE_SLOT_HORIZONTAL} className="mt-10" />
          </div>
        </section>
      </main>
    </>
  );
};

interface CalculatorCardProps {
  selectedYear: TaxYear;
  setSelectedYear: (y: TaxYear) => void;
  assets: Assets;
  handleInputChange: (field: keyof Assets, value: number) => void;
  trackAssetUpdate: (field: keyof Assets, value: number) => void;
  hasFiscalPartner: boolean;
  setHasFiscalPartner: (v: boolean) => void;
  propertyEntries: PropertyEntry[];
  addPropertyEntry: () => void;
  removePropertyEntry: (id: string) => void;
  updatePropertyEntry: (id: string, field: keyof Omit<PropertyEntry, 'id'>, val: number | PropertyLocation | boolean) => void;
  otherDebts: number;
  handleOtherDebtsChange: (v: number) => void;
  previewResult: TaxCalculationResult | null;
  newSystemTaxAmount: number;
  onCalculate: () => void;
  onCopyLink: () => void;
  onReset: () => void;
  copied: boolean;
}

const CalculatorCard: React.FC<CalculatorCardProps> = ({
  selectedYear, setSelectedYear, assets, handleInputChange, trackAssetUpdate,
  hasFiscalPartner, setHasFiscalPartner,
  propertyEntries, addPropertyEntry, removePropertyEntry, updatePropertyEntry,
  otherDebts, handleOtherDebtsChange,
  previewResult, newSystemTaxAmount, onCalculate, onCopyLink, onReset, copied,
}) => {
  const { t } = useTranslation('common');
  const thresholds = getThresholdsForYear(selectedYear);
  const partnerHintAmounts = {
    allowance: fmtEUR(hasFiscalPartner ? thresholds.TAX_FREE_AMOUNT_PARTNER : thresholds.TAX_FREE_AMOUNT_SINGLE),
    debtThreshold: fmtEUR(hasFiscalPartner ? thresholds.DEBT_THRESHOLD_PARTNER : thresholds.DEBT_THRESHOLD_SINGLE),
  };
  const effectiveRatePercent = previewResult && previewResult.taxBase > 0
    ? ((previewResult.taxAmount / previewResult.taxBase) * 100).toLocaleString('nl-NL', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '0,00';

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_360px] gap-5 items-start">
      <div className="space-y-5">
        <CalculatorGroup>
          <div className="flex items-center justify-between gap-4 py-3">
            <span className="text-[15px]">{t('yearSelector.label')}</span>
            <div className="seg max-w-[240px]" role="radiogroup" aria-label={t('yearSelector.label')}>
              {(['2024', '2025', '2026'] as TaxYear[]).map((year) => (
                <button key={year} type="button" role="radio" aria-checked={selectedYear === year}
                  className={selectedYear === year ? 'on' : ''} onClick={() => setSelectedYear(year)}>
                  {year}
                </button>
              ))}
            </div>
          </div>
          <SwitchRow
            label={t('personal.fiscalPartner')}
            hint={t('calculator.partnerHint', partnerHintAmounts)}
            checked={hasFiscalPartner}
            onToggle={() => setHasFiscalPartner(!hasFiscalPartner)}
          />
        </CalculatorGroup>

        <CalculatorGroup title={t('calculator.groupSavingsAndInvestments')}>
          <AmountSlider label={t('assets.bankSavings')} value={assets.bankSavings} sliderMax={500_000}
            onChange={(v) => handleInputChange('bankSavings', v)} onChangeEnd={(v) => trackAssetUpdate('bankSavings', v)} />
          <AmountSlider label={t('assets.investments')} value={assets.investments} sliderMax={1_000_000}
            onChange={(v) => handleInputChange('investments', v)} onChangeEnd={(v) => trackAssetUpdate('investments', v)} />
        </CalculatorGroup>

        {propertyEntries.map((entry, index) => (
          <PropertyGroup
            key={entry.id}
            entry={entry}
            index={index}
            canRemove={propertyEntries.length > 1}
            onUpdate={(field, val) => updatePropertyEntry(entry.id, field, val)}
            onRemove={() => removePropertyEntry(entry.id)}
          />
        ))}
        <button type="button" onClick={addPropertyEntry} className="text-[15px] text-accent-500 hover:underline px-1">
          + {t('assets.addProperty')}
        </button>

        <CalculatorGroup title={t('calculator.groupOtherAssetsAndDebts')}>
          <AmountSlider label={t('assets.otherAssets')} value={assets.otherAssets} sliderMax={250_000}
            onChange={(v) => handleInputChange('otherAssets', v)} onChangeEnd={(v) => trackAssetUpdate('otherAssets', v)} />
          <AmountSlider label={t('assets.greenInvestments')} hint={t('calculator.greenInvestmentsHint', { amount: fmtEUR(hasFiscalPartner ? thresholds.GREEN_INVESTMENTS_EXEMPTION_PARTNER : thresholds.GREEN_INVESTMENTS_EXEMPTION_SINGLE) })} value={assets.greenInvestments} sliderMax={150_000}
            onChange={(v) => handleInputChange('greenInvestments', v)} onChangeEnd={(v) => trackAssetUpdate('greenInvestments', v)} />
          <AmountSlider label={t('debts.otherDebtsLabel')} value={otherDebts} sliderMax={250_000}
            onChange={handleOtherDebtsChange} />
        </CalculatorGroup>
        <div className="lg:hidden">
          <CalculationLinks onCopyLink={onCopyLink} onReset={onReset} copied={copied} />
        </div>
      </div>

      {previewResult && (
        <aside className="sticky bottom-3 lg:bottom-auto lg:top-20 rounded-2xl bg-white/90 backdrop-blur-md p-4 lg:p-6 shadow-lg lg:shadow-none lg:bg-white" aria-live="polite">
          <div className="flex items-center justify-between gap-4 lg:block">
            <div>
              <p className="text-[13px] lg:text-[15px] text-appleGray-500">{t('calculator.estimatedTax', { year: selectedYear })}</p>
              <p className="mt-0.5 lg:mt-1 text-[28px] lg:text-[56px] leading-none font-semibold tracking-display-tight tabular-nums">
                €{fmtEUR(previewResult.taxAmount)}
              </p>
              <p className="hidden lg:block mt-2 text-[15px] text-appleGray-500">
                {t('calculator.perYear')} · {t('calculator.effectiveRate')} {effectiveRatePercent}%
              </p>
            </div>
            <button type="button" onClick={onCalculate} className="btn btn-primary flex-none lg:hidden">{t('calculator.showCalculationShort')}</button>
          </div>
          <a href="#wat-verandert" className="hidden lg:flex mt-6 items-center justify-between gap-4 rounded-xl bg-appleGray-50 px-4 py-3 text-[15px] hover:bg-appleGray-100 transition-colors">
            <span className="text-appleGray-700">{t('timeline.asideLabel', { year: NEW_SYSTEM_START_YEAR })}</span>
            <span className="font-semibold tabular-nums">€{fmtEUR(newSystemTaxAmount)} <span aria-hidden className="text-accent-500">›</span></span>
          </a>
          <div className="hidden lg:block mt-6">
            <button type="button" onClick={onCalculate} className="btn btn-primary w-full">{t('calculator.showCalculation')}</button>
            <CalculationLinks onCopyLink={onCopyLink} onReset={onReset} copied={copied} />
          </div>
        </aside>
      )}
    </div>
  );
};

const CalculationLinks: React.FC<{ onCopyLink: () => void; onReset: () => void; copied: boolean }> = ({ onCopyLink, onReset, copied }) => {
  const { t } = useTranslation('common');
  return (
    <div className="mt-4 flex justify-center gap-6 text-[15px]">
      <button type="button" onClick={onCopyLink} className="text-accent-500 hover:underline">
        {copied ? t('buttons.copied') : t('buttons.copyLink')}
      </button>
      <button type="button" onClick={onReset} className="text-accent-500 hover:underline">{t('buttons.reset')}</button>
    </div>
  );
};

const CalculatorGroup: React.FC<{ title?: string; children: React.ReactNode }> = ({ title, children }) => (
  <div>
    {title && <h2 className="text-[13px] font-normal tracking-normal text-appleGray-500 px-1 mb-2">{title}</h2>}
    <div className="rounded-2xl bg-white px-5 md:px-6 py-2 divide-y divide-appleGray-100">{children}</div>
  </div>
);

const SwitchRow: React.FC<{ label: string; hint?: string; checked: boolean; onToggle: () => void }> = ({ label, hint, checked, onToggle }) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div>
      <p className="text-[15px]">{label}</p>
      {hint && <p className="text-[13px] text-appleGray-500 mt-0.5">{hint}</p>}
    </div>
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onToggle} className="switch" />
  </div>
);

interface PropertyGroupProps {
  entry: PropertyEntry;
  index: number;
  canRemove: boolean;
  onUpdate: (field: keyof Omit<PropertyEntry, 'id'>, val: number | PropertyLocation | boolean) => void;
  onRemove: () => void;
}

const PropertyGroup: React.FC<PropertyGroupProps> = ({ entry, index, canRemove, onUpdate, onRemove }) => {
  const { t } = useTranslation('common');
  const locationLabelByLocation: Record<PropertyLocation, string> = {
    nl: t('assets.netherlands'),
    treaty: t('assets.treatyCountry'),
    noTreaty: t('assets.noTreatyCountry'),
  };
  const locationNoteByLocation: Record<PropertyLocation, string | null> = {
    nl: null,
    treaty: t('assets.treatyNote'),
    noTreaty: t('assets.noTreatyNote'),
  };
  const countsInBox3 = !entry.isPrimaryResidence;

  return (
    <div>
      <div className="flex items-baseline justify-between px-1 mb-2">
        <h2 className="text-[13px] font-normal tracking-normal text-appleGray-500">{t('assets.propertyLabel', { number: index + 1 })}</h2>
        {canRemove && (
          <button type="button" onClick={onRemove} className="text-[13px] text-accent-500 hover:underline">
            {t('assets.removeProperty')}
          </button>
        )}
      </div>
      <div className="rounded-2xl bg-white px-5 md:px-6 py-2 divide-y divide-appleGray-100">
        <div className="py-3">
          <div className="seg" role="radiogroup" aria-label={t('calculator.propertyLocation')}>
            {(['nl', 'treaty', 'noTreaty'] as PropertyLocation[]).map((location) => (
              <button key={location} type="button" role="radio" aria-checked={entry.location === location}
                className={entry.location === location ? 'on' : ''} disabled={entry.isPrimaryResidence}
                onClick={() => onUpdate('location', location)}>
                {locationLabelByLocation[location]}
              </button>
            ))}
          </div>
          {locationNoteByLocation[entry.location] && (
            <p className="text-[13px] text-appleGray-500 mt-2 leading-snug">{locationNoteByLocation[entry.location]}</p>
          )}
        </div>
        {entry.location === 'nl' && (
          <SwitchRow
            label={t('assets.primaryResidence')}
            hint={entry.isPrimaryResidence ? t('assets.primaryResidenceNote') : undefined}
            checked={entry.isPrimaryResidence}
            onToggle={() => onUpdate('isPrimaryResidence', !entry.isPrimaryResidence)}
          />
        )}
        {countsInBox3 && (
          <AmountSlider label={t('calculator.wozValue')} hint={t('calculator.wozHint')} value={entry.value} sliderMax={1_500_000}
            onChange={(v) => onUpdate('value', v)} />
        )}
        {countsInBox3 && entry.location === 'nl' && (
          <SwitchRow label={t('debts.hasMortgage')} checked={entry.hasMortgage} onToggle={() => onUpdate('hasMortgage', !entry.hasMortgage)} />
        )}
        {countsInBox3 && entry.location === 'nl' && entry.hasMortgage && (
          <AmountSlider label={t('debts.mortgageAmount')} value={entry.mortgage} sliderMax={Math.max(entry.value, 500_000)}
            onChange={(v) => onUpdate('mortgage', v)} />
        )}
      </div>
    </div>
  );
};

const RateCell: React.FC<{ category: string; rate: string }> = ({ category, rate }) => (
  <div className="rounded-2xl bg-appleGray-50 p-6">
    <p className="text-[15px] text-appleGray-500">{category}</p>
    <p className="mt-2 text-[34px] leading-none font-semibold tracking-display-tight tabular-nums">{rate}</p>
  </div>
);

export default Home;
