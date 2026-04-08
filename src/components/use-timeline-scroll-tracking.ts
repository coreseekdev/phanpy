import { useCallback, useRef } from 'preact/hooks';
import { useThrottledCallback } from 'use-debounce';

import { getScrollAnchor } from '../utils/timeline-utils';
import store from '../utils/store';
import useScrollFn from '../utils/useScrollFn';

interface UseTimelineScrollTrackingOptions {
  id: string;
  scrollableRef: React.MutableRefObject<HTMLElement | null>;
  items: any[];
  headerRef: React.MutableRefObject<HTMLElement | null>;
  distanceFromEnd?: number;
  scrollThresholdStart?: number;
  onScrollDirectionChange?: (params: {
    scrollDirection: string;
    nearReachStart: boolean;
  }) => void;
}

const DEFAULT_DISTANCE_FROM_END = 2;
const DEFAULT_SCROLL_THRESHOLD_START = 44;
const SCROLL_CACHE_THROTTLE = 500;

export function useTimelineScrollTracking({
  id,
  scrollableRef,
  items,
  headerRef,
  distanceFromEnd = DEFAULT_DISTANCE_FROM_END,
  scrollThresholdStart = DEFAULT_SCROLL_THRESHOLD_START,
  onScrollDirectionChange,
}: UseTimelineScrollTrackingOptions) {
  // Throttled scroll handler to cache scroll position
  const cacheScrollAnchor = useThrottledCallback(() => {
    if (!scrollableRef.current || items.length === 0) return;

    const scrollAnchor = getScrollAnchor(scrollableRef.current);
    if (scrollAnchor) {
      const cacheKey = `timeline2-${id}`;
      const cached = store.account.get(cacheKey) || {};
      store.account.set(cacheKey, {
        ...cached,
        scrollAnchor,
      });
    }
  }, SCROLL_CACHE_THROTTLE);

  const scrollFnCallback = useCallback(
    ({ scrollDirection, nearReachStart }) => {
      if (headerRef.current) {
        console.log('🔍 scrollFnCallback', {
          scrollDirection,
          nearReachStart,
        });
        headerRef.current.hidden = scrollDirection === 'end' && !nearReachStart;
      }
      // Cache scroll position on scroll
      cacheScrollAnchor();
      if (onScrollDirectionChange) {
        onScrollDirectionChange({ scrollDirection, nearReachStart });
      }
    },
    [cacheScrollAnchor, onScrollDirectionChange],
  );

  const { resetScrollDirection } = useScrollFn(
    {
      scrollableRef,
      distanceFromEnd,
      scrollThresholdStart,
    },
    scrollFnCallback,
  );

  return { resetScrollDirection, cacheScrollAnchor };
}
