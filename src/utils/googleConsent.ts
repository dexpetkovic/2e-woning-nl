// Client for Google's Privacy & messaging consent tool, which the AdSense script loads.
// API reference: https://developers.google.com/funding-choices/fc-api-docs

export interface TcfConsentData {
  gdprApplies?: boolean;
  purpose?: { consents?: Record<number, boolean> };
}

type GoogleConsentCallbackKey = 'CONSENT_API_READY' | 'CONSENT_DATA_READY';

declare global {
  interface Window {
    googlefc?: {
      callbackQueue?: Array<Partial<Record<GoogleConsentCallbackKey, () => void>>>;
      showRevocationMessage?: () => void;
    };
    __tcfapi?: (
      command: 'addEventListener',
      version: number,
      callback: (tcData: TcfConsentData, success: boolean) => void
    ) => void;
  }
}

const queueGoogleConsentCallback = (key: GoogleConsentCallbackKey, callback: () => void) => {
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push({ [key]: callback });
};

export const onGoogleConsentDialogAvailable = (callback: () => void) => {
  queueGoogleConsentCallback('CONSENT_API_READY', callback);
};

// The listener runs again whenever the visitor changes their choices.
export const onTcfConsentChange = (listener: (tcData: TcfConsentData) => void) => {
  queueGoogleConsentCallback('CONSENT_DATA_READY', () => {
    window.__tcfapi?.('addEventListener', 2.2, (tcData, success) => {
      if (success) listener(tcData);
    });
  });
};

export const showGoogleConsentDialog = () => {
  window.googlefc?.showRevocationMessage?.();
};
