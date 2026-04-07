/// <reference types="vite/client" />

declare const __BUILD_TIME__: string;
declare const __COMMIT_HASH__: string;
declare const __COMMIT_TIME__: string;
declare const __FAKE_COMMIT_HASH__: boolean;
declare const __BENCHMARK__: {
  start: (label: string) => void;
  end: (label: string) => void;
};

interface Window {
  _memoize?: unknown;
  _showToast?: (props: string | Record<string, unknown>) => unknown;
  _localeMatch?: (...args: unknown[]) => string | false;
  __IGNORE_GET_ACCOUNT_ERROR__?: boolean;
  __ACCOUNT_APIS__?: Record<string, Record<string, unknown>>;
  __API__?: {
    currentAccountApi: unknown;
    apis: Record<string, unknown>;
    accountApis: Record<string, Record<string, unknown>>;
  };
  __generateCodeChallenge?: (v: string) => Promise<string>;
  __COMPOSE__?: Record<string, unknown>;
}
