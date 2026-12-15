import React, { useState } from 'react';
import { useTranslation } from 'next-i18next';

interface AmountSliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  onChangeEnd?: (value: number) => void;
  sliderMax: number;
  hint?: string;
}

const SLIDER_STEP_EUR = 10_000;

const formatEuro = (amount: number) => `€${new Intl.NumberFormat('nl-NL').format(Math.round(amount))}`;

// The slider moves in steps of €10.000. Tapping the amount allows an exact value, which also extends the range.
const AmountSlider: React.FC<AmountSliderProps> = ({
  label, value, onChange, onChangeEnd, sliderMax, hint,
}) => {
  const { t } = useTranslation('common');
  const [exactAmountDraft, setExactAmountDraft] = useState<string | null>(null);

  const rangeMax = Math.max(sliderMax, Math.ceil(value / SLIDER_STEP_EUR) * SLIDER_STEP_EUR);
  const filledPercent = rangeMax > 0 ? (value / rangeMax) * 100 : 0;

  const commitExactAmount = () => {
    if (exactAmountDraft === null) return;
    const exactAmount = parseInt(exactAmountDraft.replace(/[^0-9]/g, ''), 10) || 0;
    setExactAmountDraft(null);
    onChange(exactAmount);
    onChangeEnd?.(exactAmount);
  };

  return (
    <div className="py-3">
      <div className="flex items-baseline justify-between gap-4">
        <label className="text-[15px] text-appleGray-900">{label}</label>
        {exactAmountDraft === null ? (
          <button
            type="button"
            onClick={() => setExactAmountDraft(value === 0 ? '' : String(value))}
            className="text-[17px] font-semibold tabular-nums text-appleGray-900 rounded-md px-1 -mx-1 hover:bg-appleGray-50"
            aria-label={t('calculator.editExact', { label })}
          >
            {formatEuro(value)}
          </button>
        ) : (
          <input
            type="text"
            inputMode="numeric"
            autoFocus
            value={exactAmountDraft}
            onChange={(e) => setExactAmountDraft(e.target.value)}
            onBlur={commitExactAmount}
            onKeyDown={(e) => { if (e.key === 'Enter') commitExactAmount(); }}
            aria-label={t('calculator.editExact', { label })}
            className="w-36 !py-1 !px-2 text-right text-[17px] font-semibold tabular-nums"
          />
        )}
      </div>
      {hint && <p className="text-[13px] text-appleGray-500 mt-0.5">{hint}</p>}
      <input
        type="range"
        min={0}
        max={rangeMax}
        step={SLIDER_STEP_EUR}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerUp={() => onChangeEnd?.(value)}
        onKeyUp={() => onChangeEnd?.(value)}
        aria-label={label}
        aria-valuetext={formatEuro(value)}
        className="range mt-2"
        style={{ '--fill': `${filledPercent}%` } as React.CSSProperties}
      />
    </div>
  );
};

export default AmountSlider;
