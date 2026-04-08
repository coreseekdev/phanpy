import { Trans } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import haptics from '../utils/haptics';
import showCompose from '../utils/show-compose';
import showToast from '../utils/show-toast';
import {
  getPostQuoteApprovalPolicy,
  supportsNativeQuote,
} from '../utils/quote-utils';
import shortenNumber from '../utils/shorten-number';
import supports from '../utils/supports';

import CustomEmoji from './custom-emoji';
import Icon from './icon';
import MenuConfirm from './menu-confirm';
import Menu2 from './menu2';
import StatusButton from './status-button';

import styles from './status-actions.module.css';

const { DEV } = import.meta.env;

interface StatusActionsProps {
  status: any;
  instance: string;
  size?: 's' | 'm' | 'l';
  readOnly?: boolean;
  quoted?: boolean;
  enableCommentHint?: boolean;
  // Handler functions
  replyStatus: (e?: any, replyMode?: string) => void;
  confirmBoostStatus: () => Promise<boolean>;
  favouriteStatus: (e?: any) => Promise<boolean>;
  bookmarkStatus: (e?: any) => Promise<boolean>;
  // State
  authenticated: boolean;
  sameInstance: boolean;
  currentAccount: string;
  isSelf: boolean;
  isPublic: boolean;
  canBoost: boolean;
  canQuote: boolean;
  quoteDisabled: boolean;
  quoteText: string;
  quoteMetaText?: string;
  // Counts
  reblogsCount: number;
  favouritesCount: number;
  quotesCount: number;
  repliesCount: number;
  mentionsCount: number;
  // Flags
  reblogged: boolean;
  favourited: boolean;
  bookmarked: boolean;
  muted: boolean;
  pinned: boolean;
  editedAt: string;
  visibility: string;
  _deleted: boolean;
  tooManyMentions: boolean;
  // Other
  unauthInteractionErrorMessage: string;
  menuFooter: any;
  sKey: string;
  username?: string;
  acct?: string;
  url?: string;
  id: string;
  emojis: any[];
  emojiReactions?: any[];
  isSizeLarge: boolean;
  // Menu items
  replyModeMenuItems?: any;
  StatusMenuItems?: any;
}

export function StatusActions({
  status,
  instance,
  size,
  replyStatus,
  confirmBoostStatus,
  favouriteStatus,
  bookmarkStatus,
  authenticated,
  sameInstance,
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
  sKey,
  username,
  acct,
  url,
  id,
  emojis,
  emojiReactions,
  isSizeLarge,
  replyModeMenuItems,
  StatusMenuItems,
}: StatusActionsProps) {
  const favouriteStatusNotify = async () => {
    haptics.trigger('light');
    try {
      const done = await favouriteStatus();
      if (!isSizeLarge && done) {
        showToast(
          favourited
            ? `Unliked @${username || acct}'s post`
            : `Liked @${username || acct}'s post`,
        );
      }
    } catch (e) {}
  };

  const bookmarkStatusNotify = async () => {
    haptics.trigger('light');
    try {
      const done = await bookmarkStatus();
      if (!isSizeLarge && done) {
        showToast(
          bookmarked
            ? `Unbookmarked @${username || acct}'s post`
            : `Bookmarked @${username || acct}'s post`,
        );
      }
    } catch (e) {}
  };

  if (!isSizeLarge) {
    return null;
  }

  return (
    <>
      {!!emojiReactions?.length && (
        <div class={styles['emoji-reactions']}>
          {emojiReactions.map((emojiReaction) => {
            const { name, count, me, url, staticUrl } = emojiReaction;
            if (url) {
              // Some servers return url and staticUrl
              return (
                <span
                  class={`${styles['emoji-reaction']} tag ${
                    me ? '' : 'insignificant'
                  }`}
                >
                  <CustomEmoji alt={name} url={url} staticUrl={staticUrl} />{' '}
                  {count}
                </span>
              );
            }
            const isShortCode = /^:.+?:$/.test(name);
            if (isShortCode) {
              const emoji = emojis.find(
                (e) =>
                  e.shortcode === name.replace(/^:/, '').replace(/:$/, ''),
              );
              if (emoji) {
                return (
                  <span
                    class={`${styles['emoji-reaction']} tag ${
                      me ? '' : 'insignificant'
                    }`}
                  >
                    <CustomEmoji
                      alt={name}
                      url={emoji.url}
                      staticUrl={emoji.staticUrl}
                    />{' '}
                    {count}
                  </span>
                );
              }
            }
            return (
              <span
                class={`${styles['emoji-reaction']} tag ${
                  me ? '' : 'insignificant'
                }`}
              >
                {name} {count}
              </span>
            );
          })}
        </div>
      )}
      <div class={`${styles.actions} ${_deleted ? styles.disabled : ''}`}>
        <div class={`${styles.action} ${styles['has-count']}`}>
          {tooManyMentions ? (
            <Menu2
              openTrigger="clickOnly"
              direction="bottom"
              overflow="auto"
              gap={-8}
              shift={8}
              menuClassName="menu-emphasized"
              menuButton={
                <StatusButton
                  title="Reply"
                  alt="Comments"
                  class="reply-button"
                  icon="comment"
                  count={repliesCount}
                />
              }
            >
              {replyModeMenuItems}
            </Menu2>
          ) : (
            <StatusButton
              title="Reply"
              alt="Comments"
              class="reply-button"
              icon="comment"
              count={repliesCount}
              onClick={(e) => {
                haptics.trigger('light');
                replyStatus(e);
              }}
            />
          )}
        </div>
        <div
          class={`${styles.action} ${
            canQuote && reblogsCount > 0 && quotesCount > 0
              ? styles['has-counts']
              : styles['has-count']
          }`}
        >
          <MenuConfirm
            disabled={!canBoost}
            onClick={() => {
              haptics.trigger('light');
              return confirmBoostStatus();
            }}
            confirmLabel={
              <>
                <Icon icon="rocket" />
                <span class="menu-grow">
                  {reblogged ? 'Unboost' : 'Boost'}
                </span>
                {reblogsCount > 0 && (
                  <small class="more-insignificant">
                    {shortenNumber(reblogsCount)}
                  </small>
                )}
              </>
            }
            menuExtras={
              <>
                {supportsNativeQuote() && (
                  <MenuItem
                    disabled={quoteDisabled}
                    onClick={() => {
                      showCompose({
                        quoteStatus: status,
                      });
                    }}
                  >
                    <Icon icon="quote" />
                    {quoteMetaText ? (
                      <small>
                        {quoteText}
                        <br />
                        {quoteMetaText}
                      </small>
                    ) : (
                      <span class="menu-grow">{quoteText}</span>
                    )}
                    {quotesCount > 0 && (
                      <small class="more-insignificant">
                        {shortenNumber(quotesCount)}
                      </small>
                    )}
                  </MenuItem>
                )}
                {(DEV || !supportsNativeQuote()) && (
                  <MenuItem
                    onClick={() => {
                      showCompose({
                        draftStatus: {
                          status: `\n${url}`,
                        },
                      });
                    }}
                  >
                    <Icon icon="quote" />
                    <span>
                      <Trans>Quote with link</Trans>
                    </span>
                    {supportsNativeQuote() && DEV && (
                      <small class="tag collapsed">DEV</small>
                    )}
                  </MenuItem>
                )}
              </>
            }
            menuFooter={menuFooter}
          >
            <StatusButton
              checked={reblogged}
              title={[
                canQuote ? 'Boost/Quote…' : 'Boost…',
                'Unboost',
              ]}
              alt={['Boost', 'Boosted']}
              class="reblog-button"
              icon={
                reblogsCount <= 0 && quotesCount > 0 ? 'quote' : 'rocket'
              }
              count={reblogsCount}
              extraCount={quotesCount}
              disabled={!canBoost}
            />
          </MenuConfirm>
        </div>
        <div class={`${styles.action} ${styles['has-count']}`}>
          <StatusButton
            checked={favourited}
            title={['Like', 'Unlike']}
            alt={['Like', 'Liked']}
            class="favourite-button"
            icon="heart"
            count={favouritesCount}
            onClick={(e) => {
              haptics.trigger('light');
              favouriteStatus(e);
            }}
          />
        </div>
        {supports('@mastodon/post-bookmark') && (
          <div class={styles.action}>
            <StatusButton
              checked={bookmarked}
              title={['Bookmark', 'Unbookmark']}
              alt={['Bookmark', 'Bookmarked']}
              class="bookmark-button"
              icon="bookmark"
              onClick={(e) => {
                haptics.trigger('light');
                bookmarkStatus(e);
              }}
            />
          </div>
        )}
        <Menu2
          portal={{
            target:
              document.querySelector('.status-deck') || document.body,
          }}
          align="end"
          gap={4}
          overflow="auto"
          viewScroll="close"
          menuButton={
            <div class={styles.action}>
              <button
                type="button"
                title="More"
                class="plain more-button"
              >
                <Icon icon="more2" size="l" alt="More" />
              </button>
            </div>
          }
        >
          {StatusMenuItems}{' '}
        </Menu2>
      </div>
    </>
  );
}
