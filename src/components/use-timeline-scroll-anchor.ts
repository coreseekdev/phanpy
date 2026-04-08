import { useCallback } from 'preact/hooks';

import { statusKey } from '../utils/states';
import { getLastItem } from '../utils/timeline-utils';

interface UseTimelineScrollAnchorOptions {
  instance?: string;
  scrollableRef: React.MutableRefObject<HTMLElement | null>;
}

export function useTimelineScrollAnchor({
  instance,
  scrollableRef,
}: UseTimelineScrollAnchorOptions) {
  const saveScrollAnchor = useCallback(
    ({ items, direction }: { items: any[]; direction: 'next' | 'prev' }) => {
      console.log('🔍 saveScrollAnchor', {
        direction,
        items,
      });
      if (!items?.length) return;
      if (!scrollableRef.current) return;
      const getItem = direction === 'next' ? getLastItem : (items: any[]) => items[0]?.items?.[0] || items[0];
      const item = getItem(items);
      const postID = statusKey(item?.id, instance);
      const targetElement = scrollableRef.current.querySelector(
        `[data-state-post-id~="${postID}"]`,
      );
      console.log('🔍 saveScrollAnchor 2', {
        postID,
        targetElement,
        direction,
        items,
      });
      if (targetElement) {
        const containerRect = scrollableRef.current.getBoundingClientRect();
        const targetRect = targetElement.getBoundingClientRect();
        return {
          itemId: postID,
          offset: targetRect.top - containerRect.top,
          direction,
        };
      } else {
        console.warn('🔍 Target element not found', {
          postID,
          targetElement,
          direction,
          items,
        });
        return null;
      }
    },
    [instance],
  );

  return { saveScrollAnchor };
}
