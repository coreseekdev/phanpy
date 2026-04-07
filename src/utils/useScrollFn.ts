import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { useThrottledCallback } from 'use-debounce';

import type { RefObject } from 'preact';

interface UseScrollFnOptions {
  scrollableRef: RefObject<HTMLElement | null>;
  distanceFromStart?: number;
  distanceFromEnd?: number;
  scrollThresholdStart?: number;
  scrollThresholdEnd?: number;
  direction?: 'vertical' | 'horizontal';
  distanceFromStartPx?: number;
  distanceFromEndPx?: number;
  init?: unknown;
}

interface ScrollCallbackResult {
  scrollDirection: 'start' | 'end' | null;
  reachStart: boolean;
  reachEnd: boolean;
  nearReachStart: boolean;
  nearReachEnd: boolean;
}

interface UseScrollFnResult {
  resetScrollDirection: () => void;
}

export default function useScrollFn(
  {
    scrollableRef,
    distanceFromStart = 1, // ratio of clientHeight/clientWidth
    distanceFromEnd = 1, // ratio of clientHeight/clientWidth
    scrollThresholdStart = 10,
    scrollThresholdEnd = 10,
    direction = 'vertical',
    distanceFromStartPx: _distanceFromStartPx,
    distanceFromEndPx: _distanceFromEndPx,
    init,
  }: UseScrollFnOptions = {} as UseScrollFnOptions,
  callback?: (result: ScrollCallbackResult) => void,
): UseScrollFnResult | void {
  if (!callback) return;
  const isVertical = direction === 'vertical';
  const previousScrollStart = useRef<number | null>(null);
  const scrollDirection = useRef<'start' | 'end' | null>(null);

  const onScroll = useThrottledCallback(
    () => {
      let reachStart = false;
      let reachEnd = false;
      let nearReachStart = false;
      let nearReachEnd = false;

      const scrollableElement = scrollableRef.current!;
      const {
        scrollTop,
        scrollLeft,
        scrollHeight,
        scrollWidth,
        clientHeight,
        clientWidth,
      } = scrollableElement;
      const scrollStart = isVertical ? scrollTop : scrollLeft;
      const scrollDimension = isVertical ? scrollHeight : scrollWidth;
      const clientDimension = isVertical ? clientHeight : clientWidth;
      const scrollDelta = scrollStart - previousScrollStart.current!;
      const isScrollingForward = scrollDelta > 0;
      const threshold = isScrollingForward
        ? scrollThresholdEnd
        : scrollThresholdStart;
      const distFromStartPx =
        _distanceFromStartPx ||
        Math.min(
          clientDimension * distanceFromStart,
          scrollDimension,
          scrollStart,
        );
      const distFromEndPx =
        _distanceFromEndPx ||
        Math.min(
          clientDimension * distanceFromEnd,
          scrollDimension,
          scrollDimension - scrollStart - clientDimension,
        );

      if (Math.abs(scrollDelta) >= threshold) {
        scrollDirection.current = isScrollingForward ? 'end' : 'start';
        previousScrollStart.current = scrollStart;
      }

      reachStart = scrollStart <= 0;
      reachEnd = scrollStart + clientDimension >= scrollDimension;
      nearReachStart = scrollStart <= distFromStartPx;
      nearReachEnd =
        scrollStart + clientDimension >= scrollDimension - distFromEndPx;

      callback({
        scrollDirection: scrollDirection.current,
        reachStart,
        reachEnd,
        nearReachStart,
        nearReachEnd,
      });
    },
    500,
    {
      leading: false,
    },
  );

  useLayoutEffect(() => {
    const scrollableElement = scrollableRef.current;
    if (scrollableElement) {
      previousScrollStart.current =
        scrollableElement[isVertical ? 'scrollTop' : 'scrollLeft'];
      scrollableElement.addEventListener('scroll', onScroll, { passive: true });
    }
    return () => {
      if (scrollableElement) {
        scrollableElement.removeEventListener('scroll', onScroll);
      }
    };
  }, []);

  useEffect(() => {
    if (init && scrollableRef.current) {
      queueMicrotask(() => {
        scrollableRef.current!.dispatchEvent(new Event('scroll'));
      });
    }
  }, [init]);

  return {
    resetScrollDirection: () => {
      scrollDirection.current = null;
    },
  };
}
