import { useMemo } from 'preact/hooks';

import type { CustomEmojiData } from './custom-emoji-button';

interface UseEmojiCategoriesOptions {
  customEmojis: CustomEmojiData[];
  recentlyUsedCustomEmojis: CustomEmojiData[];
  customEmojisListRef: React.MutableRefObject<CustomEmojiData[]>;
}

interface UseEmojiCategoriesReturn {
  customEmojisCatList: Record<string, CustomEmojiData[]>;
}

function useEmojiCategories({
  customEmojis,
  recentlyUsedCustomEmojis,
  customEmojisListRef,
}: UseEmojiCategoriesOptions): UseEmojiCategoriesReturn {
  const customEmojisCatList = useMemo(() => {
    // Group emojis by category
    const emojisCat: Record<string, CustomEmojiData[]> = {
      '--recent--': recentlyUsedCustomEmojis.filter((emoji: CustomEmojiData) =>
        customEmojis.find((e) => e.shortcode === emoji.shortcode),
      ),
    };
    const othersCat: CustomEmojiData[] = [];
    customEmojis.forEach((emoji) => {
      customEmojisListRef.current?.push?.(emoji as never);
      if (!emoji.category) {
        othersCat.push(emoji);
        return;
      }
      if (!emojisCat[emoji.category]) {
        emojisCat[emoji.category] = [];
      }
      emojisCat[emoji.category].push(emoji);
    });
    if (othersCat.length) {
      emojisCat['--others--'] = othersCat;
    }
    return emojisCat;
  }, [customEmojis, recentlyUsedCustomEmojis, customEmojisListRef]);

  return { customEmojisCatList };
}

export default useEmojiCategories;
export type { UseEmojiCategoriesOptions, UseEmojiCategoriesReturn };
