import { useCallback, useRef } from 'preact/hooks';
import { useDebouncedCallback } from 'use-debounce';

import {
  dedupeBoosts,
  filterHiddenStatuses,
  groupContext,
} from '../utils/timeline-utils';

interface UseTimelineItemsOptions {
  id: string;
  instance?: string;
  fetchItems: (params?: any) => Promise<any>;
  shouldDedupeBoosts?: boolean;
  filterContext?: any;
  timelineLimit?: number;
  onLoadingStart?: () => void;
  onLoadingEnd?: () => void;
  onError?: () => void;
}

const TIMELINE_LIMIT = 50;

export function useTimelineItems({
  id,
  instance,
  fetchItems,
  shouldDedupeBoosts,
  filterContext,
  timelineLimit = TIMELINE_LIMIT,
  onLoadingStart,
  onLoadingEnd,
  onError,
}: UseTimelineItemsOptions) {
  const loadStateRef = useRef<'start' | 'next' | 'prev' | null>(null);

  const loadItems = useDebouncedCallback(
    (params = {}, callbacks?: {
      setItems: (items: any[] | ((prev: any[]) => any[])) => void;
      minID: React.MutableRefObject<string | null>;
      maxID: React.MutableRefObject<string | null>;
      setShowNewer: (show: boolean) => void;
      setShowOlder: (show: boolean) => void;
    }) => {
      console.log('🔍 loadItems', { params });
      const { max_id, min_id } = params;
      const loadState =
        !max_id && !min_id ? 'start' : max_id ? 'next' : min_id ? 'prev' : null;
      loadStateRef.current = loadState;

      if (onLoadingStart) onLoadingStart();

      (async () => {
        try {
          if (!callbacks) return;

          let result = await fetchItems(params);

          const { value, originalValue, done } = result;
          const hasOlder = !done;
          const minIDValue = originalValue[0]?.id;
          const maxIDValue = originalValue[originalValue.length - 1]?.id;
          console.log('🔍 loadItems result', result);

          if (value?.length) {
            let processedValue = value;
            if (shouldDedupeBoosts) {
              processedValue = dedupeBoosts(processedValue, instance);
            }
            processedValue = filterHiddenStatuses(processedValue, filterContext);
            processedValue = groupContext(processedValue, instance);

            if (loadState === 'start') {
              callbacks.minID.current = minIDValue;
              callbacks.maxID.current = maxIDValue;
              callbacks.setItems(processedValue);
              callbacks.setShowOlder(hasOlder);
              callbacks.setShowNewer(false);
            } else if (loadState === 'next') {
              callbacks.maxID.current = maxIDValue;
              callbacks.setItems((prevItems) => {
                const newItems = [...prevItems, ...processedValue].slice(
                  -timelineLimit,
                );
                callbacks.minID.current = [newItems[0].id].flat()[0];
                return newItems;
              });
              callbacks.setShowOlder(hasOlder);
              callbacks.setShowNewer(true);
            } else if (loadState === 'prev') {
              callbacks.minID.current = minIDValue;
              callbacks.setItems((prevItems) => {
                const newItems = [...processedValue, ...prevItems].slice(
                  0,
                  timelineLimit,
                );
                callbacks.maxID.current = [newItems.at(-1).id].flat().at(-1);
                return newItems;
              });
              callbacks.setShowOlder(true);
              callbacks.setShowNewer(processedValue.length > 0);
            }
          } else {
            // No items
            if (max_id) {
              callbacks.setShowOlder(false);
            }
            if (min_id) {
              callbacks.setShowNewer(false);
            }
          }

          if (onLoadingEnd) onLoadingEnd();
        } catch (e) {
          console.error(e);
          if (onError) onError();
        } finally {
          loadItems.cancel();
        }
      })();
    },
    300,
    { leading: true },
  );

  return { loadItems, loadStateRef };
}
