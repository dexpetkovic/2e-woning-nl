import React from 'react';
import { useTranslation } from 'next-i18next';
import { TaxCalculationResult, TaxYear } from '@/utils/taxCalculations';

interface ResultCardProps {
  result: TaxCalculationResult;
  resultPrevYear?: TaxCalculationResult;
  alternativeTaxAmount?: number;
  alternativeHasFiscalPartner?: boolean;
  selectedYear?: TaxYear;
  className?: string;
}

const fmt = (n: number, decimals = 2) =>
  n.toLocaleString('nl-NL', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const StepCard: React.FC<{ index: number; title: string; content: string }> = ({ index, title, content }) => (
  <div className="flex gap-4 py-4">
    <div className="flex-shrink-0 w-6 text-[15px] font-semibold text-appleGray-400 tabular-nums">
      {index}
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-[15px] font-semibold text-appleGray-900 mb-1">{title}</p>
      <p className="text-[13px] text-appleGray-500 leading-relaxed break-words whitespace-pre-wrap tabular-nums">{content}</p>
    </div>
  </div>
);

const ResultCard: React.FC<ResultCardProps> = ({
  result,
  resultPrevYear,
  alternativeTaxAmount,
  alternativeHasFiscalPartner,
  selectedYear = '2025',
  className = '',
}) => {
  const { t } = useTranslation('common');

  const prevYear = selectedYear === '2026' ? '2025' : selectedYear === '2025' ? '2024' : null;
  const deltaPrevYear = resultPrevYear != null ? result.taxAmount - resultPrevYear.taxAmount : null;

  return (
    <div className={`rounded-2xl p-6 md:p-8 ${className}`}>
      {/* Tax amount hero */}
      <div className="mb-6 pb-6 border-b border-appleGray-200">
        <p className="text-[13px] text-appleGray-500 mb-2">
          {t('results.title')}
        </p>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-5xl md:text-6xl font-semibold tracking-display-tight text-appleGray-900 leading-none tabular-nums">
            €{fmt(result.taxAmount)}
          </span>
          {deltaPrevYear != null && prevYear != null && (
            <span className={`text-[15px] font-medium self-center ${ deltaPrevYear > 0 ? 'text-warn' : 'text-good' }`}>
              {deltaPrevYear > 0 ? '▲' : '▼'} €{fmt(Math.abs(deltaPrevYear))} vs {prevYear}
            </span>
          )}
        </div>

        {/* Fiscal partner comparison */}
        {alternativeTaxAmount != null && (
          <div className="mt-4 flex items-center gap-2">
            <svg className="w-4 h-4 text-appleGray-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <p className="text-[15px] text-appleGray-500">
              {alternativeHasFiscalPartner ? t('results.withPartner') : t('results.withoutPartner')}
              {': '}
              <strong className="text-appleGray-900 tabular-nums">€{fmt(alternativeTaxAmount)}</strong>
            </p>
          </div>
        )}
      </div>

      {/* Summary grid */}
      <div className="grid grid-cols-2 gap-x-6 mb-6 border-b border-appleGray-200">
        <div className="py-3 border-t border-appleGray-200">
          <p className="text-xs text-appleGray-500 mb-1">{t('results.taxableReturn')}</p>
          <p className="text-[17px] font-semibold text-appleGray-900 tabular-nums">€{fmt(result.taxableReturn)}</p>
        </div>
        <div className="py-3 border-t border-appleGray-200">
          <p className="text-xs text-appleGray-500 mb-1">{t('results.taxBase')}</p>
          <p className="text-[17px] font-semibold text-appleGray-900 tabular-nums">€{fmt(result.taxBase, 0)}</p>
        </div>
        <div className="py-3 border-t border-appleGray-200">
          <p className="text-xs text-appleGray-500 mb-1">{t('results.savingsAndInvestmentBase')}</p>
          <p className="text-[17px] font-semibold text-appleGray-900 tabular-nums">€{fmt(result.savingsAndInvestmentBase, 0)}</p>
        </div>
        <div className="py-3 border-t border-appleGray-200">
          <p className="text-xs text-appleGray-500 mb-1">{t('results.benefitFromSavingsAndInvestments')}</p>
          <p className="text-[17px] font-semibold text-appleGray-900 tabular-nums">€{fmt(result.benefitFromSavingsAndInvestments)}</p>
        </div>
        {result.treatyReduction > 0 && (
          <>
            <div className="py-3 border-t border-appleGray-200">
              <p className="text-xs text-appleGray-500 mb-1">{t('results.grossTax')}</p>
              <p className="text-[17px] font-semibold text-appleGray-900 tabular-nums">€{fmt(result.grossTaxAmount)}</p>
            </div>
            <div className="py-3 border-t border-appleGray-200">
              <p className="text-xs text-good mb-1">{t('results.treatyReduction')}</p>
              <p className="text-[17px] font-semibold text-good tabular-nums">−€{fmt(result.treatyReduction)}</p>
            </div>
          </>
        )}
      </div>

      {/* Calculation steps */}
      <div>
        <p className="text-[13px] text-appleGray-500 mb-1">
          {t('results.calculationSteps')}
        </p>
        <div className="divide-y divide-appleGray-200 border-t border-appleGray-200">
          <StepCard index={1} title={t('results.step1')} content={result.steps.step1} />
          <StepCard index={2} title={t('results.step2')} content={result.steps.step2} />
          <StepCard index={3} title={t('results.step3')} content={result.steps.step3} />
          <StepCard index={4} title={t('results.step4')} content={result.steps.step4} />
          <StepCard index={5} title={t('results.step5')} content={result.steps.step5} />
          <StepCard index={6} title={t('results.step6')} content={result.steps.step6} />
        </div>
      </div>

      <p className="mt-5 text-xs text-appleGray-500 leading-relaxed">{t('results.disclaimer')}</p>
    </div>
  );
};

export default ResultCard;
