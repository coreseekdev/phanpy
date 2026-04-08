/**
 * Calculate the rounding precision for poll vote percentages based on vote count.
 * Higher vote counts need more decimal precision to avoid misleading displays.
 *
 * @param votesCount - The total number of votes in the poll
 * @returns The number of decimal places to use (0, 1, or 2)
 */
export function calculateRoundPrecision(votesCount: number): number {
  if (votesCount <= 1000) {
    return 0;
  } else if (votesCount <= 10000) {
    return 1;
  } else {
    return 2;
  }
}

/**
 * Calculate the total number of votes to display for a poll.
 * For multiple-choice polls, prefer votersCount, otherwise use votesCount.
 *
 * @param poll - The poll object
 * @returns The calculated vote count to display
 */
export function calculatePollVotesCount(poll: {
  multiple: boolean;
  votersCount?: number;
  votesCount?: number;
}): number {
  const { multiple, votersCount, votesCount = 0 } = poll;
  return multiple ? (votersCount || votesCount) : votesCount;
}
