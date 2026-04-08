import styles from './account-stats.module.css';

import type { Account } from 'masto';
import { plural } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { useState } from 'preact/hooks';

import { api } from '../utils/api';
import niceDateTime from '../utils/nice-date-time';
import pmem from '../utils/pmem';
import shortenNumber from '../utils/shorten-number';
import { supportsNativeQuote } from '../utils/quote-utils';
import states from '../utils/states';

import Avatar from './avatar';

const ACCOUNT_INFO_MAX_AGE = 1000 * 60 * 10; // 10 mins

interface PostingStats {
  total: number;
  originals: number;
  replies: number;
  boosts: number;
  quotes: number;
  daysSinceLastPost?: number;
}

async function fetchPostingStats(accountID: string, masto: ReturnType<typeof api>['masto']): Promise<PostingStats> {
  const fetchStatuses = masto.v1.accounts
    .$select(accountID)
    .statuses.list({
      limit: 20,
    })
    .values()
    .next();

  const { value: statuses } = await fetchStatuses;
  console.log('fetched statuses', statuses);
  const stats: PostingStats = {
    total: statuses.length,
    originals: 0,
    replies: 0,
    boosts: 0,
    quotes: 0,
  };
  // Categories statuses by type
  // - Original posts (not replies to others)
  // - Threads (self-replies + 1st original post)
  // - Boosts (reblogs)
  // - Replies (not-self replies)
  // - Quotes
  statuses.forEach((status) => {
    if (status.reblog) {
      stats.boosts++;
    } else if (
      !!status.inReplyToId &&
      status.inReplyToAccountId !== status.account.id // Not self-reply
    ) {
      stats.replies++;
    } else if (
      supportsNativeQuote() &&
      (status.quote?.id || status.quote?.quotedStatus?.id)
    ) {
      stats.quotes++;
    } else {
      stats.originals++;
    }
  });

  // Count days since last post
  if (statuses.length) {
    stats.daysSinceLastPost = Math.ceil(
      (Date.now() - Date.parse(statuses[statuses.length - 1].createdAt)) /
        86400000,
    );
  }

  console.log('posting stats', stats);
  return stats;
}
const memFetchPostingStats = pmem(fetchPostingStats, {
  expires: ACCOUNT_INFO_MAX_AGE,
});

interface AccountStatsProps {
  account: Account;
  instance: string;
  authenticated?: boolean;
  standalone?: boolean;
  fetchFollowers: (firstLoad: boolean) => Promise<{ value?: Account[]; done?: boolean }>;
  fetchFollowing: (firstLoad: boolean) => Promise<{ value?: Account[]; done?: boolean }>;
  isSelf: boolean;
  familiarFollowers: Account[];
}

export default function AccountStats({
  account,
  instance,
  authenticated,
  standalone,
  fetchFollowers,
  fetchFollowing,
  isSelf,
  familiarFollowers,
}: AccountStatsProps) {
  const { i18n, t } = useLingui();
  const { masto } = api({
    instance,
  });

  const {
    followersCount,
    followingCount,
    statusesCount,
    createdAt,
    hideCollections,
    id,
    moved,
  } = account;

  const accountLink = instance ? `/${instance}/a/${id}` : `/a/${id}`;

  const [postingStats, setPostingStats] = useState<PostingStats | undefined>();
  const [postingStatsUIState, setPostingStatsUIState] = useState('default');
  const hasPostingStats = !!postingStats?.total;

  const renderPostingStats = async () => {
    if (!id) return;
    setPostingStatsUIState('loading');
    try {
      const stats = await memFetchPostingStats(id, masto);
      setPostingStats(stats);
      setPostingStatsUIState('default');
    } catch (e) {
      console.error(e);
      setPostingStatsUIState('error');
    }
  };

  return (
    <>
      <div class={styles.stats}>
        <div
          tabIndex={0}
          onClick={() => {
            setTimeout(() => {
              states.showGenericAccounts = {
                id: 'followers',
                heading: t`Followers`,
                fetchAccounts: fetchFollowers,
                instance,
                excludeRelationshipAttrs: isSelf
                  ? ['followedBy']
                  : [],
                blankCopy: hideCollections
                  ? t`This user has chosen to not make this information available.`
                  : undefined,
              };
            }, 0);
          }}
        >
          {!!familiarFollowers.length && (
            <span class="shazam-container-horizontal">
              <span class={`shazam-container-inner ${styles['stats-avatars-bunch']}`}>
                {familiarFollowers.map((follower) => (
                  <Avatar
                    url={follower.avatarStatic}
                    size="s"
                    alt={`${follower.displayName} @${follower.acct}`}
                    squircle={follower?.bot}
                  />
                ))}
              </span>
            </span>
          )}
          <plural
            value={followersCount}
            one={
              <Trans>
                <span title={followersCount}>
                  {shortenNumber(followersCount)}
                </span>{' '}
                Follower
              </Trans>
            }
            other={
              <Trans>
                <span title={followersCount}>
                  {shortenNumber(followersCount)}
                </span>{' '}
                Followers
              </Trans>
            }
          />
        </div>
        <div
          class="insignificant"
          tabIndex={0}
          onClick={() => {
            setTimeout(() => {
              states.showGenericAccounts = {
                heading: t({
                  id: 'following.stats',
                  message: 'Following',
                }),
                fetchAccounts: fetchFollowing,
                instance,
                excludeRelationshipAttrs: isSelf
                  ? ['following']
                  : [],
                blankCopy: hideCollections
                  ? t`This user has chosen to not make this information available.`
                  : undefined,
              };
            }, 0);
          }}
        >
          <plural
            value={followingCount}
            other={
              <Trans>
                <span title={followingCount}>
                  {shortenNumber(followingCount)}
                </span>{' '}
                Following
              </Trans>
            }
          />
          <br />
        </div>
        <div class="insignificant">
          <plural
            value={statusesCount}
            one={
              <Trans>
                <span title={statusesCount}>
                  {shortenNumber(statusesCount)}
                </span>{' '}
                Post
              </Trans>
            }
            other={
              <Trans>
                <span title={statusesCount}>
                  {shortenNumber(statusesCount)}
                </span>{' '}
                Posts
              </Trans>
            }
          />
        </div>
        {!!createdAt && (
          <div class="insignificant">
            <Trans>
              Joined{' '}
              <time datetime={createdAt}>
                {niceDateTime(createdAt, {
                  hideTime: true,
                })}
              </time>
            </Trans>
          </div>
        )}
      </div>
      {!!postingStats && (
        <div
          class={styles['account-metadata-box']}
          onClick={
            import.meta.env.DEV && standalone
              ? () => {
                  setPostingStats(undefined);
                }
              : undefined
          }
        >
          <div class="shazam-container">
            <div class="shazam-container-inner">
              {hasPostingStats ? (
                <div
                  class={styles['posting-stats']}
                  title={
                    supportsNativeQuote()
                      ? t`${(
                          postingStats.originals / postingStats.total
                        ).toLocaleString(i18n.locale || undefined, {
                          style: 'percent',
                        })} original posts, ${(
                          postingStats.replies / postingStats.total
                        ).toLocaleString(i18n.locale || undefined, {
                          style: 'percent',
                        })} replies, ${(
                          postingStats.quotes / postingStats.total
                        ).toLocaleString(i18n.locale || undefined, {
                          style: 'percent',
                        })} quotes, ${(
                          postingStats.boosts / postingStats.total
                        ).toLocaleString(i18n.locale || undefined, {
                          style: 'percent',
                        })} boosts`
                      : t`${(
                          postingStats.originals / postingStats.total
                        ).toLocaleString(i18n.locale || undefined, {
                          style: 'percent',
                        })} original posts, ${(
                          postingStats.replies / postingStats.total
                        ).toLocaleString(i18n.locale || undefined, {
                          style: 'percent',
                        })} replies, ${(
                          postingStats.boosts / postingStats.total
                        ).toLocaleString(i18n.locale || undefined, {
                          style: 'percent',
                        })} boosts`
                  }
                >
                  <div>
                    {postingStats.daysSinceLastPost !== undefined && postingStats.daysSinceLastPost < 365
                      ? plural(postingStats.total, {
                          one: plural(
                            postingStats.daysSinceLastPost,
                            {
                              one: `Last 1 post in the past 1 day`,
                              other: `Last 1 post in the past ${postingStats.daysSinceLastPost} days`,
                            },
                          ),
                          other: plural(
                            postingStats.daysSinceLastPost,
                            {
                              one: `Last ${postingStats.total} posts in the past 1 day`,
                              other: `Last ${postingStats.total} posts in the past ${postingStats.daysSinceLastPost} days`,
                            },
                          ),
                        })
                      : plural(postingStats.total, {
                          one: 'Last 1 post in the past year(s)',
                          other: `Last ${postingStats.total} posts in the past year(s)`,
                        })}
                  </div>
                  <div class={styles['posting-stats-bar']}>
                    {postingStats.originals > 0 && (
                      <div
                        class={`${styles['posting-stats-bar-section']} ${styles['posting-stats-bar-originals']}`}
                        style={{
                          '--percentage': `${
                            (postingStats.originals /
                              postingStats.total) *
                            100
                          }%`,
                        }}
                      />
                    )}
                    {postingStats.replies > 0 && (
                      <div
                        class={`${styles['posting-stats-bar-section']} ${styles['posting-stats-bar-replies']}`}
                        style={{
                          '--percentage': `${
                            (postingStats.replies /
                              postingStats.total) *
                            100
                          }%`,
                        }}
                      />
                    )}
                    {postingStats.quotes > 0 && (
                      <div
                        class={`${styles['posting-stats-bar-section']} ${styles['posting-stats-bar-quotes']}`}
                        style={{
                          '--percentage': `${
                            (postingStats.quotes /
                              postingStats.total) *
                            100
                          }%`,
                        }}
                      />
                    )}
                    {postingStats.boosts > 0 && (
                      <div
                        class={`${styles['posting-stats-bar-section']} ${styles['posting-stats-bar-boosts']}`}
                        style={{
                          '--percentage': `${
                            (postingStats.boosts /
                              postingStats.total) *
                            100
                          }%`,
                        }}
                      />
                    )}
                  </div>
                  <div class={styles['posting-stats-legends']}>
                    <span class="ib">
                      <span class={`${styles['posting-stats-legend-item']} ${styles['posting-stats-bar-originals']}`} />{' '}
                      <Trans>Original</Trans>
                    </span>{' '}
                    <span class="ib">
                      <span class={`${styles['posting-stats-legend-item']} ${styles['posting-stats-bar-replies']}`} />{' '}
                      <Trans>Replies</Trans>
                    </span>{' '}
                    {supportsNativeQuote() && (
                      <span class="ib">
                        <span class={`${styles['posting-stats-legend-item']} ${styles['posting-stats-bar-quotes']}`} />{' '}
                        <Trans>Quotes</Trans>
                      </span>
                    )}
                    <span class="ib">
                      <span class={`${styles['posting-stats-legend-item']} ${styles['posting-stats-bar-boosts']}`} />{' '}
                      <Trans>Boosts</Trans>
                    </span>
                  </div>
                </div>
              ) : (
                <div class={styles['posting-stats']}>
                  <Trans>Post stats unavailable.</Trans>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {!moved && (
        <div class={styles['account-metadata-box']}>
          <div
            class="shazam-container no-animation"
            hidden={!!postingStats}
          >
            <div class="shazam-container-inner">
              <button
                type="button"
                class={styles['posting-stats-button']}
                disabled={postingStatsUIState === 'loading'}
                onClick={() => {
                  renderPostingStats();
                }}
              >
                <div
                  class={`${styles['posting-stats-icon']} ${
                    postingStatsUIState === 'loading' ? styles.loading : ''
                  }`}
                />
                <Trans>View post stats</Trans>{' '}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
