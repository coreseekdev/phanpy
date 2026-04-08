import { useCallback, useEffect } from 'preact/hooks';

import { api } from '../utils/api';
import { statusKey } from '../utils/states';
import states from '../utils/states';

interface UseTimelineHydrationOptions {
  instance?: string;
  cacheAge: number;
  cachedData: {
    items?: any[];
    updatedAt?: number;
  } | null;
  cacheAgeThreshold?: number;
}

const BATCH_SIZE = 20;
const DEFAULT_CACHE_AGE_THRESHOLD = 1000 * 60 * 15; // 15 minutes

export function useTimelineHydration({
  instance,
  cacheAge,
  cachedData,
  cacheAgeThreshold = DEFAULT_CACHE_AGE_THRESHOLD,
}: UseTimelineHydrationOptions) {
  const { masto } = api({ instance });

  const hydrateCache = useCallback(() => {
    const cached = cachedData;
    if (!cached?.items?.length) return;
    const age = cached.updatedAt ? Date.now() - cached.updatedAt : Infinity;
    if (age <= cacheAgeThreshold) return;

    const statusIds: string[] = [];
    cached.items.forEach((item) => {
      if (item.items) {
        item.items.forEach((subItem) => {
          statusIds.push(subItem.id);
        });
      } else {
        statusIds.push(item.id);
      }
    });

    if (statusIds.length === 0) return;

    const deletedStatuses: string[] = [];
    (async () => {
      try {
        // Process in batches
        for (let i = 0; i < statusIds.length; i += BATCH_SIZE) {
          const batchIds = statusIds.slice(i, i + BATCH_SIZE);
          try {
            const hydratedStatuses = await masto.v1.statuses.list({
              id: batchIds,
            });
            const returnedIds = new Set(
              hydratedStatuses?.map((s) => s.id) || [],
            );
            // Track deleted statuses (not in returnedIds)
            batchIds.forEach((id) => {
              if (!returnedIds.has(id)) {
                deletedStatuses.push(id);
              }
            });
            if (hydratedStatuses?.length) {
              hydratedStatuses.forEach((status) => {
                states.saveStatus(status, instance, { sync: true });
              });
            }
          } catch (e) {
            console.error('Failed to hydrate batch:', e);
          }
        }

        // Mark deleted statuses
        deletedStatuses.forEach((id) => {
          const key = statusKey(id, instance);
          if (states.statuses[key]) {
            states.statuses[key]._deleted = true;
          }
        });
        console.log('🔍 Hydrated', {
          statusIds,
          deletedStatuses,
        });
      } catch (e) {
        console.error('Failed to hydrate statuses:', e);
      }
    })();
  }, [instance, masto, cachedData, cacheAgeThreshold]);

  return { hydrateCache };
}
