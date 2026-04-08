import { useCallback, useMemo } from 'preact/hooks';

import store from '../utils/store';

import type { CustomEmojiData } from './custom-emoji-button';

const RECENT_EMOJIS_LIMIT = 10;

interface UseRecentlyUsedEmojisOptions {
  allEmojis: CustomEmojiData[];
  customEmojisListRef: React.MutableRefObject<CustomEmojiData[]>;
}

interface UseRecentlyUsedEmojisReturn {
  recentlyUsedCustomEmojis: CustomEmojiData[];
  handleEmojiSelect: (emoji: string, onSelect: (emoji: string) => void) => void;
}

function useRecentlyUsedEmojis({
  allEmojis,
  customEmojisListRef,
}: UseRecentlyUsedEmojisOptions): UseRecentlyUsedEmojisReturn {
  const recentlyUsedCustomEmojis = useMemo(
    () => store.account.get('recentlyUsedCustomEmojis') || [],
    [],
  );

  const handleEmojiSelect = useCallback(
    (emoji: string, onSelect: (emoji: string) => void) => {
      onSelect?.(emoji);

      // Update recently used emojis
      queueMicrotask(() => {
        let recentlyUsedCustomEmojis: CustomEmojiData[] =
          store.account.get('recentlyUsedCustomEmojis') || [];
        const emojiData = emoji as unknown as CustomEmojiData;
        const recentlyUsedEmojiIndex = recentlyUsedCustomEmojis.findIndex(
          (e) => e.shortcode === emojiData.shortcode,
        );

        if (recentlyUsedEmojiIndex !== -1) {
          // Move emoji to index 0
          recentlyUsedCustomEmojis.splice(recentlyUsedEmojiIndex, 1);
          recentlyUsedCustomEmojis.unshift(emojiData);
        } else {
          recentlyUsedCustomEmojis.unshift(emojiData);
          // Remove unavailable ones
          recentlyUsedCustomEmojis = recentlyUsedCustomEmojis.filter((e) =>
            customEmojisListRef.current?.find?.(
              (emoji) => emoji.shortcode === e.shortcode,
            ),
          );
          // Limit to 10
          recentlyUsedCustomEmojis = recentlyUsedCustomEmojis.slice(0, RECENT_EMOJIS_LIMIT);
        }

        // Store back
        store.account.set('recentlyUsedCustomEmojis', recentlyUsedCustomEmojis);
      });
    },
    [customEmojisListRef],
  );

  return { recentlyUsedCustomEmojis, handleEmojiSelect };
}

export default useRecentlyUsedEmojis;
export type { UseRecentlyUsedEmojisOptions, UseRecentlyUsedEmojisReturn };
