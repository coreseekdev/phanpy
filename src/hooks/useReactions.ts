import { useMemo, useRef, ReactNode } from 'preact/compat';

import { api } from '../utils/api';
import { isMediaCaptionLong } from '../components/media';

const REACTIONS_LIMIT = 80;

interface UseReactionsOptions {
  statusID?: string;
  mediaAttachments?: any[];
  createdAt?: string;
}

interface UseReactionsResult {
  mediaNoDesc: boolean;
  statusMonthsAgo: number;
  fetchBoostedLikedByAccounts: (firstLoad?: boolean) => Promise<{
    value: any[];
    done: boolean;
  }>;
  displayedMediaAttachments: any[];
  showMultipleMediaCaptions: boolean;
  captionChildren: ReactNode;
}

export function useReactions({
  statusID,
  mediaAttachments = [],
  createdAt,
}: UseReactionsOptions): UseReactionsResult {
  const { masto } = api();

  const mediaNoDesc = useMemo(() => {
    return mediaAttachments.some(
      (attachment) => !attachment.description?.trim?.(),
    );
  }, [mediaAttachments]);

  const createdAtDate = createdAt ? new Date(createdAt) : new Date();
  const statusMonthsAgo = useMemo(() => {
    return Math.floor(
      (new Date() - createdAtDate.getTime()) / (1000 * 60 * 60 * 24 * 30),
    );
  }, [createdAtDate]);

  const reblogIterator = useRef<any>();
  const favouriteIterator = useRef<any>();

  async function fetchBoostedLikedByAccounts(firstLoad = true) {
    if (!statusID) {
      return { value: [], done: true };
    }

    if (firstLoad) {
      reblogIterator.current = masto.v1.statuses
        .$select(statusID)
        .rebloggedBy.list({
          limit: REACTIONS_LIMIT,
        })
        .values();
      favouriteIterator.current = masto.v1.statuses
        .$select(statusID)
        .favouritedBy.list({
          limit: REACTIONS_LIMIT,
        })
        .values();
    }
    const [{ value: reblogResults }, { value: favouriteResults }] =
      await Promise.allSettled([
        reblogIterator.current.next(),
        favouriteIterator.current.next(),
      ]);
    if (reblogResults.value?.length || favouriteResults.value?.length) {
      const accounts = [];
      if (reblogResults.value?.length) {
        accounts.push(
          ...reblogResults.value.map((a: any) => {
            a._types = ['reblog'];
            return a;
          }),
        );
      }
      if (favouriteResults.value?.length) {
        accounts.push(
          ...favouriteResults.value.map((a: any) => {
            a._types = ['favourite'];
            return a;
          }),
        );
      }
      return {
        value: accounts,
        done: reblogResults.done && favouriteResults.done,
      };
    }
    return {
      value: [],
      done: true,
    };
  }

  const displayedMediaAttachments = mediaAttachments.slice(0, 4);

  const showMultipleMediaCaptions =
    mediaAttachments.length > 1 &&
    displayedMediaAttachments.some(
      (media) => !!media.description && !isMediaCaptionLong(media.description),
    );

  const captionChildren = useMemo(() => {
    // Placeholder - actual implementation would need language parameter
    return null;
  }, [showMultipleMediaCaptions, displayedMediaAttachments]);

  return {
    mediaNoDesc,
    statusMonthsAgo,
    fetchBoostedLikedByAccounts,
    displayedMediaAttachments,
    showMultipleMediaCaptions,
    captionChildren,
  };
}
