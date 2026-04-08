import styles from './status.module.css';

import { Trans, useLingui } from '@lingui/react/macro';
import { ControlledMenu } from '@szhsin/react-menu';
import { shallowEqual } from 'fast-equals';
import { Fragment } from 'preact';
import { memo } from 'preact/compat';
import {
  useCallback,
  useReducer,
  useRef,
} from 'preact/hooks';
import { useLongPress } from 'use-long-press';
import { useSnapshot } from 'valtio';

import { api } from '../utils/api';
import { useEditHistory } from '../utils/edit-history-context';
import htmlContentLength from '../utils/html-content-length';
import niceDateTime from '../utils/nice-date-time';
import RTF from '../utils/relative-time-format';
import safeBoundingBoxPadding from '../utils/safe-bounding-box-padding';
import states, { statusKey } from '../utils/states';
import { getCurrentAccID } from '../utils/store-utils';
import useTruncated from '../utils/useTruncated';

import Icon from './icon';
import LazyRender from './lazy-render';
import NameText from './name-text';
import RelativeTime from './relative-time';
import StatusCompact from './status-compact';

import EditedAtModal from './edited-at-modal';
import FilteredStatus from './filtered-status';
import { QuoteStatus, QuoteStatuses } from './quote-status';
import StatusContent from './status-content';
import { StatusActions } from './status-actions';
import { StatusHeader } from './status-header';
import { useStatusMenu } from './status-menu';
import { useStatusHotkeys } from '../hooks/useStatusHotkeys';
import { useStatusModals, StatusModals } from '../hooks/useStatusModals';
import { useStatusActions } from '../hooks/useStatusActions';
import { useVisibilityPermissions } from '../hooks/useVisibilityPermissions';
import { useTranslation } from '../hooks/useTranslation';
import { useSpoilerAndFilter } from '../hooks/useSpoilerAndFilter';
import { useStatusMetadata } from '../hooks/useStatusMetadata';
import { useReactions } from '../hooks/useReactions';
import StatusBadge from './status-badge';
import StatusPreMeta from './status-premeta';
import StatusExtraMeta from './status-extrameta';
import StatusActionsBar from './status-actionsbar';

const isIOS =
  window.ontouchstart !== undefined &&
  /iPad|iPhone|iPod/.test(navigator.userAgent);

const SIZE_CLASS = {
  s: 'small',
  m: 'medium',
  l: 'large',
};

const { DEV } = import.meta.env;

interface StatusProps {
  statusID?: string;
  status?: any;
  instance?: string;
  size?: string;
  contentTextWeight?: boolean;
  readOnly?: boolean;
  enableCommentHint?: boolean;
  withinContext?: boolean;
  skeleton?: boolean;
  enableTranslate?: boolean;
  forceTranslate?: boolean;
  previewMode?: boolean;
  allowFilters?: boolean;
  onMediaClick?: (e: any) => void;
  quoted?: boolean;
  quoteDomain?: string;
  onStatusLinkClick?: (e: any) => void;
  showFollowedTags?: boolean;
  allowContextMenu?: boolean;
  showActionsBar?: boolean;
  showReplyParent?: boolean;
  mediaFirst?: boolean;
  showCommentCount?: boolean;
  showQuoteCount?: boolean;
  ghost?: any;
}

function Status({
  statusID,
  status,
  instance: propInstance,
  size = 'm',
  contentTextWeight,
  readOnly,
  enableCommentHint,
  withinContext,
  skeleton,
  enableTranslate,
  forceTranslate: _forceTranslate,
  previewMode,
  allowFilters,
  onMediaClick,
  quoted,
  quoteDomain,
  onStatusLinkClick = () => {},
  showFollowedTags,
  allowContextMenu,
  showActionsBar,
  showReplyParent,
  mediaFirst,
  showCommentCount: forceShowCommentCount,
  showQuoteCount: forceShowQuoteCount,
  ghost,
}: StatusProps) {
  const { _, t, i18n } = useLingui();
  const rtf = RTF(i18n.locale);

  if (ghost) {
    const { inReplyToAccountId } = ghost;
    const ghostAccount = inReplyToAccountId
      ? states.accounts[inReplyToAccountId]
      : null;
    return (
      <article
        class={`status ghost ${mediaFirst ? 'status-media-first small' : ''}`}
      >
        {!mediaFirst && (
          <Avatar
            size="xxl"
            url={ghostAccount?.avatarStatic || ghostAccount?.avatar}
            squircle={ghostAccount?.bot}
          />
        )}
        <div class="container">
          <div class="meta">
            {(size === 's' || mediaFirst) && (
              <Avatar
                size="m"
                url={ghostAccount?.avatarStatic || ghostAccount?.avatar}
                squircle={ghostAccount?.bot}
              />
            )}
            {ghostAccount && (
              <NameText account={ghostAccount} showAvatar={false} />
            )}
          </div>
          <div class="content-container">
            {mediaFirst && <div class="media-first-container" />}
            <div class={`content ${mediaFirst ? 'media-first-content' : ''}`}>
              <p class="insignificant">
                <Trans>Post unavailable</Trans>
              </p>
            </div>
          </div>
        </div>
      </article>
    );
  }

  if (skeleton) {
    return (
      <div
        class={`status skeleton ${
          mediaFirst ? 'status-media-first small' : ''
        }`}
      >
        {!mediaFirst && <Avatar size="xxl" />}
        <div class="container">
          <div class="meta">
            {(size === 's' || mediaFirst) && <Avatar size="m" />} ███ ████████
          </div>
          <div class="content-container">
            {mediaFirst && <div class="media-first-container" />}
            <div class={`content ${mediaFirst ? 'media-first-content' : ''}`}>
              <p>████ ████████</p>
            </div>
          </div>
        </div>
      </div>
    );
  }
  const { masto, instance, authenticated } = api({ instance: propInstance });
  const { instance: currentInstance } = api();
  const sameInstance = instance === currentInstance;

  let sKey = statusKey(statusID || status?.id, instance);
  const snapStates = useSnapshot(states);
  if (!status) {
    status = snapStates.statuses[sKey] || snapStates.statuses[statusID];
    sKey = statusKey(status?.id, instance);
  }
  if (!status) {
    return null;
  }

  // const originalStatus = useRef(status);
  const { editHistoryRef, editHistoryMode, editedAtIndex } = useEditHistory();
  if (editHistoryMode && status?.editedAt && editHistoryRef.current.length) {
    const eStatus = editHistoryRef.current[editedAtIndex];
    if (eStatus) {
      status = {
        ...status,
        ...eStatus,
      };
    }
  } else {
    // Revert back to original status
    // Don't need to do anything, re-render will use the original status above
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
    } = {},
    id,
    repliesCount,
    reblogged,
    reblogsCount,
    favourited,
    favouritesCount,
    quotesCount,
    bookmarked,
    poll,
    muted,
    sensitive,
    spoilerText,
    visibility, // public, unlisted, private, direct
    language: _language,
    editedAt,
    filtered,
    card,
    createdAt,
    inReplyToId,
    inReplyToAccountId,
    content,
    mentions,
    mediaAttachments = [],
    reblog,
    quote,
    uri,
    url,
    emojis,
    tags,
    pinned,
    quoteApproval,
    // Non-API props
    _deleted,
    _pinned,
    // _filtered,
    // Non-Mastodon
    emojiReactions,
  } = status;

  const hasMediaAttachments = !!mediaAttachments?.length;
  if (mediaFirst && hasMediaAttachments) size = 's';

  const currentAccount = getCurrentAccID();
  const isSelf = currentAccount && currentAccount == accountId;

  // Spoiler and filter handling
  const { showSpoiler, showSpoilerMedia, filterInfo } = useSpoilerAndFilter({
    isSelf,
    readOnly,
    previewMode,
    allowFilters,
    filtered,
    statusID: id,
    spoilerText,
    sensitive,
  });

  if (filterInfo?.action === 'hide') {
    return null;
  }

  console.debug('RENDER Status', id, status?.account?.displayName, quoted);

  const debugHover = (e) => {
    if (e.shiftKey) {
      console.log({
        ...status,
      });
    }
  };

  if (
    (allowFilters || size !== 'l') &&
    filterInfo &&
    filterInfo.action !== 'blur'
  ) {
    return (
      <FilteredStatus
        status={status}
        filterInfo={filterInfo}
        instance={instance}
        containerProps={{
          onMouseEnter: debugHover,
        }}
        showFollowedTags
        quoted={quoted}
      />
    );
  }

  const createdAtDate = new Date(createdAt);
  const editedAtDate = new Date(editedAt);

  // Translation handling
  const {
    language,
    languageAutoDetected,
    forceTranslate,
    setForceTranslate,
    inlineTranslate,
    differentLanguage,
  } = useTranslation({
    content,
    emojis,
    language: _language,
    enableTranslate,
    readOnly,
    withinContext,
    isSizeLarge: size === 'l',
    previewMode,
    spoilerText,
    sensitive,
    poll,
    card,
    mediaAttachments,
    contentLength: htmlContentLength(content),
    forceTranslate: _forceTranslate,
  });

  // Status metadata
  const {
    inReplyToAccount,
    isThread,
    showCommentHint,
    showCommentCount,
    showQuoteCount,
  } = useStatusMetadata({
    withinContext,
    inReplyToAccountId,
    accountId,
    inReplyToId,
    accountURL,
    username,
    displayName,
    mentions,
    statusID: id,
    sKey,
    statusAccount: status.account,
    enableCommentHint,
    visibility,
    repliesCount,
    card,
    poll,
    sensitive,
    spoilerText,
    mediaAttachments,
    reblog,
    content,
    contentLength: htmlContentLength(content),
    forceShowCommentCount,
    forceShowQuoteCount,
    quotesCount,
  });

  if (reblog) {
    // If has statusID, means useItemID (cached in states)

    if (group) {
      return (
        <StatusPreMeta
          type="group"
          sKey={sKey}
          account={status.account}
          instance={instance}
          onMouseEnter={debugHover}
        >
          <Status
            status={statusID ? null : reblog}
            statusID={statusID ? reblog.id : null}
            instance={instance}
            size={size}
            contentTextWeight={contentTextWeight}
            readOnly={readOnly}
            mediaFirst={mediaFirst}
          />
        </StatusPreMeta>
      );
    }

    return (
      <StatusPreMeta
        type="reblog"
        sKey={sKey}
        account={status.account}
        instance={instance}
        onMouseEnter={debugHover}
      >
        <Status
          status={statusID ? null : reblog}
          statusID={statusID ? reblog.id : null}
          instance={instance}
          size={size}
          contentTextWeight={contentTextWeight}
          readOnly={readOnly}
          enableCommentHint
          mediaFirst={mediaFirst}
        />
      </StatusPreMeta>
    );
  }

  // Check followedTags
  const StatusParent =
    showFollowedTags && !!snapStates.statusFollowedTags[sKey]?.length
      ? (props) => (
          <StatusPreMeta
            type="followed-tags"
            sKey={sKey}
            instance={instance}
            tags={snapStates.statusFollowedTags[sKey]}
            onMouseEnter={debugHover}
          >
            {props.children}
          </StatusPreMeta>
        )
      : Fragment;

  const isSizeLarge = size === 'l';

  // Reactions handling
  const {
    mediaNoDesc,
    statusMonthsAgo,
    fetchBoostedLikedByAccounts,
    displayedMediaAttachments,
    showMultipleMediaCaptions,
    captionChildren,
  } = useReactions({
    statusID: id,
    mediaAttachments,
    createdAt,
  });

  const contentLength = useMemo(() => htmlContentLength(content), [content]);

  const [modalState, modalHandlers] = useStatusModals({
    status,
    instance,
    statusRef,
    postQuoteApprovalPolicy,
  });

  const spoilerContentRef = useTruncated();
  const contentRef = useTruncated();
  const mediaContainerRef = useTruncated();

  const statusRef = useRef(null);
  const [reloadPostContentCount, reloadPostContent] = useReducer(
    (c) => c + 1,
    0,
  );

  const textWeight = useCallback(
    () =>
      Math.max(
        Math.round(((spoilerText?.length || 0) + contentLength) / 140) || 1,
        1,
      ),
    [spoilerText, contentLength],
  );

  const createdDateText = createdAt && niceDateTime(createdAtDate);
  const editedDateText = editedAt && niceDateTime(editedAtDate);

  // Visibility and permissions
  const {
    isPublic,
    canBoost,
    canQuote,
    quoteDisabled,
    quoteText,
    quoteMetaText,
    postQuoteApprovalPolicy,
  } = useVisibilityPermissions({
    authenticated,
    isSelf,
    visibility,
    quoteApproval,
    currentAccount,
    accountId,
  });

  // Extract action handlers to custom hook
  const {
    replyStatus,
    confirmBoostStatus,
    favouriteStatus,
    favouriteStatusNotify,
    bookmarkStatus,
    bookmarkStatusNotify,
    unauthInteractionErrorMessage,
  } = useStatusActions({
    status,
    instance,
    authenticated,
    sameInstance,
    currentAccount,
    isSelf,
    isPublic,
    canBoost,
    username,
    acct,
    id,
    sKey,
    reblogged,
    favourited,
    bookmarked,
    reblogsCount,
    favouritesCount,
    isSizeLarge,
    t,
  });

  const isQuotingMyPost =
    quote?.state === 'accepted' &&
    quote?.quotedStatus?.account?.id === currentAccount;

  const actionsRef = useRef();
  const isPinnable = ['public', 'unlisted', 'private'].includes(visibility);
  const menuFooter =
    mediaNoDesc && !reblogged ? (
      <div class="footer">
        <Icon icon="alert" />
        <Trans>Some media have no descriptions.</Trans>
      </div>
    ) : (
      statusMonthsAgo >= 3 && (
        <div class="footer">
          <Icon icon="info" />
          <span>
            <Trans>
              Old post (<strong>{rtf.format(-statusMonthsAgo, 'month')}</strong>
              )
            </Trans>
          </span>
        </div>
      )
    );
  const mentionsCount = useMemo(() => {
    if (!mentions?.length) return false;
    const allMentions = new Set([accountId, ...mentions.map((m) => m.id)]);
    return [...allMentions].filter((m) => m !== currentAccount).length;
  }, [accountId, mentions?.length, currentAccount]);
  const tooManyMentions = mentionsCount > 3;

  const {
    StatusMenuItems,
    replyModeMenuItems,
    contextMenuRef,
    isContextMenuOpen,
    contextMenuProps,
    showContextMenu,
    bindLongPressContext,
    setIsContextMenuOpen,
    setContextMenuProps,
  } = useStatusMenu({
    status,
    instance,
    size,
    readOnly,
    enableTranslate,
    authenticated,
    sameInstance,
    currentAccount,
    isSelf,
    mentionSelf,
    isPublic,
    canBoost,
    canQuote,
    quoteDisabled,
    quoteText,
    quoteMetaText,
    postQuoteApprovalPolicy,
    isQuotingMyPost,
    reblogged,
    favourited,
    bookmarked,
    muted,
    pinned,
    reblogsCount,
    favouritesCount,
    quotesCount,
    repliesCount,
    editedAt,
    visibility,
    language,
    differentLanguage,
    forceTranslate,
    setForceTranslate,
    showActionsBar,
    mediaFirst,
    previewMode,
    _deleted,
    quoted,
    allowContextMenu,
    tooManyMentions,
    mentionsCount,
    showEdited: modalState.showEdited,
    setShowEmbed: modalHandlers.setShowEmbed,
    setShowQuoteSettings: modalHandlers.setShowQuoteSettings,
    setShowQuotes: modalHandlers.setShowQuotes,
    setShowQuoteChain: modalHandlers.setShowQuoteChain,
    onStatusLinkClick,
    fetchBoostedLikedByAccounts,
    confirmBoostStatus,
    favouriteStatusNotify,
    bookmarkStatusNotify,
    replyStatus,
    menuFooter,
    username,
    acct,
    url,
    id,
    sKey,
    statusRef,
    isSizeLarge,
    unauthInteractionErrorMessage,
  });

  // Group common props for sub-components to reduce prop drilling
  const commonProps = {
    status,
    instance,
    size,
    readOnly,
    quoted,
    previewMode,
    authenticated,
    sameInstance,
    sKey,
    id,
    url,
    username,
    acct,
    emojis,
    isSizeLarge,
  };

  const actionProps = {
    ...commonProps,
    enableCommentHint,
    replyStatus,
    confirmBoostStatus,
    favouriteStatus,
    bookmarkStatus,
    currentAccount,
    isSelf,
    isPublic,
    canBoost,
    canQuote,
    quoteDisabled,
    quoteText,
    quoteMetaText,
    reblogsCount,
    favouritesCount,
    quotesCount,
    repliesCount,
    mentionsCount,
    reblogged,
    favourited,
    bookmarked,
    muted,
    pinned,
    editedAt,
    visibility,
    _deleted,
    tooManyMentions,
    unauthInteractionErrorMessage,
    menuFooter,
    emojiReactions,
    replyModeMenuItems,
    StatusMenuItems,
  };

  const headerProps = {
    ...commonProps,
    showReplyParent,
    withinContext,
    onStatusLinkClick,
    isContextMenuOpen,
    contextMenuProps,
    setContextMenuProps,
    setIsContextMenuOpen,
    inReplyToAccount,
    inReplyToId,
    mentions,
    spoilerText,
    visibility,
    createdAt,
    editedAt,
    isThread,
    showCommentHint,
    showCommentCount,
    quoteDomain,
  };

  const contentProps = {
    ...commonProps,
    enableTranslate,
    forceTranslate: forceTranslate || inlineTranslate,
    languageAutoDetected,
    language,
    mediaFirst,
    withinContext,
    spoilerText,
    sensitive,
    content,
    poll,
    mediaAttachments,
    card,
    quote,
    tags,
    filterInfo,
    onMediaClick,
  };

  const hotkeysEnabled = !readOnly && !previewMode && !quoted;
  const { rRef, fRef, dRef, bRef, xRef, qRef } = useStatusHotkeys({
    hotkeysEnabled,
    status,
    instance,
    authenticated,
    sameInstance,
    canBoost,
    quoteDisabled,
    quoteMetaText,
    isSizeLarge,
    username,
    acct,
    url,
    reblogged,
    statusRef,
    replyStatus,
    confirmBoostStatus,
    favouriteStatusNotify,
    bookmarkStatusNotify,
  });

  return (
    <StatusParent>
      {showReplyParent && !!(inReplyToId && inReplyToAccountId) && (
        <StatusCompact sKey={sKey} />
      )}
      <article
        data-state-post-id={sKey}
        ref={(node) => {
          statusRef.current = node;
          // Use parent node if it's in focus
          // Use case: <a><status /></a>
          // When navigating (j/k), the <a> is focused instead of <status />
          // Hotkey binding doesn't bubble up thus this hack
          const nodeRef =
            node?.closest?.(
              '.timeline-item, .timeline-item-alt, .status-link, .status-focus',
            ) || node;
          rRef.current = nodeRef;
          fRef.current = nodeRef;
          dRef.current = nodeRef;
          bRef.current = nodeRef;
          xRef.current = nodeRef;
          qRef.current = nodeRef;
        }}
        tabindex="-1"
        class={`status ${
          !withinContext && inReplyToId && inReplyToAccount
            ? 'status-reply-to'
            : ''
        } visibility-${visibility} ${_pinned ? 'status-pinned' : ''} ${
          SIZE_CLASS[size]
        } ${_deleted ? 'status-deleted' : ''} ${quoted ? 'status-card' : ''} ${
          isContextMenuOpen ? 'status-menu-open' : ''
        } ${mediaFirst && hasMediaAttachments ? 'status-media-first' : ''}`}
        onMouseEnter={debugHover}
        onContextMenu={(e) => {
          if (!showContextMenu) return;
          if (e.metaKey) return;
          // console.log('context menu', e);
          const link = e.target.closest('a');
          if (
            link &&
            statusRef.current.contains(link) &&
            !link.getAttribute('href').startsWith('#')
          )
            return;

          // If there's selected text, don't show custom context menu
          const selection = window.getSelection?.();
          if (selection.toString().length > 0) {
            const { anchorNode } = selection;
            if (statusRef.current?.contains(anchorNode)) {
              return;
            }
          }
          e.preventDefault();
          setContextMenuProps({
            anchorPoint: {
              x: e.clientX,
              y: e.clientY,
            },
            direction: 'right',
          });
          setIsContextMenuOpen(true);
        }}
        {...(showContextMenu ? bindLongPressContext() : {})}
      >
        {showContextMenu && (
          <ControlledMenu
            ref={contextMenuRef}
            state={isContextMenuOpen ? 'open' : undefined}
            {...contextMenuProps}
            onClose={(e) => {
              setIsContextMenuOpen(false);
              // statusRef.current?.focus?.();
              if (e?.reason === 'click') {
                statusRef.current?.closest('[tabindex]')?.focus?.();
              }
            }}
            portal={{
              target: document.body,
            }}
            containerProps={{
              style: {
                // Higher than the backdrop
                zIndex: 1001,
              },
              onClick: () => {
                contextMenuRef.current?.closeMenu?.();
              },
            }}
            overflow="auto"
            boundingBoxPadding={safeBoundingBoxPadding()}
            unmountOnClose
          >
            {StatusMenuItems}
          </ControlledMenu>
        )}
        {showActionsBar &&
          size !== 'l' &&
          !previewMode &&
          !readOnly &&
          !_deleted &&
          !quoted && (
            <StatusActionsBar
              isContextMenuOpen={isContextMenuOpen}
              replyStatus={replyStatus}
              favouriteStatusNotify={favouriteStatusNotify}
              favourited={favourited}
              favouritesCount={favouritesCount}
              tooManyMentions={tooManyMentions}
              setContextMenuProps={setContextMenuProps}
              setIsContextMenuOpen={setIsContextMenuOpen}
            />
          )}
        {size !== 'l' && (
          <StatusBadge
            reblogged={reblogged}
            favourited={favourited}
            bookmarked={bookmarked}
            pinned={_pinned}
          />
        )}
        {size !== 's' && (
          <a
            href={accountURL}
            tabindex="-1"
            title={`@${acct}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              states.showAccount = {
                account: status.account,
                instance,
              };
            }}
          >
            <Avatar url={avatarStatic || avatar} size="xxl" squircle={bot} />
          </a>
        )}
        <div class="container">
          <StatusHeader {...headerProps} />
          <StatusContent {...contentProps} />
          {!isSizeLarge && (showCommentCount || showQuoteCount) && (
            <div class="content-comment-hint insignificant">
              {showCommentCount && (
                <>
                  <Icon icon="comment2" alt={t`Replies`} /> {repliesCount}
                </>
              )}{' '}
              {showQuoteCount && (
                <>
                  <Icon icon="quote" alt={t`Quotes`} /> {quotesCount}
                </>
              )}
            </div>
          )}
          {isSizeLarge && (
            <>
              <StatusExtraMeta
                status={status}
                visibility={visibility}
                createdAt={createdAt}
                editedAt={editedAt}
                url={url}
                _deleted={_deleted}
                onEditedClick={modalHandlers.setShowEdited}
              />
              <StatusActions {...actionProps} />
            </>
          )}
        </div>
        <StatusModals
          modalState={modalState}
          modalHandlers={modalHandlers}
          status={status}
          instance={instance}
          statusRef={statusRef}
          postQuoteApprovalPolicy={postQuoteApprovalPolicy}
        />
      </article>
    </StatusParent>
  );
}

export default memo(Status, (oldProps, newProps) => {
  // Shallow equal all props except 'status'
  // This will be pure static until status ID changes
  const { status, ...restOldProps } = oldProps;
  const { status: newStatus, ...restNewProps } = newProps;
  return (
    status?.id === newStatus?.id && shallowEqual(restOldProps, restNewProps)
  );
});
