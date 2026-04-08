import { Plural, Trans, useLingui } from '@lingui/react/macro';
import { useState } from 'preact/hooks';

import haptics from '../utils/haptics';
import useTruncated from '../utils/useTruncated';

import EmojiText from './emoji-text';
import PollMeta from './poll-meta';
import PollResults from './poll-results';
import { usePollOptions } from './usePollOptions';
import { usePollVoting } from './usePollVoting';
import { calculatePollVotesCount, calculateRoundPrecision } from './poll-utils';

const POLL_OPTIONS_BATCH_SIZE = 40;

interface PollProps {
  poll: any;
  lang?: string;
  readOnly?: boolean;
  refresh?: () => Promise<void>;
  votePoll?: (choices: number[]) => Promise<void>;
}

export default function Poll({
  poll,
  lang,
  readOnly,
  refresh = () => Promise.resolve(),
  votePoll = () => Promise.resolve(),
}: PollProps) {
  const { t } = useLingui();
  const {
    expired,
    expiresAt,
    id,
    multiple,
    options,
    ownVotes,
    voted,
    votersCount,
    votesCount = 0,
    emojis,
  } = poll;
  const expiresAtDate = !!expiresAt && new Date(expiresAt);

  const pollVotesCount = calculatePollVotesCount({
    multiple,
    votersCount,
    votesCount,
  });
  const roundPrecision = calculateRoundPrecision(pollVotesCount);

  const [showResults, setShowResults] = useState(false);
  const optionsHaveVoteCounts = options.every((o: any) => o.votesCount !== null);

  const resultsView =
    (showResults && optionsHaveVoteCounts) || voted || expired;

  const { visibleOptionsCount, loadMoreRef } = usePollOptions({
    options,
    resultsView,
  });

  const {
    selectedOptions,
    voteOptionsSelectionCount,
    uiState: votingState,
    setUIState: setVotingState,
    handleVote,
    handleOptionChange,
  } = usePollVoting({
    multiple,
    votePoll,
    t,
  });

  const [showPollInfo, setShowPollInfo] = useState(false);
  const ref = useTruncated({
    onTruncated: setShowPollInfo,
  });

  return (
    <div
      lang={lang}
      dir="auto"
      class={`poll ${readOnly ? 'read-only' : ''} ${
        votingState === 'loading' ? 'loading' : ''
      }`}
    >
      {resultsView ? (
        <PollResults
          options={options}
          emojis={emojis}
          pollVotesCount={pollVotesCount}
          roundPrecision={roundPrecision}
          voted={voted}
          ownVotes={ownVotes}
          visibleOptionsCount={visibleOptionsCount}
          loadMoreRef={loadMoreRef}
          expired={expired}
          showPollInfo={showPollInfo}
          uiState={uiState}
          onHideResults={() => setShowResults(false)}
        />
      ) : (
        <form onSubmit={handleVote}>
          <div class="poll-options" ref={ref}>
            {options.slice(0, visibleOptionsCount).map((option: any, i: number) => {
              const { title } = option;
              const isSelected = multiple
                ? (selectedOptions as number[]).includes(i)
                : selectedOptions === i;
              return (
                <div class="poll-option" key={`${i}-${title}`}>
                  <label class="poll-label">
                    <input
                      type={multiple ? 'checkbox' : 'radio'}
                      name="poll"
                      value={i}
                      disabled={uiState === 'loading'}
                      readOnly={readOnly}
                      checked={isSelected}
                      onChange={(e: Event) => {
                        handleOptionChange(i, e);
                      }}
                    />
                    <span class="poll-option-title">
                      <EmojiText text={title} emojis={emojis} />
                    </span>
                  </label>
                </div>
              );
            })}
            {visibleOptionsCount < options.length && (
              <div ref={loadMoreRef} style={{ minHeight: '1em' }} />
            )}
          </div>
          <div class="poll-actions">
            <button
              class="poll-vote-button"
              type="submit"
              disabled={
                readOnly ||
                uiState === 'loading' ||
                voteOptionsSelectionCount === 0
              }
              onClick={() => haptics.trigger('medium')}
            >
              <Trans>Vote</Trans>
            </button>{' '}
            <div class="poll-info">
              {showPollInfo &&
                (multiple && voteOptionsSelectionCount > 0 ? (
                  <small>
                    {voteOptionsSelectionCount}{' '}
                    <span class="insignificant">/ {options.length}</span>
                  </small>
                ) : (
                  <small class="insignificant">
                    <Plural
                      value={options.length}
                      one={`# choice`}
                      other={`# choices`}
                    />
                  </small>
                ))}
            </div>
          </div>
        </form>
      )}
      <PollMeta
        votesCount={votesCount}
        votersCount={votersCount}
        options={options}
        expired={expired}
        expiresAtDate={expiresAtDate}
        voted={voted}
        readOnly={readOnly}
        optionsHaveVoteCounts={optionsHaveVoteCounts}
        showResults={showResults}
        showPollInfo={showPollInfo}
        uiState={uiState}
        onToggleResults={() => setShowResults(!showResults)}
        onRefresh={async () => {
          setUIState('loading');
          try {
            await refresh();
          } finally {
            setUIState('default');
          }
        }}
      />
    </div>
  );
}
