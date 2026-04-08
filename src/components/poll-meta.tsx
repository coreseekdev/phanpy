import { Plural, Trans, useLingui } from '@lingui/react/macro';

import Icon from './icon';
import RelativeTime from './relative-time';
import shortenNumber from '../utils/shorten-number';

interface PollMetaProps {
  votesCount: number;
  votersCount?: number;
  options: any[];
  expired: boolean;
  expiresAtDate: Date | null;
  voted: boolean;
  readOnly: boolean;
  optionsHaveVoteCounts: boolean;
  showResults: boolean;
  showPollInfo: boolean;
  uiState: string;
  onToggleResults: () => void;
  onRefresh: () => void;
}

export default function PollMeta({
  votesCount,
  votersCount,
  options,
  expired,
  expiresAtDate,
  voted,
  readOnly,
  optionsHaveVoteCounts,
  showResults,
  showPollInfo,
  uiState,
  onToggleResults,
  onRefresh,
}: PollMetaProps) {
  const { t } = useLingui();

  return (
    <p class="poll-meta">
      <span class="spacer">
        {(expired || voted) && showPollInfo && (
          <>
            <span class="ib">
              <Plural
                value={options.length}
                one={`# choice`}
                other={`# choices`}
              />
            </span>{' '}
            &bull;{' '}
          </>
        )}
        <span class="ib">
          <Plural
            value={votesCount}
            one={
              <Trans>
                <span title={votesCount}>{shortenNumber(votesCount)}</span>{' '}
                vote
              </Trans>
            }
            other={
              <Trans>
                <span title={votesCount}>{shortenNumber(votesCount)}</span>{' '}
                votes
              </Trans>
            }
          />
        </span>
        {!!votersCount && votersCount !== votesCount && (
          <>
            {' '}
            &bull;{' '}
            <span class="ib">
              <Plural
                value={votersCount}
                one={
                  <Trans>
                    <span title={votersCount}>{shortenNumber(votersCount)}</span>{' '}
                    voter
                  </Trans>
                }
                other={
                  <Trans>
                    <span title={votersCount}>
                      {shortenNumber(votersCount)}
                    </span>{' '}
                    voters
                  </Trans>
                }
              />
            </span>
          </>
        )}{' '}
        &bull;{' '}
        {expired ? (
          !!expiresAtDate ? (
            <span class="ib">
              <Trans>
                Ended <RelativeTime datetime={expiresAtDate} />
              </Trans>
            </span>
          ) : (
            t`Ended`
          )
        ) : !!expiresAtDate ? (
          <span class="ib">
            <Trans>
              Ending <RelativeTime datetime={expiresAtDate} />
            </Trans>
          </span>
        ) : (
          t`Ending`
        )}
      </span>
      {!voted && !expired && !readOnly && optionsHaveVoteCounts && (
        <button
          type="button"
          class="plain small poll-results-button"
          disabled={uiState === 'loading'}
          onClick={(e: Event) => {
            e.preventDefault();
            onToggleResults();
          }}
          title={showResults ? t`Hide results` : t`Show results`}
        >
          <Icon
            icon={showResults ? 'eye-open' : 'eye-close'}
            alt={showResults ? t`Hide results` : t`Show results`}
          />{' '}
        </button>
      )}
      {!expired && !readOnly && (
        <button
          type="button"
          class="plain small"
          disabled={uiState === 'loading'}
          onClick={(e: Event) => {
            e.preventDefault();
            onRefresh();
          }}
          title={t`Refresh`}
        >
          <Icon icon="refresh" alt={t`Refresh`} />
        </button>
      )}
    </p>
  );
}
