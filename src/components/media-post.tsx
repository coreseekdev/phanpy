import styles from './media-post.module.css';

import { Trans, useLingui } from '@lingui/react/macro';
import type { Status } from 'masto';
import { memo } from 'preact/compat';
import type { ComponentType } from 'preact';
import { useContext, useMemo } from 'preact/hooks';
import { useSnapshot } from 'valtio';

import { getPreferences } from '../utils/api';
import FilterContext from '../utils/filter-context';
import { isFiltered } from '../utils/filters';
import states, { statusKey } from '../utils/states';
import store from '../utils/store';
import { getCurrentAccountID } from '../utils/store-utils';

import Media from './media';

interface MediaPostProps {
  class?: string;
  statusID: string;
  status?: Status;
  instance?: string;
  parent?: string | ComponentType;
  onMediaClick?: (e: MouseEvent, index: number, media: any, status: Status) => void;
}

function MediaPost({
  class: className,
  statusID,
  status: statusProp,
  instance,
  parent,
}: MediaPostProps) {
  const { t } = useLingui();
  let sKey = statusKey(statusID, instance);
  const snapStates = useSnapshot(states);
  let status = statusProp as Status;
  if (!status) {
    status = snapStates.statuses[sKey] || snapStates.statuses[statusID] as Status;
    sKey = statusKey(status?.id, instance);
  }
  if (!status) {
    return null;
  }

  const {
    account: {
      acct,
      avatar,
      avatarStatic,
      id: accountId,
      url: accountURL,
      displayName,
      username,
      emojis: accountEmojis,
      bot,
      group,
    },
    id,
    repliesCount,
    reblogged,
    reblogsCount,
    favourited,
    favouritesCount,
    bookmarked,
    poll,
    muted,
    sensitive,
    spoilerText,
    visibility, // public, unlisted, private, direct
    language,
    editedAt,
    filtered,
    card,
    createdAt,
    inReplyToId,
    inReplyToAccountId,
    content,
    mentions,
    mediaAttachments,
    reblog,
    uri,
    url,
    emojis,
    // Non-API props
    _deleted,
    _pinned,
  } = status;

  if (!mediaAttachments?.length) {
    return null;
  }

  const debugHover = (e: MouseEvent) => {
    if (e.shiftKey) {
      console.log({
        ...status,
      });
    }
  };

  const currentAccount = useMemo(() => {
    return getCurrentAccountID();
  }, []);
  const isSelf = useMemo(() => {
    return currentAccount && currentAccount === accountId;
  }, [accountId, currentAccount]);

  const filterContext = useContext(FilterContext);
  const filterInfo = !isSelf && isFiltered(filtered, filterContext);

  if (filterInfo?.action === 'hide') {
    return null;
  }

  console.debug('RENDER Media post', id, status?.account.displayName);

  const hasSpoiler = sensitive;
  const prefs = getPreferences();
  const readingExpandMedia =
    (prefs as any)['reading:expand:media']?.toLowerCase() || 'default';
  const showSpoilerMedia = readingExpandMedia === 'show_all';

  const Parent = parent || 'div';

  return mediaAttachments.map((media, i) => {
    const mediaKey = `${sKey}-${media.id}`;
    const filterTitleStr = filterInfo?.titlesStr;
    return (
      <Parent
        data-state-post-id={sKey}
        onMouseEnter={debugHover}
        key={mediaKey}
        data-spoiler-text={
          spoilerText || (sensitive ? t`Sensitive media` : undefined)
        }
        data-filtered-text={
          filterInfo
            ? filterTitleStr
              ? t`Filtered: ${filterTitleStr}`
              : t`Filtered`
            : undefined
        }
        class={`
          ${styles['media-post']}
          ${filterInfo ? styles.filtered : ''}
          ${hasSpoiler ? styles['has-spoiler'] : ''}
          ${showSpoilerMedia ? styles['show-media'] : ''}
        `}
      >
        <Media
          class={className}
          media={media}
          lang={language}
          to={`/${instance}/s/${id}?media-only=${i + 1}`}
          onClick={
            undefined
          }
        />
      </Parent>
    );
  });
}

export default memo(MediaPost);
