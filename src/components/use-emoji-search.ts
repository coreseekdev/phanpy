import { useCallback, useEffect, useRef, useState } from 'preact/hooks';

import type { CustomEmojiData } from './custom-emoji-button';

const CUSTOM_EMOJIS_COUNT = 100;

interface UseEmojiSearchOptions {
  customEmojis: CustomEmojiData[];
  defaultSearchTerm?: string;
  searcherRef: React.MutableRefObject<unknown>;
  scrollableRef: React.RefObject<HTMLElement>;
}

interface UseEmojiSearchReturn {
  matches: CustomEmojiData[] | null;
  onFind: (e: { target: { value: string } }) => void;
}

function useEmojiSearch({
  customEmojis,
  defaultSearchTerm,
  searcherRef,
  scrollableRef,
}: UseEmojiSearchOptions): UseEmojiSearchReturn {
  const [matches, setMatches] = useState<CustomEmojiData[] | null>(null);

  const onFind = useCallback(
    (e: { target: { value: string } }) => {
      const { value } = e.target;
      if (value) {
        const results = (searcherRef.current as { search: (v: string, opts: Record<string, unknown>) => Array<{ item: CustomEmojiData }> })?.search(value, {
          limit: CUSTOM_EMOJIS_COUNT,
        });
        setMatches(results.map((r) => r.item));
        scrollableRef.current?.scrollTo?.(0, 0);
      } else {
        setMatches(null);
      }
    },
    [customEmojis, scrollableRef, searcherRef],
  );

  useEffect(() => {
    if (defaultSearchTerm && customEmojis?.length) {
      onFind({ target: { value: defaultSearchTerm } });
    }
  }, [defaultSearchTerm, onFind, customEmojis]);

  return { matches, onFind };
}

export default useEmojiSearch;
export type { UseEmojiSearchOptions, UseEmojiSearchReturn };
