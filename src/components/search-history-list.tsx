import { Trans } from '@lingui/react/macro';

import { addToSearchHistory } from '../utils/search-history';
import { generateSearchItemData } from '../utils/search';

import Icon from './icon';
import Link from './link';

interface SearchHistoryListProps {
  searchHistory: any[];
  instance: string;
  onSubmit?: (e: any) => void;
}

/**
 * Component to display search history list
 * @param props - Component props
 * @returns Search history list UI
 */
export default function SearchHistoryList({
  searchHistory,
  instance,
  onSubmit,
}: SearchHistoryListProps) {
  if (!searchHistory.length) return null;

  return (
    <div class="search-popover-recent-searches">
      <div class="search-popover-header">
        <Icon icon="history" size="s" />
        <Trans>Recent searches</Trans>
      </div>
      {searchHistory.map((historyItem: any, i: number) => {
        const { label, to, icon } = generateSearchItemData(
          historyItem.query,
          historyItem.queryType,
          instance,
        );

        return (
          <Link
            key={`${historyItem.query}-${historyItem.queryType}-${historyItem.timestamp}`}
            to={to}
            class={`search-popover-item ${i === 0 ? 'focus' : ''}`}
            onClick={(e: any) => {
              addToSearchHistory(historyItem.query, historyItem.queryType);
              onSubmit?.(e);
            }}
          >
            <Icon icon={icon} class="more-insignificant" />
            <span>{label}</span>
          </Link>
        );
      })}
      <Link to="/search" class="search-popover-item search-history-see-all">
        <Icon icon="more2" class="more-insignificant" />
        <span>
          <Trans>See all</Trans>
        </span>
      </Link>
    </div>
  );
}
