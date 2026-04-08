import { useMemo } from 'preact/hooks';

import { getSearchHistory } from '../utils/search-history';

/**
 * Hook to retrieve search history with a configurable limit
 * @param limit - Maximum number of history items to retrieve (default: 5)
 * @param deps - Dependencies to trigger refetch (default: [])
 * @returns Array of search history items
 */
const useSearchHistory = ({
  limit = 5,
  deps = [],
}: {
  limit?: number;
  deps?: any[];
} = {}) => {
  const searchHistory = useMemo(
    () => getSearchHistory({ limit }),
    deps,
  );

  return searchHistory;
};

export default useSearchHistory;
