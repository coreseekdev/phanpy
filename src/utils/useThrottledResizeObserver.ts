import { useThrottledCallback } from 'use-debounce';
import useResizeObserver from 'use-resize-observer';

interface UseThrottledResizeObserverOptions {
  ref?: React.RefObject<HTMLElement | null>;
  box?: 'border-box' | 'content-box' | 'device-pixel-content-box';
  onResize?: (params: { width?: number; height?: number }) => void;
  [key: string]: unknown;
}

export default function useThrottledResizeObserver(
  opts: UseThrottledResizeObserverOptions = {} as UseThrottledResizeObserverOptions,
): ReturnType<typeof useResizeObserver> {
  const onResize = useThrottledCallback(opts.onResize!, 300);
  return useResizeObserver({
    ...opts,
    onResize,
  });
}
