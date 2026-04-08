import { useRef } from 'preact/hooks';

import { api } from '../../utils/api';

export function useModerationFetchers() {
  const { masto } = api();

  const mutesIterator = useRef<AsyncIterableIterator<any> | null>(null);
  async function fetchMutes(firstLoad: boolean) {
    if (firstLoad || !mutesIterator.current) {
      mutesIterator.current = masto.v1.mutes
        .list({
          limit: 80,
        })
        .values() as AsyncIterableIterator<any>;
    }
    const results = await mutesIterator.current.next();
    return results;
  }

  const blocksIterator = useRef<AsyncIterableIterator<any> | null>(null);
  async function fetchBlocks(firstLoad: boolean) {
    if (firstLoad || !blocksIterator.current) {
      blocksIterator.current = masto.v1.blocks
        .list({
          limit: 80,
        })
        .values() as AsyncIterableIterator<any>;
    }
    const results = await blocksIterator.current.next();
    return results;
  }

  return { fetchMutes, fetchBlocks };
}
