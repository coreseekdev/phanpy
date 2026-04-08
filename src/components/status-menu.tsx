import { msg } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';
import { useRef, useState } from 'preact/hooks';
import { useLongPress } from 'use-long-press';

import haptics from '../utils/haptics';
import niceDateTime from '../utils/nice-date-time';
import showToast from '../utils/show-toast';
import states from '../utils/states';
import supports from '../utils/supports';
import visibilityText from '../utils/visibility-text';
import { supportsNativeQuote } from '../utils/quote-utils';
import { getPostText } from './status-utils';
import shortenNumber from '../utils/shorten-number';

import Icon from './icon';
import MenuLink from './menu-link';
import SubMenu2 from './submenu2';

import {
  StatusReplyMenuContent,
  StatusReplyMenuItems,
  StatusBoostMenuItem,
  StatusReactionMenuItem,
  StatusTranslateMenuItem,
  StatusShareMenuItem,
  StatusModerationMenuItems,
  StatusReportMenuItems,
} from './status-menu/index';

const { DEV } = import.meta.env;

const isIOS =
  window.ontouchstart !== undefined &&
  /iPad|iPhone|iPod/.test(navigator.userAgent);

interface StatusMenuHookProps {
  status: any;
  instance: string;
  size: string;
  readOnly: boolean;
  enableTranslate: boolean;
  authenticated: boolean;
  sameInstance: boolean;
  currentAccount: string;
  isSelf: boolean;
  mentionSelf: boolean;
  isPublic: boolean;
  canBoost: boolean;
  canQuote: boolean;
  quoteDisabled: boolean;
  quoteText: string;
  quoteMetaText: string;
  postQuoteApprovalPolicy: string;
  isQuotingMyPost: boolean;
  reblogged: boolean;
  favourited: boolean;
  bookmarked: boolean;
  muted: boolean;
  pinned: boolean;
  reblogsCount: number;
  favouritesCount: number;
  quotesCount: number;
  repliesCount: number;
  editedAt: string;
  visibility: string;
  language: string;
  differentLanguage: boolean;
  forceTranslate: boolean;
  setForceTranslate: (value: boolean) => void;
  showActionsBar: boolean;
  mediaFirst: boolean;
  previewMode: boolean;
  _deleted: boolean;
  quoted: boolean;
  allowContextMenu: boolean;
  tooManyMentions: boolean;
  mentionsCount: number;
  showEdited: (id: string) => void;
  setShowEmbed: (show: boolean) => void;
  setShowQuoteSettings: (show: boolean) => void;
  setShowQuotes: (show: boolean) => void;
  setShowQuoteChain: (show: boolean) => void;
  onStatusLinkClick: (e: any, status: any) => void;
  fetchBoostedLikedByAccounts: (firstLoad: boolean) => Promise<any>;
  confirmBoostStatus: () => Promise<boolean>;
  favouriteStatusNotify: () => Promise<void>;
  bookmarkStatusNotify: () => Promise<void>;
  replyStatus: (e: any, mode?: string) => void;
  menuFooter: any;
  username: string;
  acct: string;
  url: string;
  id: string;
  sKey: string;
  statusRef: any;
  isSizeLarge: boolean;
}

export function useStatusMenu({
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
  showEdited,
  setShowEmbed,
  setShowQuoteSettings,
  setShowQuotes,
  setShowQuoteChain,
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
}: StatusMenuHookProps) {
  const { _, t } = useLingui();

  const contextMenuRef = useRef();
  const [isContextMenuOpen, setIsContextMenuOpen] = useState(false);
  const [contextMenuProps, setContextMenuProps] = useState({});

  const showContextMenu =
    allowContextMenu || (!isSizeLarge && !previewMode && !_deleted && !quoted);

  const createdAtDate = status.createdAt ? new Date(status.createdAt) : null;
  const editedAtDate = editedAt ? new Date(editedAt) : null;
  const createdDateText = createdAtDate && niceDateTime(status.createdAt);
  const editedDateText = editedAtDate && niceDateTime(editedAt);

  const replyModeMenuItems = (
    <StatusReplyMenuItems
      repliesCount={repliesCount}
      tooManyMentions={tooManyMentions}
      mentionsCount={mentionsCount}
      username={username}
      acct={acct}
      replyStatus={replyStatus}
    />
  );

  const StatusMenuItems = (
    <>
      {!isSizeLarge && sameInstance && (
        <>
          <div class="menu-control-group-horizontal status-menu">
            {tooManyMentions ? (
              <SubMenu2
                openTrigger="clickOnly"
                direction="bottom"
                overflow="auto"
                gap={-8}
                shift={8}
                menuClassName="menu-emphasized"
                label={
                  <StatusReplyMenuContent
                    repliesCount={repliesCount}
                    tooManyMentions={tooManyMentions}
                  />
                }
              >
                {replyModeMenuItems}
              </SubMenu2>
            ) : (
              <MenuItem
                onClick={(e) => {
                  haptics.trigger('light');
                  replyStatus(e);
                }}
              >
                <StatusReplyMenuContent
                  repliesCount={repliesCount}
                  tooManyMentions={tooManyMentions}
                />
              </MenuItem>
            )}
            <StatusBoostMenuItem
              status={status}
              canBoost={canBoost}
              canQuote={canQuote}
              quoteDisabled={quoteDisabled}
              quoteText={quoteText}
              quoteMetaText={quoteMetaText}
              reblogged={reblogged}
              reblogsCount={reblogsCount}
              quotesCount={quotesCount}
              username={username}
              acct={acct}
              menuFooter={menuFooter}
              confirmBoostStatus={confirmBoostStatus}
            />
            <MenuItem
              onClick={favouriteStatusNotify}
              className={`menu-favourite ${favourited ? 'checked' : ''}`}
            >
              <Icon icon="heart" />
              <span>
                {favouritesCount > 0
                  ? shortenNumber(favouritesCount)
                  : favourited
                    ? t`Unlike`
                    : t`Like`}
              </span>
            </MenuItem>
            {supports('@mastodon/post-bookmark') && (
              <MenuItem
                onClick={bookmarkStatusNotify}
                className={`menu-bookmark ${bookmarked ? 'checked' : ''}`}
              >
                <Icon icon="bookmark" />
                <span>{bookmarked ? t`Unbookmark` : t`Bookmark`}</span>
              </MenuItem>
            )}
          </div>
        </>
      )}
      {!isSizeLarge && sameInstance && (isSizeLarge || showActionsBar) && (
        <div class="menu-divider" />
      )}
      {(isSizeLarge || showActionsBar) && (
        <StatusReactionMenuItem
          fetchBoostedLikedByAccounts={fetchBoostedLikedByAccounts}
          instance={instance}
          postID={sKey}
          setShowQuotes={setShowQuotes}
          setShowQuoteChain={setShowQuoteChain}
          hasQuote={supportsNativeQuote()}
          hasQuoteChain={!!status.quote?.quotedStatus?.quote}
        />
      )}
      {(isSizeLarge ||
        (!mediaFirst &&
          (enableTranslate || !language || differentLanguage))) && (
        <div class="menu-divider" />
      )}
      {!mediaFirst && (enableTranslate || !language || differentLanguage) && (
        <StatusTranslateMenuItem
          status={status}
          id={id}
          instance={instance}
          language={language}
          enableTranslate={enableTranslate}
          forceTranslate={forceTranslate}
          setForceTranslate={setForceTranslate}
        />
      )}
      {isSizeLarge && (
        <MenuItem
          onClick={() => {
            try {
              const postText = getPostText(status, {
                hideInlineQuote: supportsNativeQuote(),
                htmlTextOpts: {
                  truncateLinks: false,
                },
              });
              navigator.clipboard.writeText(postText);
              showToast(t`Post text copied`);
            } catch (e) {
              console.error(e);
              showToast(t`Unable to copy post text`);
            }
          }}
        >
          <Icon icon="clipboard" />
          <span>
            <Trans>Copy post text</Trans>
          </span>
        </MenuItem>
      )}
      {((!isSizeLarge && sameInstance) ||
        enableTranslate ||
        !language ||
        differentLanguage) && <div class="menu-divider" />}
      {!isSizeLarge && (
        <>
          <MenuLink
            to={instance ? `/${instance}/s/${id}` : `/s/${id}`}
            onClick={(e) => {
              onStatusLinkClick(e, status);
            }}
          >
            <Icon icon="arrows-right" />
            <small>
              <Trans>
                View post by{' '}
                <span class="bidi-isolate">@{username || acct}</span>
              </Trans>
              <br />
              <span class="more-insignificant">
                {_(visibilityText[visibility])} • {createdDateText}
              </span>
            </small>
          </MenuLink>
        </>
      )}
      {!!editedAt && (
        <>
          <MenuItem
            onClick={() => {
              showEdited(id);
            }}
          >
            <Icon icon="history" />
            <small>
              <Trans>Show Edit History</Trans>
              <br />
              <span class="more-insignificant">
                <Trans>Edited: {editedDateText}</Trans>
              </span>
            </small>
          </MenuItem>
        </>
      )}
      <StatusShareMenuItem
        url={url}
        isPublic={isPublic}
        isSizeLarge={isSizeLarge}
        setShowEmbed={setShowEmbed}
      />
      {authenticated && (
        <>
          {(isSelf || mentionSelf) && <div class="menu-divider" />}
          {(isSelf || mentionSelf) && (
            <StatusModerationMenuItems
              status={status}
              instance={instance}
              id={id}
              username={username}
              acct={acct}
              visibility={visibility}
              muted={muted}
              pinned={pinned}
              isSizeLarge={isSizeLarge}
              postQuoteApprovalPolicy={postQuoteApprovalPolicy}
              setShowQuoteSettings={setShowQuoteSettings}
            />
          )}
          {!isSelf && isSizeLarge && (
            <>
              <div class="menu-divider" />
              <StatusReportMenuItems
                status={status}
                instance={instance}
                username={username}
                acct={acct}
                isQuotingMyPost={isQuotingMyPost}
              />
            </>
          )}
        </>
      )}
    </>
  );

  // Only iOS/iPadOS browsers don't support contextmenu
  const bindLongPressContext = useLongPress(
    isIOS && showContextMenu
      ? (e) => {
          if (e.pointerType === 'mouse') return;

          const { clientX, clientY } = e.touches?.[0] || e;
          const link = e.target.closest('a');
          if (
            link &&
            !link.getAttribute('href').startsWith('#')
          )
            return;
          e.preventDefault();
          setContextMenuProps({
            anchorPoint: {
              x: clientX,
              y: clientY,
            },
            direction: 'right',
          });
          setIsContextMenuOpen(true);
        }
      : null,
    {
      threshold: 600,
      captureEvent: true,
      detect: 'touch',
      cancelOnMovement: 2,
    },
  );

  return {
    StatusMenuItems,
    replyModeMenuItems,
    contextMenuRef,
    isContextMenuOpen,
    contextMenuProps,
    showContextMenu,
    bindLongPressContext: showContextMenu ? bindLongPressContext() : {},
    setIsContextMenuOpen,
    setContextMenuProps,
  };
}
