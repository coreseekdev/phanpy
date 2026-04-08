import { Trans } from '@lingui/react/macro';

/**
 * Helper function to generate search item data (label and URL)
 * @param query - Search query string
 * @param queryType - Type of search (statuses, accounts, hashtags, or null for general)
 * @param instance - Instance URL
 * @returns Object containing label, to (URL), and icon
 */
export const generateSearchItemData = (
  query: string,
  queryType: string | null,
  instance: string,
) => {
  let label: any, to: string, icon: string;

  if (queryType === 'statuses') {
    label = (
      <Trans>
        Posts with <q>{query}</q>
      </Trans>
    );
    to = `/search?q=${encodeURIComponent(query)}&type=statuses`;
    icon = 'document';
  } else if (queryType === 'accounts') {
    label = (
      <Trans>
        Accounts with <q>{query}</q>
      </Trans>
    );
    to = `/search?q=${encodeURIComponent(query)}&type=accounts`;
    icon = 'group';
  } else if (queryType === 'hashtags') {
    const [, hashSymbol = '#', hashtagText = query] =
      query.match(/^([#＃])?(.*)$/) || [];
    const hashtag = `${hashSymbol}${hashtagText}`;
    label = (
      <Trans>
        Posts tagged with <mark>{hashtag}</mark>
      </Trans>
    );
    to = `/${instance}/t/${hashtagText}`;
    icon = 'hashtag';
  } else {
    // Default/general search
    label = (
      <Trans>
        {query}{' '}
        <small className="insignificant">‒ accounts, hashtags &amp; posts</small>
      </Trans>
    );
    to = `/search?q=${encodeURIComponent(query)}`;
    icon = 'search';
  }

  return { label, to, icon };
};
