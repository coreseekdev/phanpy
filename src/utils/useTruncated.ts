import { useRef } from 'preact/hooks';

import type { RefObject } from 'preact';

import useThrottledResizeObserver from './useThrottledResizeObserver';

interface UseTruncatedOptions {
  className?: string;
  onTruncated?: (truncated: boolean) => void;
}

export default function useTruncated({
  className = 'truncated',
  onTruncated,
}: UseTruncatedOptions = {}): RefObject<HTMLElement | null> {
  const ref = useRef<HTMLElement>(null);
  const prevTruncatedRef = useRef<boolean | undefined>(undefined);
  const onResize = ({ height }: { height?: number }) => {
    if (ref.current) {
      const { scrollHeight } = ref.current;
      let truncated = scrollHeight > (height ?? 0);
      if (truncated) {
        const { height: _height, maxHeight } = getComputedStyle(ref.current);
        const computedHeight = parseInt(maxHeight || _height, 10);
        truncated = scrollHeight > computedHeight;
      }
      ref.current.classList.toggle(className, truncated);
      if (
        prevTruncatedRef.current !== truncated &&
        typeof onTruncated === 'function'
      ) {
        prevTruncatedRef.current = truncated;
        onTruncated(truncated);
      }
    }
  };
  useThrottledResizeObserver({
    ref,
    box: 'border-box',
    onResize,
  });
  return ref;
}
