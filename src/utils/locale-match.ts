import { match } from '@formatjs/intl-localematcher';

import mem from './mem';
import store from './store';

const CACHE_STORE = 'localeMatchCache';

export function _localeMatch(...args: unknown[]): string | false {
  try {
    return match(
      args[0] as string[],
      args[1] as string[],
      args[2] as string,
    );
  } catch (e) {
    const defaultLocale = args[2] as string;
    return defaultLocale || false;
  }
}

if (typeof window !== 'undefined') {
  window._localeMatch = _localeMatch; // For debugging
}

function cacheMem(fn: (...args: unknown[]) => string | false): (...args: unknown[]) => string | false {
  return function (...args: unknown[]): string | false {
    const cacheKey = args
      .map((arg) => (Array.isArray(arg) ? arg.join(',') : String(arg)))
      .join('|');

    let cache: Record<string, string | false>;
    try {
      cache = store.session.getJSON<Record<string, string | false>>(CACHE_STORE) || {};
    } catch (e) {
      // If fails, just call the function
      return fn(...args);
    }

    if (cache[cacheKey]) return cache[cacheKey];

    const result = fn(...args);

    try {
      cache[cacheKey] = result;
      store.session.setJSON(CACHE_STORE, cache);
    } catch (e) {
      // Ignore errors
    }

    return result;
  };
}

const localeMatch = mem(cacheMem(_localeMatch));

export default localeMatch;
