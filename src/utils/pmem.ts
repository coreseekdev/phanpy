import mem from './mem';

import type { Options } from 'micro-memoize';

export default function pmem<Fn extends (...args: any[]) => any>(
  fn: Fn,
  opts: Options<Fn> = {},
) {
  return mem(fn, { async: true, ...opts });
}
