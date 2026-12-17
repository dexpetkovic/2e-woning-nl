import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTranslation } from 'next-i18next';

export interface CitedSource {
  label: string;
  title?: string;
  href: string;
}

interface SourceChipProps {
  sources: CitedSource[];
}

const POPOVER_WIDTH_PX = 320;
const VIEWPORT_MARGIN_PX = 12;
const GAP_BETWEEN_CHIP_AND_POPOVER_PX = 10;
// The delay lets the pointer travel from the chip into the popover without closing it.
const HOVER_CLOSE_DELAY_MS = 150;
const ARROW_SIZE_PX = 12;

interface PopoverPosition {
  left: number;
  top: number;
  arrowLeft: number;
  placedAbove: boolean;
}

const hostnameOf = (href: string) => new URL(href).hostname.replace(/^www\./, '');

const SourceChip: React.FC<SourceChipProps> = ({ sources }) => {
  const { t } = useTranslation('common');
  const popoverId = useId();
  const chipRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number>();
  // A click right after a hover keeps the popover open instead of toggling it shut.
  const openedByHoverRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState<PopoverPosition | null>(null);

  const cancelScheduledClose = () => window.clearTimeout(closeTimerRef.current);
  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => setIsOpen(false), HOVER_CLOSE_DELAY_MS);
  };
  const openOnHover = (event: React.PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    cancelScheduledClose();
    if (!isOpen) openedByHoverRef.current = true;
    setIsOpen(true);
  };
  const closeOnHoverEnd = (event: React.PointerEvent) => {
    if (event.pointerType === 'mouse') scheduleClose();
  };

  const placePopoverNextToChip = useCallback(() => {
    const chip = chipRef.current;
    const popover = popoverRef.current;
    if (!chip || !popover) return;
    const chipRect = chip.getBoundingClientRect();
    const popoverHeight = popover.offsetHeight;
    const popoverWidth = popover.offsetWidth;
    const chipCentre = chipRect.left + chipRect.width / 2;
    const left = Math.min(
      Math.max(chipCentre - popoverWidth / 2, VIEWPORT_MARGIN_PX),
      window.innerWidth - popoverWidth - VIEWPORT_MARGIN_PX,
    );
    const fitsAbove = chipRect.top - popoverHeight - GAP_BETWEEN_CHIP_AND_POPOVER_PX > VIEWPORT_MARGIN_PX;
    setPosition({
      left,
      top: fitsAbove
        ? chipRect.top - popoverHeight - GAP_BETWEEN_CHIP_AND_POPOVER_PX
        : chipRect.bottom + GAP_BETWEEN_CHIP_AND_POPOVER_PX,
      arrowLeft: Math.min(Math.max(chipCentre - left - ARROW_SIZE_PX / 2, 16), popoverWidth - 16 - ARROW_SIZE_PX),
      placedAbove: fitsAbove,
    });
  }, []);

  useLayoutEffect(() => {
    if (isOpen) {
      placePopoverNextToChip();
    } else {
      openedByHoverRef.current = false;
      setPosition(null);
    }
  }, [isOpen, placePopoverNextToChip]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const closeOnOutsidePress = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!chipRef.current?.contains(target) && !popoverRef.current?.contains(target)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setIsOpen(false);
      chipRef.current?.focus();
    };
    window.addEventListener('pointerdown', closeOnOutsidePress);
    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('scroll', placePopoverNextToChip, true);
    window.addEventListener('resize', placePopoverNextToChip);
    return () => {
      window.removeEventListener('pointerdown', closeOnOutsidePress);
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('scroll', placePopoverNextToChip, true);
      window.removeEventListener('resize', placePopoverNextToChip);
    };
  }, [isOpen, placePopoverNextToChip]);

  useEffect(() => cancelScheduledClose, []);

  if (sources.length === 0) return null;
  const extraSourceCount = sources.length - 1;

  return (
    <>
      <button
        ref={chipRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={isOpen ? popoverId : undefined}
        aria-label={`${t('citation.popoverTitle')}: ${sources.map((source) => source.label).join(', ')}`}
        onClick={() => {
          cancelScheduledClose();
          const keepOpen = openedByHoverRef.current;
          openedByHoverRef.current = false;
          setIsOpen((wasOpen) => keepOpen || !wasOpen);
        }}
        onPointerEnter={openOnHover}
        onPointerLeave={closeOnHoverEnd}
        className={`ml-1.5 inline-flex items-center gap-1 align-[0.1em] rounded-full px-2 py-[1px] text-[12px] font-medium leading-[18px] whitespace-nowrap transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 ${
          isOpen ? 'bg-appleGray-900 text-white' : 'bg-appleGray-100 text-appleGray-600 hover:bg-appleGray-200'
        }`}
      >
        {sources[0].label}
        {extraSourceCount > 0 && <span className="opacity-70">+{extraSourceCount}</span>}
      </button>

      {isOpen && createPortal(
        <div
          ref={popoverRef}
          id={popoverId}
          role="dialog"
          aria-label={t('citation.popoverTitle')}
          onPointerEnter={openOnHover}
          onPointerLeave={closeOnHoverEnd}
          style={{
            position: 'fixed',
            left: position?.left ?? 0,
            top: position?.top ?? 0,
            width: `min(${POPOVER_WIDTH_PX}px, calc(100vw - ${2 * VIEWPORT_MARGIN_PX}px))`,
            visibility: position ? 'visible' : 'hidden',
          }}
          className="z-50 rounded-2xl bg-white/95 backdrop-blur-md shadow-lg ring-1 ring-black/5 p-2 text-left motion-safe:animate-source-popover"
        >
          <p className="px-3 pt-2 pb-1 text-[13px] font-semibold text-appleGray-500">
            {t('citation.popoverTitle')}
          </p>
          <ul>
            {sources.map((source) => (
              <li key={source.href}>
                <a
                  href={source.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 rounded-xl px-3 py-2.5 hover:bg-appleGray-50 focus:outline-none focus-visible:bg-appleGray-50"
                >
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-semibold text-appleGray-900 leading-snug">{source.label}</span>
                    {source.title && (
                      <span className="block mt-0.5 text-[14px] text-appleGray-600 leading-snug">{source.title}</span>
                    )}
                    <span className="block mt-1 text-[13px] text-accent-500 truncate">{hostnameOf(source.href)}</span>
                  </span>
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="flex-none mt-1 w-3.5 h-3.5 text-appleGray-400 group-hover:text-accent-500" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 11 11 5M6 5h5v5" />
                  </svg>
                </a>
              </li>
            ))}
          </ul>
          {position && (
            <span
              aria-hidden="true"
              className={`absolute w-3 h-3 rotate-45 bg-white ${position.placedAbove ? '-bottom-1.5 shadow-[2px_2px_2px_rgba(0,0,0,0.04)]' : '-top-1.5'}`}
              style={{ left: position.arrowLeft }}
            />
          )}
        </div>,
        document.body,
      )}
    </>
  );
};

export default SourceChip;
