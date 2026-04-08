import { useEffect, useState, useRef } from 'preact/hooks';

import getCustomEmojis from '../utils/custom-emojis';

import type { CustomEmojiData } from './custom-emoji-button';

type UIState = 'default' | 'loading' | 'error';

interface UseCustomEmojisLoaderOptions {
  instance: string;
  masto: unknown;
}

interface UseCustomEmojisLoaderReturn {
  uiState: UIState;
  customEmojis: CustomEmojiData[];
  searcherRef: React.MutableRefObject<unknown>;
}

function useCustomEmojisLoader({
  instance,
  masto,
}: UseCustomEmojisLoaderOptions): UseCustomEmojisLoaderReturn {
  const [uiState, setUIState] = useState<UIState>('default');
  const [customEmojis, setCustomEmojis] = useState<CustomEmojiData[]>([]);
  const searcherRef = useRef<unknown>(null);

  useEffect(() => {
    setUIState('loading');
    (async () => {
      try {
        const [emojis, searcher] = await getCustomEmojis(instance, masto as never);
        console.log('emojis', emojis);
        searcherRef.current = searcher;
        setCustomEmojis(emojis);
        setUIState('default');
      } catch (e) {
        setUIState('error');
        console.error(e);
      }
    })();
  }, [instance, masto]);

  return { uiState, customEmojis, searcherRef };
}

export default useCustomEmojisLoader;
export type { UseCustomEmojisLoaderOptions, UseCustomEmojisLoaderReturn, UIState };
