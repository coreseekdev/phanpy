import { useEffect, useRef, useState } from 'preact/hooks';

const POLL_OPTIONS_BATCH_SIZE = 40;

interface UsePollOptionsOptions {
  options: any[];
  resultsView: boolean;
}

interface UsePollOptionsReturn {
  visibleOptionsCount: number;
  loadMoreRef: React.RefObject<HTMLDivElement>;
}

/**
 * Hook to manage poll options display with infinite scroll loading.
 * Handles batching of options and intersection observer for "load more" functionality.
 *
 * @param options - The poll options array
 * @param resultsView - Whether the results view is active
 * @returns Object containing visibleOptionsCount and loadMoreRef
 */
export function usePollOptions({
  options,
  resultsView,
}: UsePollOptionsOptions): UsePollOptionsReturn {
  const [visibleOptionsCount, setVisibleOptionsCount] = useState(
    POLL_OPTIONS_BATCH_SIZE,
  );
  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Set up intersection observer for infinite scroll
  useEffect(() => {
    if (!loadMoreRef.current) return;
    if (visibleOptionsCount >= options.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleOptionsCount((prev) =>
            Math.min(prev + POLL_OPTIONS_BATCH_SIZE, options.length),
          );
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [visibleOptionsCount, options.length]);

  // Reset visible options when switching between voting/results view
  useEffect(() => {
    setVisibleOptionsCount(POLL_OPTIONS_BATCH_SIZE);
  }, [resultsView, options.length]);

  return {
    visibleOptionsCount,
    loadMoreRef,
  };
}
