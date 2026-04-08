import { msg, plural } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { Fragment } from 'preact';

import Avatar from './avatar';
import Icon from './icon';
import Link from './link';
import LazyRender from './lazy-render';
import NameText from './name-text';
import RelativeTime from './relative-time';
import ThreadBadge from './thread-badge';

import { useSnapshot } from 'valtio';
import states from '../utils/states';
import visibilityIconsMap from '../utils/visibility-icons-map';
import visibilityText from '../utils/visibility-text';

import styles from './status-header.module.css';

interface StatusHeaderProps {
  status: any;
  instance: string;
  size?: 's' | 'm' | 'l';
  readOnly?: boolean;
  showReplyParent?: boolean;
  withinContext?: boolean;
  quoted?: boolean;
  previewMode?: boolean;
  onStatusLinkClick?: (e: any) => void;
  isContextMenuOpen?: any;
  contextMenuProps?: any;
  setContextMenuProps: (props: any) => void;
  setIsContextMenuOpen: (open: any) => void;
  sKey: string;
  inReplyToAccount: any;
  inReplyToId: string;
  mentions: any[];
  spoilerText?: string;
  visibility?: string;
  createdAt: string;
  editedAt?: string;
  url?: string;
  isSizeLarge: boolean;
  isThread: boolean;
  showCommentHint: boolean;
  showCommentCount: boolean;
  repliesCount: number;
  _deleted: boolean;
  quoteDomain?: string;
}

export function StatusHeader({
  status,
  instance,
  size = 'm',
  readOnly,
  showReplyParent,
  withinContext,
  quoted,
  previewMode,
  onStatusLinkClick,
  isContextMenuOpen,
  contextMenuProps,
  setContextMenuProps,
  setIsContextMenuOpen,
  sKey,
  inReplyToAccount,
  inReplyToId,
  mentions,
  spoilerText,
  visibility,
  createdAt,
  editedAt,
  url,
  isSizeLarge,
  isThread,
  showCommentHint,
  showCommentCount,
  repliesCount,
  _deleted,
  quoteDomain,
}: StatusHeaderProps) {
  const { _ } = useLingui();

  const {
    account: {
      avatar,
      avatarStatic,
      url: accountURL,
      bot,
    } = {},
    id,
  } = status;

  const snapStates = useSnapshot(states);
  const createdAtDate = new Date(createdAt);

  return (
    <>
      {!!quoteDomain && (
        <div class="status-quote-meta">
          <span class="domain">{quoteDomain}</span>
        </div>
      )}
      {!!(status.account || createdAt) && (
        <div class={styles.meta}>
          <span class={styles.metaName}>
            <NameText
              account={status.account}
              instance={instance}
              showAvatar={size === 's'}
              showAcct={isSizeLarge}
            />
          </span>
          {withinContext && isThread && (
            <ThreadBadge
              showIcon={isSizeLarge}
              index={snapStates.statusThreadNumber[sKey]}
            />
          )}
          {' '}
          {size !== 'l' &&
            (_deleted ? (
              <span class="status-deleted-tag">
                <Trans>Deleted</Trans>
              </span>
            ) : url && !previewMode && !readOnly && !quoted ? (
              <Link
                to={instance ? `/${instance}/s/${id}` : `/s/${id}`}
                onClick={(e) => {
                  if (
                    e.metaKey ||
                    e.ctrlKey ||
                    e.shiftKey ||
                    e.altKey ||
                    e.which === 2
                  ) {
                    return;
                  }
                  e.preventDefault();
                  e.stopPropagation();
                  onStatusLinkClick?.(e, status);
                  setContextMenuProps({
                    anchorRef: {
                      current: e.currentTarget,
                    },
                    align: 'end',
                    direction: 'bottom',
                    gap: 4,
                  });
                  setIsContextMenuOpen(true);
                }}
                class={`time ${
                  isContextMenuOpen && contextMenuProps?.anchorRef
                    ? 'is-open'
                    : ''
                }`}
              >
                {showCommentHint && !showCommentCount ? (
                  <Icon
                    icon="comment2"
                    size="s"
                    alt={plural(repliesCount, {
                      one: '# reply',
                      other: '# replies',
                    })}
                  />
                ) : visibility !== 'public' && visibility !== 'direct' ? (
                  <Icon
                    icon={visibilityIconsMap[visibility]}
                    alt={_(visibilityText[visibility])}
                    size="s"
                  />
                ) : editedAt && size === 's' ? (
                  <Icon icon="pencil" size="s" alt={msg`Edited`} />
                ) : null}{' '}
                <RelativeTime datetime={createdAtDate} format="micro" />
                {!previewMode && !readOnly && (
                  <Icon icon="more2" class="more" alt={msg`More`} />
                )}
              </Link>
            ) : (
              <span class="time">
                {showCommentHint && !showCommentCount ? (
                  <Icon
                    icon="comment2"
                    size="s"
                    alt={plural(repliesCount, {
                      one: '# reply',
                      other: '# replies',
                    })}
                  />
                ) : visibility !== 'public' && visibility !== 'direct' ? (
                  <Icon
                    icon={visibilityIconsMap[visibility]}
                    alt={_(visibilityText[visibility])}
                    size="s"
                  />
                ) : editedAt && size === 's' ? (
                  <Icon icon="pencil" size="s" alt={msg`Edited`} />
                ) : null}{' '}
                <RelativeTime datetime={createdAtDate} format="micro" />
              </span>
            ))}
        </div>
      )}
      {(visibility === 'direct' || !withinContext) && (
        <LazyRender id={sKey} class="pre-content-container">
          {visibility === 'direct' && (
            <>
              <div class="status-direct-badge">
                <Trans>Private mention</Trans>
              </div>{' '}
            </>
          )}
          {!withinContext &&
            (isThread ? (
              <ThreadBadge
                showIcon
                showText
                index={snapStates.statusThreadNumber[sKey]}
              />
            ) : (
              !!inReplyToId &&
              !!inReplyToAccount &&
              (!!spoilerText ||
                !mentions.find((mention) => {
                  return mention.id === inReplyToAccountId;
                })) && (
                <div class="status-reply-badge">
                  <Icon icon="reply" />{' '}
                  <NameText
                    account={inReplyToAccount}
                    instance={instance}
                    short
                  />
                </div>
              )
            ))}
        </LazyRender>
      )}
    </>
  );
}
