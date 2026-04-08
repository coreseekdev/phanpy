import { useCallback, useRef } from 'preact/hooks';

import useInterval from '../utils/useInterval';
import usePageVisibility from '../utils/usePageVisibility';

interface UseTimelineUpdatesOptions {
  checkForUpdates: (params?: any) => Promise<any>;
  minID: React.MutableRefObject<string | null>;
  checkForUpdatesInterval?: number;
  enabled?: boolean;
}

export function useTimelineUpdates({
  checkForUpdates,
  minID,
  checkForUpdatesInterval = 15_000,
  enabled = true,
}: UseTimelineUpdatesOptions) {
  const lastHiddenTime = useRef<number>();
  const checkUpdates = useCallback(async () => {
    if (!minID.current) return;
    const hasUpdates = await checkForUpdates({
      minID: minID.current,
    });
    return hasUpdates;
  }, [checkForUpdates, minID]);

  useInterval(
    checkUpdates,
    enabled && !minID.current ? checkForUpdatesInterval : null,
  );

  return { checkUpdates, lastHiddenTime };
}
