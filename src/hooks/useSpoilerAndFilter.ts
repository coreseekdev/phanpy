import { useContext, useMemo } from 'preact/hooks';

import { useSnapshot } from 'valtio';

import { api, getPreferences } from '../utils/api';
import FilterContext from '../utils/filter-context';
import { isFiltered } from '../utils/filters';
import states from '../utils/states';

interface UseSpoilerAndFilterOptions {
  isSelf: boolean;
  readOnly?: boolean;
  previewMode?: boolean;
  allowFilters?: boolean;
  filtered?: any;
  statusID: string;
  spoilerText?: string;
  sensitive?: boolean;
}

interface UseSpoilerAndFilterResult {
  showSpoiler: boolean;
  showSpoilerMedia: boolean;
  filterInfo?: any;
}

export function useSpoilerAndFilter({
  isSelf,
  readOnly,
  previewMode,
  allowFilters,
  filtered,
  statusID,
  spoilerText,
  sensitive,
}: UseSpoilerAndFilterOptions): UseSpoilerAndFilterResult {
  const snapStates = useSnapshot(states);
  const filterContext = useContext(FilterContext);

  const prefs = getPreferences();
  const readingExpandSpoilers = !!prefs['reading:expand:spoilers'];

  // default | show_all | hide_all
  const readingExpandMedia =
    prefs['reading:expand:media']?.toLowerCase() || 'default';

  const filterInfo = useMemo(() => {
    return (
      !isSelf &&
      ((!readOnly && !previewMode) || allowFilters) &&
      isFiltered(filtered, filterContext)
    );
  }, [isSelf, readOnly, previewMode, allowFilters, filtered, filterContext]);

  const showSpoiler = useMemo(() => {
    return (
      previewMode || readingExpandSpoilers || !!snapStates.spoilers[statusID]
    );
  }, [previewMode, readingExpandSpoilers, statusID, snapStates.spoilers]);

  const showSpoilerMedia = useMemo(() => {
    return (
      previewMode ||
      (readingExpandMedia === 'show_all' && filterInfo?.action !== 'blur') ||
      !!snapStates.spoilersMedia[statusID]
    );
  }, [
    previewMode,
    readingExpandMedia,
    filterInfo,
    statusID,
    snapStates.spoilersMedia,
  ]);

  return {
    showSpoiler,
    showSpoilerMedia,
    filterInfo,
  };
}
