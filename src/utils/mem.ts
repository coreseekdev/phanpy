import { memoize, type Options } from 'micro-memoize';

// Only assign to window if in browser environment
if (typeof window !== 'undefined') {
  window._memoize = memoize;
}

export default function mem<Fn extends (...args: any[]) => any>(
  fn: Fn,
  opts: Options<Fn> = {},
) {
  return memoize(fn, {
    ...opts,
    maxSize: 30,
    isKeyItemEqual: 'deep',
  });
}
