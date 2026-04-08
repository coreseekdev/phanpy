import { useMemo } from 'preact/hooks';

import { generateSearchItemData } from '../utils/search';

interface UseSearchSuggestionsOptions {
  query: string;
  type: string | null;
  instance: string;
  searchHistory: any[];
}

/**
 * Hook to compute search suggestions based on query, type, and instance
 * @param options - Configuration options for search suggestions
 * @returns Array of search suggestion items
 */
const useSearchSuggestions = ({
  query,
  type,
  instance,
  searchHistory,
}: UseSearchSuggestionsOptions) => {
  const searchSuggestionsData = useMemo(() => {
    if (!query) return [];

    const matchingHistory = searchHistory
      .filter((historyItem: any) => {
        // Filter out exact matches with current query
        if (historyItem.query === query) return false;
        // Check if history item contains the current query (case insensitive)
        return historyItem.query.toLowerCase().includes(query.toLowerCase());
      })
      .slice(0, 2); // Max 2 recent searches

    const recentSearchItems = matchingHistory.map((historyItem: any) => ({
      ...generateSearchItemData(
        historyItem.query,
        historyItem.queryType,
        instance,
      ),
      queryType: historyItem.queryType,
      isRecentSearch: true,
      historyItem,
    }));

    const allItems: any[] = [
      // General search
      {
        ...generateSearchItemData(query, null, instance),
        top: !type && !/\s/.test(query),
        hidden: !!type,
      },
      // Recent searches
      ...recentSearchItems,
      // Posts search
      {
        ...generateSearchItemData(query, 'statuses', instance),
        hidden: /^https?:/.test(query),
        top: /\s/.test(query),
        queryType: 'statuses',
      },
      // Hashtag search
      {
        ...generateSearchItemData(query, 'hashtags', instance),
        hidden:
          /^[@＠]/.test(query) || /^https?:/.test(query) || /\s/.test(query),
        top: /^[#＃]/.test(query),
        type: 'link',
        queryType: 'hashtags',
      },
      // URL lookup (unique case)
      {
        label: (
          <span>
            Look up <mark>{query}</mark>
          </span>
        ),
        to: `/${query}`,
        hidden: !/^https?:/.test(query),
        top: /^https?:/.test(query),
        type: 'link',
        icon: 'arrow-right',
      },
      // Accounts search
      {
        ...generateSearchItemData(query, 'accounts', instance),
        queryType: 'accounts',
      },
    ];

    return allItems
      .sort((a, b) => {
        if (type) {
          if (a.queryType === type) return -1;
          if (b.queryType === type) return 1;
        }
        if (a.top && !b.top) return -1;
        if (!a.top && b.top) return 1;
        return 0;
      })
      .filter(({ hidden }) => !hidden);
  }, [query, type, instance, searchHistory]);

  return searchSuggestionsData;
};

export default useSearchSuggestions;
