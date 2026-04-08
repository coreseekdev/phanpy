import { useCallback, useRef, useState } from 'preact/hooks';

import states, { statusKey } from '../utils/states';
import store from '../utils/store';
import { api } from '../utils/api';

interface CacheData {
  items: any[];
  minID: string | null;
  maxID: string | null;
  showNewer: boolean;
  showOlder: boolean;
  updatedAt: number;
  scrollAnchor?: {
    itemId: string[];
    offset: number;
  };
}

interface UseTimelineCacheOptions {
  id: string;
  instance?: string;
  cacheAge?: number;
}

interface UseTimelineCacheResult {
  cachedData: CacheData | null;
  hasCachedData: boolean;
  cacheAge: number;
  items: any[];
  setItems: (items: any[] | ((prev: any[]) => any[])) => void;
  minID: React.MutableRefObject<string | null>;
  maxID: React.MutableRefObject<string | null>;
  scrollAnchorRef: React.MutableRefObject<{
    itemId: string[];
    offset: number;
    direction?: string;
  } | null>;
  saveCache: (params: {
    items: any[];
    showNewer: boolean;
    showOlder: boolean;
  }) => void;
  restoreCache: () => void;
}

const DEFAULT_CACHE_AGE = 1000 * 60 * 15; // 15 minutes

export function useTimelineCache({
  id,
  instance,
  cacheAge = DEFAULT_CACHE_AGE,
}: UseTimelineCacheOptions): UseTimelineCacheResult {
  const cacheKey = `timeline2-${id}`;
  const cachedData = useRef<CacheData | null>(null);

  // Initialize cache on first render
  if (cachedData.current === null) {
    cachedData.current = store.account.get(cacheKey) || null;
  }

  const hasCachedData = !!cachedData.current?.items?.length;
  const cachedUpdatedAt = cachedData.current?.updatedAt;
  const cacheAgeValue = cachedUpdatedAt ? Date.now() - cachedUpdatedAt : 0;

  const [items, setItems] = useState(() => {
    const cached = cachedData.current;
    console.log('🔍 Restore', {
      cached,
      itemsCount: cached?.items?.length,
    });
    const items = cached?.items;
    if (!items?.length) return [];
    // Populate statuses
    items.forEach((item) => {
      if (item.items) {
        item.items.forEach((subItem) => {
          states.saveStatus(subItem, instance, { sync: true });
        });
      } else {
        states.saveStatus(item, instance, { sync: true });
      }
    });
    return items;
  });

  const minID = useRef(cachedData.current?.minID || null);
  const maxID = useRef(cachedData.current?.maxID || null);
  const scrollAnchorRef = useRef(cachedData.current?.scrollAnchor || null);

  const saveCache = useCallback(
    ({ items, showNewer, showOlder }) => {
      if (items.length > 0) {
        console.log('🔍 Cache items', { items });
        const existing = store.account.get(cacheKey) || {};
        store.account.set(cacheKey, {
          ...existing,
          items,
          minID: minID.current,
          maxID: maxID.current,
          showNewer,
          showOlder,
          updatedAt: Date.now(),
        });
      } else {
        store.account.del(cacheKey);
      }
    },
    [cacheKey],
  );

  const restoreCache = useCallback(() => {
    const cached = cachedData.current;
    if (!cached?.items?.length) return [];

    const restoredItems = cached.items;
    restoredItems.forEach((item) => {
      if (item.items) {
        item.items.forEach((subItem) => {
          states.saveStatus(subItem, instance, { sync: true });
        });
      } else {
        states.saveStatus(item, instance, { sync: true });
      }
    });
    return restoredItems;
  }, [instance]);

  return {
    cachedData: cachedData.current,
    hasCachedData,
    cacheAge: cacheAgeValue,
    items,
    setItems,
    minID,
    maxID,
    scrollAnchorRef,
    saveCache,
    restoreCache,
  };
}
