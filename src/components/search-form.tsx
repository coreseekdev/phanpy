import { useLingui } from '@lingui/react/macro';
import { forwardRef } from 'preact/compat';
import { useImperativeHandle, useRef, useState } from 'preact/hooks';
import { useSearchParams } from 'react-router-dom';

import { api } from '../utils/api';
import { addToSearchHistory } from '../utils/search-history';
import { handleKeyboardNavigation } from '../utils/keyboard-navigation';

import useSearchHistory from '../hooks/useSearchHistory';
import useSearchSuggestions from '../hooks/useSearchSuggestions';
import SearchHistoryList from './search-history-list';
import SearchSuggestionsList from './search-suggestions-list';

interface SearchFormProps {
  hidden?: boolean;
  onSubmit?: (e: any) => void;
}

const SearchForm = forwardRef<any, SearchFormProps>((props, ref) => {
  const { t } = useLingui();
  const { instance } = api();
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchMenuOpen, setSearchMenuOpen] = useState(false);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const type = searchParams.get('type');
  const formRef = useRef<HTMLFormElement>(null);

  const searchFieldRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => ({
    setValue: (value: string) => {
      setQuery(value);
    },
    focus: () => {
      searchFieldRef.current!.focus();
    },
    select: () => {
      searchFieldRef.current!.select();
    },
    blur: () => {
      searchFieldRef.current!.blur();
    },
  }));

  const searchHistory = useSearchHistory({
    limit: 5,
    deps: [props?.hidden],
  });

  const searchSuggestionsData = useSearchSuggestions({
    query,
    type,
    instance,
    searchHistory,
  });

  return (
    <form
      ref={formRef}
      class="search-popover-container"
      onSubmit={(e) => {
        e.preventDefault();

        const isSearchPage = /\/search/.test(location.hash);
        if (isSearchPage) {
          if (query) {
            const params: Record<string, string> = {
              q: query,
            };
            if (type) params.type = type; // Preserve type
            setSearchParams(params);
          } else {
            setSearchParams({});
          }
        } else {
          if (query) {
            location.hash = `/search?q=${encodeURIComponent(query)}${
              type ? `&type=${type}` : ''
            }`;
          } else {
            location.hash = `/search`;
          }
        }

        addToSearchHistory(query, type);

        props?.onSubmit?.(e);
      }}
    >
      <input
        ref={searchFieldRef}
        value={query}
        name="q"
        type="search"
        // autofocus
        placeholder={t`Search`}
        dir="auto"
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellCheck="false"
        enterKeyHint="search"
        onSearch={(e) => {
          if (!(e.target as HTMLInputElement).value) {
            setSearchParams({});
          }
        }}
        onInput={(e) => {
          setQuery((e.target as HTMLInputElement).value);
          setSearchMenuOpen(true);
        }}
        onFocus={() => {
          setSearchMenuOpen(true);
          // Focus first item
          const firstItem = formRef.current?.querySelector(
            '.search-popover-item',
          );
          if (firstItem) {
            firstItem.classList.add('focus');
          }
        }}
        onBlur={() => {
          setTimeout(() => {
            setSearchMenuOpen(false);
          }, 100);
          formRef.current
            ?.querySelector('.search-popover-item.focus')
            ?.classList.remove('focus');
        }}
        onKeyDown={(e) => {
          handleKeyboardNavigation(e, {
            searchMenuOpen,
            formRef,
            setSearchMenuOpen,
            onSubmit: props?.onSubmit,
          });
        }}
      />
      <div class="search-popover" hidden={!searchMenuOpen}>
        {/* Search History - show when no query */}
        {!query && searchHistory.length > 0 && (
          <SearchHistoryList
            searchHistory={searchHistory}
            instance={instance}
            onSubmit={props?.onSubmit}
          />
        )}

        {/* Search Suggestions - show when there's a query */}
        {searchSuggestionsData.length > 0 && (
          <SearchSuggestionsList
            searchSuggestionsData={searchSuggestionsData}
            query={query}
            onSubmit={props?.onSubmit}
          />
        )}
      </div>
    </form>
  );
});

export default SearchForm;
