import Fuse from 'fuse.js';
import type { CustomEmoji } from 'masto';

import pmem from './pmem';

async function _getCustomEmojis(instance: string, masto: unknown): Promise<[CustomEmoji[], Fuse<CustomEmoji>]> {
  const { v1 } = masto as { v1: { customEmojis: { list: () => Promise<CustomEmoji[]> } } };
  const emojis = await v1.customEmojis.list();
  const visibleEmojis = emojis.filter((e) => e.visibleInPicker);
  const searcher = new Fuse(visibleEmojis, {
    keys: ['shortcode'],
    findAllMatches: true,
  });
  return [visibleEmojis, searcher];
}

const getCustomEmojis = pmem(_getCustomEmojis, {
  // Limit by time to reduce memory usage
  // Cached by instance
  isKeyItemEqual: (cacheKeyArg, keyArg) =>
    cacheKeyArg.instance === keyArg.instance,
  expires: 30 * 60 * 1000, // 30 minutes
});

export { getCustomEmojis, _getCustomEmojis };
export default getCustomEmojis;
