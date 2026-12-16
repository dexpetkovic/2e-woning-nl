import React from 'react';
import { useTranslation } from 'next-i18next';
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

  const phases = [
    {
      key: 'now',
      years: '2026',
      title: t('timeline.now.title'),
      amount: taxNow,
      difference: null,
      points: [
        t('timeline.now.point1'),
        t('timeline.now.point2', { allowance: formatWholeEuro(THRESHOLDS_2026.TAX_FREE_AMOUNT_SINGLE * personCount) }),
        t('timeline.now.point3'),
      ],
    },
    {
      key: 'transition',
      years: '2027 – 2028',
      title: t('timeline.transition.title'),
      amount: taxTransition,
      difference: taxTransition - taxNow,
      points: [
        t('timeline.transition.point1'),
        t('timeline.transition.point2', {
          allowance: formatWholeEuro(THRESHOLDS_2027.TAX_FREE_AMOUNT_SINGLE * personCount),
          investmentsRate: formatPercent(TAX_RATES_2027.INVESTMENTS_RATE),
        }),
        t('timeline.transition.point3'),
        t('timeline.transition.point4'),
      ],
    },
    {
      key: 'newSystem',
      years: t('timeline.newSystem.years'),
      title: t('timeline.newSystem.title'),
      amount: taxNewSystem,
      difference: taxNewSystem - taxNow,
      points: [
        t('timeline.newSystem.point1', { rate: formatPercent(NEW_SYSTEM_RULES.OWN_USE_REAL_ESTATE_RATE) }),
        t('timeline.newSystem.point2'),
        t('timeline.newSystem.point3', {
          taxFree: formatWholeEuro(NEW_SYSTEM_RULES.TAX_FREE_RESULT_PER_PERSON),
          basicRate: formatPercent(NEW_SYSTEM_RULES.BASIC_RATE),
          topRate: formatPercent(NEW_SYSTEM_RULES.TOP_RATE),
          threshold: formatWholeEuro(NEW_SYSTEM_RULES.TOP_RATE_THRESHOLD_PER_PERSON),
        }),
        t('timeline.newSystem.point4'),
      ],
    },
  ];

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
            <p className="mt-2 text-[13px] text-appleGray-500">{t('calculator.perYear')}</p>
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

            <ul className="mt-5 pt-5 border-t border-appleGray-100 space-y-2 text-[15px] text-appleGray-700 leading-snug">
              {phase.points.map((point) => (
                <li key={point} className="flex gap-2">
                  <span aria-hidden className="text-appleGray-400">·</span>
                  <span>{point}</span>
                </li>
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

      <p className="mt-6 text-[13px] text-appleGray-500 leading-relaxed max-w-[80ch]">
        {t('timeline.assumptions', {
          savingsRate: formatPercent(TAX_RATES_2027.BANK_SAVINGS_RATE),
          debtRate: formatPercent(TAX_RATES_2027.DEBT_RATE),
        })}{' '}
        <a href="https://www.eerstekamer.nl/wetsvoorstel/36748_wet_werkelijk_rendement_box" target="_blank" rel="noopener noreferrer" className="text-accent-500 hover:underline">
          {t('timeline.sourceLink')}
        </a>
      </p>
    </div>
  );
};

export default TaxChangeTimeline;
