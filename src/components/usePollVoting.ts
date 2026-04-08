import { useState } from 'preact/hooks';

interface UsePollVotingOptions {
  multiple: boolean;
  votePoll: (choices: number[]) => Promise<void>;
  t: (key: string) => string;
}

interface UsePollVotingReturn {
  selectedOptions: number[] | number | null;
  voteOptionsSelectionCount: number;
  uiState: string;
  setUIState: (state: string) => void;
  handleVote: (e: Event) => Promise<void>;
  handleOptionChange: (index: number, e: Event) => void;
}

/**
 * Hook to manage poll voting state and logic.
 * Handles option selection for single/multiple choice polls and vote submission.
 *
 * @param multiple - Whether the poll allows multiple selections
 * @param votePoll - Function to submit the vote
 * @param t - Translation function
 * @returns Object containing voting state and handlers
 */
export function usePollVoting({
  multiple,
  votePoll,
  t,
}: UsePollVotingOptions): UsePollVotingReturn {
  const [uiState, setUIState] = useState<string>('default');
  const [selectedOptions, setSelectedOptions] = useState<number[] | number | null>(
    multiple ? [] : null,
  );

  const voteOptionsSelectionCount = multiple
    ? (selectedOptions as number[]).length
    : selectedOptions !== null
      ? 1
      : 0;

  const handleVote = async (e: Event) => {
    e.preventDefault();
    const choices = multiple
      ? (selectedOptions as number[])
      : selectedOptions !== null
        ? [selectedOptions as number]
        : [];
    if (!choices.length) return;
    setUIState('loading');
    try {
      await votePoll(choices);
    } catch (err) {
      console.error(err);
      showToast(t`Unable to vote in poll`);
    } finally {
      setUIState('default');
    }
  };

  const handleOptionChange = (index: number, e: Event) => {
    const value = index;
    const target = e.target as HTMLInputElement;
    if (multiple) {
      setSelectedOptions((prev) =>
        target.checked
          ? [...(prev as number[]), value]
          : (prev as number[]).filter((v) => v !== value)
      );
    } else {
      setSelectedOptions(value);
    }
  };

  return {
    selectedOptions,
    voteOptionsSelectionCount,
    uiState,
    setUIState,
    handleVote,
    handleOptionChange,
  };
}

// Import showToast to avoid circular dependency
import showToast from '../utils/show-toast';
