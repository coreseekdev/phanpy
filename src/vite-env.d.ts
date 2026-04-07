/// <reference types="vite/client" />

declare const __BUILD_TIME__: string;
declare const __COMMIT_HASH__: string;
declare const __COMMIT_TIME__: string;
declare const __FAKE_COMMIT_HASH__: boolean;
declare const __BENCHMARK__: {
  start: (label: string) => void;
  end: (label: string) => void;
};
