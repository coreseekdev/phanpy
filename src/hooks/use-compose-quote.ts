import type { Status } from 'masto';
import { useState } from 'preact/hooks';

export interface UseComposeQuoteProps {
  quoteStatus?: Status;
}

export interface UseComposeQuoteReturn {
  quoteSuggestion: Status | null;
  localQuoteStatus: Status | null;
  quoteCleared: boolean;
  currentQuoteStatus: Status | null;
  canQuote: boolean;
  clearQuote: () => void;
  setQuoteSuggestion: (suggestion: Status | null) => void;
  setLocalQuoteStatus: (status: Status | null) => void;
  setQuoteCleared: (cleared: boolean) => void;
}

export function useComposeQuote({
  quoteStatus,
}: UseComposeQuoteProps = {}): UseComposeQuoteReturn {
  const [quoteSuggestion, setQuoteSuggestion] = useState<Status | null>(null);
  const [localQuoteStatus, setLocalQuoteStatus] = useState<Status | null>(
    quoteStatus || null,
  );
  const [quoteCleared, setQuoteCleared] = useState(false);

  // Current quote status, considering if it was cleared
  const currentQuoteStatus = quoteCleared
    ? null
    : localQuoteStatus || quoteStatus || null;

  // Check if quoting is possible (has a current quote status)
  const canQuote = !!currentQuoteStatus?.id;

  const clearQuote = () => {
    setQuoteCleared(true);
  };

  return {
    quoteSuggestion,
    localQuoteStatus,
    quoteCleared,
    currentQuoteStatus,
    canQuote,
    clearQuote,
    setQuoteSuggestion,
    setLocalQuoteStatus,
    setQuoteCleared,
  };
}
