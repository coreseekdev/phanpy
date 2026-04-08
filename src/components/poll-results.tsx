import { i18n } from '@lingui/core';
import { plural } from '@lingui/core/macro';
import { Plural, Trans, useLingui } from '@lingui/react/macro';

import EmojiText from './emoji-text';
import Icon from './icon';

interface PollResultsProps {
  options: any[];
  emojis: any[];
  pollVotesCount: number;
  roundPrecision: number;
  voted: boolean;
  ownVotes: number[];
  visibleOptionsCount: number;
  loadMoreRef: React.RefObject<HTMLDivElement>;
  expired: boolean;
  showPollInfo: boolean;
  uiState: string;
  onHideResults: () => void;
}

export default function PollResults({
  options,
  emojis,
  pollVotesCount,
  roundPrecision,
  voted,
  ownVotes,
  visibleOptionsCount,
  loadMoreRef,
  expired,
  showPollInfo,
  uiState,
  onHideResults,
}: PollResultsProps) {
  const { t } = useLingui();

  return (
    <>
      <div class="poll-options">
        {options.slice(0, visibleOptionsCount).map((option: any, i: number) => {
          const { title, votesCount: optionVotesCount } = option;
          const ratio = pollVotesCount ? optionVotesCount / pollVotesCount : 0;
          const percentage = ratio
            ? ratio.toLocaleString(i18n.locale || undefined, {
                style: 'percent',
                maximumFractionDigits: roundPrecision,
              })
            : '0%';

          const isLeading =
            optionVotesCount > 0 &&
            optionVotesCount === Math.max(...options.map((o: any) => o.votesCount));

          return (
            <div
              key={`${i}-${title}`}
              class={`poll-option poll-result ${isLeading ? 'poll-option-leading' : ''}`}
              style={{
                '--percentage': `${ratio * 100}%`,
              }}
            >
              <div class="poll-option-title">
                <span>
                  <EmojiText text={title} emojis={emojis} />
                </span>
              </div>
              <div
                class="poll-option-votes"
                title={plural(optionVotesCount, {
                  one: `# vote`,
                  other: `# votes`,
                })}
              >
                {voted && ownVotes.includes(i) && (
                  <>
                    <Icon icon="check-circle" alt={t`Voted`} />{' '}
                  </>
                )}
                <span class="poll-option-votes-percentage">{percentage}</span>
              </div>
            </div>
          );
        })}
        {visibleOptionsCount < options.length && (
          <div ref={loadMoreRef} style={{ minHeight: '1em' }} />
        )}
      </div>
      {!expired && !voted && (
        <div class="poll-actions">
          <button
            class="poll-hide-results-button plain2"
            disabled={uiState === 'loading'}
            onClick={(e: Event) => {
              e.preventDefault();
              onHideResults();
            }}
          >
            <Icon icon="arrow-left" size="s" /> <Trans>Hide results</Trans>
          </button>{' '}
          <div class="poll-info">
            {showPollInfo && (
              <small class="insignificant">
                <Plural
                  value={options.length}
                  one={`# choice`}
                  other={`# choices`}
                />
              </small>
            )}
          </div>
        </div>
      )}
    </>
  );
}
