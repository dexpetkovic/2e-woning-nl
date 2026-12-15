import * as amplitude from '@amplitude/analytics-browser';
import { onTcfConsentChange, TcfConsentData } from '@/utils/googleConsent';

const AMPLITUDE_API_KEY = process.env.NEXT_PUBLIC_AMPLITUDE_API_KEY || '';

// TCF purpose 1 is "store or access information on a device"; purpose 8 is "measure content performance".
const ANALYTICS_TCF_PURPOSE_IDS = [1, 8];

let amplitudeInitialized = false;

const tcfConsentAllowsAnalytics = (tcData: TcfConsentData) =>
  tcData.gdprApplies === false ||
  ANALYTICS_TCF_PURPOSE_IDS.every((purposeId) => tcData.purpose?.consents?.[purposeId] === true);

const applyAnalyticsConsent = (analyticsAllowed: boolean) => {
  if (amplitudeInitialized) {
    amplitude.setOptOut(!analyticsAllowed);
    return;
  }
  if (!analyticsAllowed) return;
  amplitude.init(AMPLITUDE_API_KEY, undefined, {
    defaultTracking: {
      sessions: true,
      pageViews: true,
      formInteractions: true,
      fileDownloads: true,
    },
  });
  amplitudeInitialized = true;
};

// Amplitude stays uninitialised, and sets no cookies, until the consent tool reports consent.
export const initAnalytics = () => {
  if (!AMPLITUDE_API_KEY) return;
  onTcfConsentChange((tcData) => applyAnalyticsConsent(tcfConsentAllowsAnalytics(tcData)));
};

export enum AnalyticsEvent {
  CALCULATE_TAX = 'calculate_tax',
  RESET_CALCULATOR = 'reset_calculator',
  TOGGLE_FISCAL_PARTNER = 'toggle_fiscal_partner',
  UPDATE_ASSET = 'update_asset',
  CHANGE_LANGUAGE = 'change_language',
  VIEW_PRIVACY = 'view_privacy',
  VIEW_COOKIES = 'view_cookies',
  VIEW_CONTACT = 'view_contact',
  ACCEPT_COOKIES = 'accept_cookies',
  DECLINE_COOKIES = 'decline_cookies',
}

export interface EventProperties {
  language?: string;
  previousLanguage?: string;
  assetType?: string;
  assetValue?: number;
  hasFiscalPartner?: boolean;
  totalAssets?: number;
  totalDebts?: number;
  taxAmount?: number;
  path?: string;
}

export const trackEvent = (
  eventName: AnalyticsEvent,
  eventProperties?: EventProperties
) => {
  if (AMPLITUDE_API_KEY) {
    amplitude.track(eventName, eventProperties);
  }
};

export const setUserProperties = (properties: Record<string, unknown>) => {
  if (AMPLITUDE_API_KEY) {
    const identify = new amplitude.Identify();
    Object.entries(properties).forEach(([key, value]) => {
      identify.set(key, value as string | number | boolean);
    });
    amplitude.identify(identify);
  }
};

export const resetUser = () => {
  if (AMPLITUDE_API_KEY) {
    amplitude.reset();
  }
};
