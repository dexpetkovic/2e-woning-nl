import React from 'react';
import { useTranslation } from 'next-i18next';
import SourceChip from '@/components/SourceChip';
import {
  Assets,
  NEW_SYSTEM_RULES,
  THRESHOLDS_2026,
  THRESHOLDS_2027,
  TAX_RATES_2027,
  calculateBox3TaxForTransitionYears,
  calculateBox3TaxForYear,
  estimateBox3TaxFromNewSystem,
} from '@/utils/taxCalculations';

interface TaxChangeTimelineProps {
  assets: Assets;
  hasFiscalPartner: boolean;
  realisedInvestmentReturnPercent: number;
  onRealisedInvestmentReturnChange: (percent: number) => void;
}

const REALISED_RETURN_MIN_PERCENT = 0;
const REALISED_RETURN_MAX_PERCENT = 12;

// Each fact in the timeline cites one or more of these sources. The list under the cards shows them in first-use order.
const SOURCE_URL_BY_ID = {
  belastingdienst2026: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/box-3/content/berekening-box-3-inkomen-2026',
  belastingdienst2027: 'https://www.belastingdienst.nl/wps/wcm/connect/nl/box-3/content/berekening-box-3-inkomen-2027',
  senateVote: 'https://www.eerstekamer.nl/nieuws/20261215/senaat_kiest_voor',
  rijksoverheidPlans: 'https://www.rijksoverheid.nl/themas/werk/inkomstenbelasting/plannen-werkelijk-rendement-box-3',
  explanatoryMemorandum: 'https://zoek.officielebekendmakingen.nl/kst-36748-3.html',
  capitalGainsAmendment: 'https://www.eerstekamer.nl/wetsvoorstel/37053_novelle_uitbreiding',
  vastgoedInsider: 'https://vastgoedinsider.nl/eerste-kamer-stemt-in-met-nieuwe-box-3-vanaf-2029-belasting-over-huur-en-winst-bij-verkoop/',
} as const;

type SourceId = keyof typeof SOURCE_URL_BY_ID;

interface CitedPoint {
  text: string;
  sourceIds: SourceId[];
}

// Each card shows its first points; the rest move into the details panel under the cards.
const VISIBLE_POINTS_PER_PHASE = 2;

const ASSUMPTION_KEYS = ['year2028', 'interest', 'ownUse', 'investments', 'topRate', 'treaty', 'notModelled'] as const;

const formatWholeEuro = (amount: number) => `€${Math.round(amount).toLocaleString('nl-NL')}`;
const formatPercent = (rate: number) => `${(rate * 100).toLocaleString('nl-NL', { maximumFractionDigits: 2 })}%`;

const TaxChangeTimeline: React.FC<TaxChangeTimelineProps> = ({
  assets, hasFiscalPartner, realisedInvestmentReturnPercent, onRealisedInvestmentReturnChange,
}) => {
  const { t } = useTranslation('common');
  const personCount = hasFiscalPartner ? 2 : 1;

  const taxNow = calculateBox3TaxForYear(assets, hasFiscalPartner, '2026').taxAmount;
  const taxTransition = calculateBox3TaxForTransitionYears(assets, hasFiscalPartner).taxAmount;
  const taxNewSystem = estimateBox3TaxFromNewSystem(assets, hasFiscalPartner, realisedInvestmentReturnPercent / 100).taxAmount;

  const phases: { key: string; years: string; title: string; amount: number; difference: number | null; points: CitedPoint[] }[] = [
    {
      key: 'now',
      years: '2026',
      title: t('timeline.now.title'),
      amount: taxNow,
      difference: null,
      points: [
        { text: t('timeline.now.point1'), sourceIds: ['belastingdienst2026'] },
        { text: t('timeline.now.point2', { allowance: formatWholeEuro(THRESHOLDS_2026.TAX_FREE_AMOUNT_SINGLE * personCount) }), sourceIds: ['belastingdienst2026'] },
      ],
    },
    {
      key: 'transition',
      years: '2027-2028',
      title: t('timeline.transition.title'),
      amount: taxTransition,
      difference: taxTransition - taxNow,
      points: [
        { text: t('timeline.transition.point1'), sourceIds: ['senateVote', 'belastingdienst2027'] },
        {
          text: t('timeline.transition.point2', {
            allowance: formatWholeEuro(THRESHOLDS_2027.TAX_FREE_AMOUNT_SINGLE * personCount),
            investmentsRate: formatPercent(TAX_RATES_2027.INVESTMENTS_RATE),
          }),
          sourceIds: ['belastingdienst2027'],
        },
        { text: t('timeline.transition.point3'), sourceIds: ['belastingdienst2027'] },
        { text: t('timeline.transition.point4'), sourceIds: ['senateVote', 'vastgoedInsider'] },
      ],
    },
    {
      key: 'newSystem',
      years: t('timeline.newSystem.years'),
      title: t('timeline.newSystem.title'),
      amount: taxNewSystem,
      difference: taxNewSystem - taxNow,
      points: [
        {
          text: t('timeline.newSystem.point3', {
            taxFree: formatWholeEuro(NEW_SYSTEM_RULES.TAX_FREE_RESULT_PER_PERSON),
            basicRate: formatPercent(NEW_SYSTEM_RULES.BASIC_RATE),
            topRate: formatPercent(NEW_SYSTEM_RULES.TOP_RATE),
            threshold: formatWholeEuro(NEW_SYSTEM_RULES.TOP_RATE_THRESHOLD_PER_PERSON),
          }),
          sourceIds: ['rijksoverheidPlans'],
        },
        { text: t('timeline.newSystem.point1', { rate: formatPercent(NEW_SYSTEM_RULES.OWN_USE_REAL_ESTATE_RATE) }), sourceIds: ['explanatoryMemorandum'] },
        { text: t('timeline.newSystem.point2'), sourceIds: ['rijksoverheidPlans', 'capitalGainsAmendment'] },
        { text: t('timeline.newSystem.point4'), sourceIds: ['explanatoryMemorandum'] },
        { text: t('timeline.newSystem.point5'), sourceIds: ['explanatoryMemorandum', 'senateVote'] },
      ],
    },
  ];

  const citedSourceIds: SourceId[] = [];
  phases.forEach((phase) => phase.points.forEach((point) => point.sourceIds.forEach((sourceId) => {
    if (!citedSourceIds.includes(sourceId)) citedSourceIds.push(sourceId);
  })));

  const extraPointsByPhase = phases
    .map((phase) => ({ years: phase.years, points: phase.points.slice(VISIBLE_POINTS_PER_PHASE) }))
    .filter((phaseExtras) => phaseExtras.points.length > 0);

  const renderCitedPoint = (point: CitedPoint) => (
    <>
      {point.text}
      <SourceChip
        sources={point.sourceIds.map((sourceId) => ({
          label: t(`timeline.sourceLabels.${sourceId}`),
          title: t(`timeline.sources.${sourceId}`),
          href: SOURCE_URL_BY_ID[sourceId],
        }))}
      />
    </>
  );

  const realisedReturnFillPercent =
    ((realisedInvestmentReturnPercent - REALISED_RETURN_MIN_PERCENT) / (REALISED_RETURN_MAX_PERCENT - REALISED_RETURN_MIN_PERCENT)) * 100;

  return (
    <div>
      <ol className="grid md:grid-cols-3 gap-4">
        {phases.map((phase, phaseIndex) => (
          <li key={phase.key} className="rounded-2xl bg-white p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <span className="flex-none w-7 h-7 rounded-full bg-appleGray-900 text-white text-[13px] font-semibold flex items-center justify-center tabular-nums">
                {phaseIndex + 1}
              </span>
              <div>
                <p className="text-[13px] text-appleGray-500 tabular-nums">{phase.years}</p>
                <h3 className="text-[17px] font-semibold leading-snug">{phase.title}</h3>
              </div>
            </div>

            <p className="text-[40px] leading-none font-semibold tracking-display-tight tabular-nums">
              {formatWholeEuro(phase.amount)}
            </p>
            <p className="mt-2 text-[13px] text-appleGray-500">{t('calculator.perYear')}{phase.key !== 'now' && ` · ${t('timeline.estimate')}`}</p>
            <p className={`mt-1 text-[15px] font-medium tabular-nums min-h-[1.5em] ${
              phase.difference == null ? 'text-appleGray-500'
                : phase.difference > 0.5 ? 'text-warn'
                  : phase.difference < -0.5 ? 'text-good' : 'text-appleGray-500'
            }`}>
              {phase.difference == null
                ? t('timeline.baseline')
                : Math.abs(phase.difference) < 0.5
                  ? t('timeline.noChange')
                  : t(phase.difference > 0 ? 'timeline.moreThanNow' : 'timeline.lessThanNow', { amount: formatWholeEuro(Math.abs(phase.difference)) })}
            </p>

            <ul className="mt-5 pt-5 border-t border-appleGray-100 space-y-3 text-[15px] text-appleGray-700 leading-snug">
              {phase.points.slice(0, VISIBLE_POINTS_PER_PHASE).map((point) => (
                <li key={point.text}>{renderCitedPoint(point)}</li>
              ))}
            </ul>

            {phase.key === 'newSystem' && (
              <div className="mt-auto pt-6">
                <div className="flex items-baseline justify-between gap-4 mb-2">
                  <label htmlFor="realised-investment-return" className="text-[15px]">{t('timeline.realisedReturn')}</label>
                  <span className="text-[17px] font-semibold tabular-nums">
                    {realisedInvestmentReturnPercent.toLocaleString('nl-NL')}%
                  </span>
                </div>
                <input
                  id="realised-investment-return"
                  type="range"
                  min={REALISED_RETURN_MIN_PERCENT}
                  max={REALISED_RETURN_MAX_PERCENT}
                  step={0.5}
                  value={realisedInvestmentReturnPercent}
                  onChange={(e) => onRealisedInvestmentReturnChange(parseFloat(e.target.value))}
                  className="range"
                  style={{ '--fill': `${realisedReturnFillPercent}%` } as React.CSSProperties}
                />
                <p className="mt-2 text-[13px] text-appleGray-500 leading-relaxed">{t('timeline.realisedReturnHint')}</p>
              </div>
            )}
          </li>
        ))}
      </ol>

      <details className="group mt-4 rounded-2xl bg-white">
        <summary className="flex items-center justify-between gap-4 px-6 py-4 cursor-pointer list-none text-[15px] text-appleGray-900">
          {t('timeline.detailsToggle')}
          <svg className="w-4 h-4 text-appleGray-500 transition-transform group-open:rotate-180 flex-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </summary>
        <div className="px-6 pb-8 pt-2 grid md:grid-cols-3 gap-10 text-[15px] text-appleGray-600 leading-relaxed">
          <div>
            <h3 className="text-[17px] font-semibold text-appleGray-900 mb-3">{t('timeline.moreDetailsTitle')}</h3>
            <div className="space-y-4">
              {extraPointsByPhase.map((phaseExtras) => (
                <div key={phaseExtras.years}>
                  <p className="text-[13px] text-appleGray-500 tabular-nums mb-1">{phaseExtras.years}</p>
                  <ul className="space-y-2 text-appleGray-700">
                    {phaseExtras.points.map((point) => <li key={point.text}>{renderCitedPoint(point)}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-[17px] font-semibold text-appleGray-900 mb-3">{t('timeline.assumptionsTitle')}</h3>
            <p className="mb-3">{t('timeline.assumptionsIntro')}</p>
            <ul className="list-disc pl-5 space-y-2">
              {ASSUMPTION_KEYS.map((assumptionKey) => (
                <li key={assumptionKey}>
                  {t(`timeline.assumptions.${assumptionKey}`, {
                    savingsRate: formatPercent(TAX_RATES_2027.BANK_SAVINGS_RATE),
                    debtRate: formatPercent(TAX_RATES_2027.DEBT_RATE),
                    rate: formatPercent(NEW_SYSTEM_RULES.OWN_USE_REAL_ESTATE_RATE),
                    threshold: formatWholeEuro(NEW_SYSTEM_RULES.TOP_RATE_THRESHOLD_PER_PERSON),
                  })}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-[17px] font-semibold text-appleGray-900 mb-3">{t('timeline.sourcesTitle')}</h3>
            <ul className="space-y-3">
              {citedSourceIds.map((sourceId) => (
                <li key={sourceId}>
                  <a href={SOURCE_URL_BY_ID[sourceId]} target="_blank" rel="noopener noreferrer" className="group/source block">
                    <span className="block font-semibold text-appleGray-900 group-hover/source:text-accent-500">{t(`timeline.sourceLabels.${sourceId}`)}</span>
                    <span className="block text-appleGray-600">{t(`timeline.sources.${sourceId}`)}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </details>
    </div>
  );
};

export default TaxChangeTimeline;
