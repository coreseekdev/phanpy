import { addToSearchHistory } from '../utils/search-history';

import Icon from './icon';
import Link from './link';

interface SearchSuggestion {
  label: any;
  to: string;
  icon: string;
  queryType?: string;
  isRecentSearch?: boolean;
  historyItem?: any;
}

interface SearchSuggestionsListProps {
  searchSuggestionsData: SearchSuggestion[];
  query: string;
  onSubmit?: (e: any) => void;
}

/**
 * Component to display search suggestions list
 * @param props - Component props
 * @returns Search suggestions list UI
 */
export default function SearchSuggestionsList({
  searchSuggestionsData,
  query,
  onSubmit,
}: SearchSuggestionsListProps) {
  return (
    <>
      {searchSuggestionsData.map(
        ({ label, to, icon, queryType, isRecentSearch, historyItem }: any, i: number) => (
          <Link
            key={
              isRecentSearch
                ? `recent-${historyItem.query}-${historyItem.queryType}-${historyItem.timestamp}`
                : `suggestion-${queryType || 'general'}-${i}`
            }
            to={to}
            class={`search-popover-item ${isRecentSearch ? 'search-popover-item-recent' : ''} ${i === 0 ? 'focus' : ''}`}
            onClick={(e: any) => {
              if (!isRecentSearch) {
                addToSearchHistory(query, queryType);
              }
              onSubmit?.(e);
            }}
          >
            <Icon icon={icon} class="more-insignificant" />
            <span>{label}</span>
          </Link>
        ),
      )}
    </>
  );
}
