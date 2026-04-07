import styles from './quote-suggestion.module.css';

import { Trans } from '@lingui/react/macro';

import Status from './status';

interface QuoteSuggestionProps {
  quoteSuggestion?: {
    url: string;
    status: any;
    instance?: string;
  } | null;
  hasCurrentQuoteStatus?: boolean;
  onAccept?: () => void;
  onCancel?: () => void;
}

export default function QuoteSuggestion({
  quoteSuggestion,
  hasCurrentQuoteStatus,
  onAccept,
  onCancel,
}: QuoteSuggestionProps) {
  if (!quoteSuggestion) return null;

  return (
    <div class={styles['quote-suggestion']}>
      <div class={styles['quote-suggestion-header']}>
        <b>
          <Trans>Turn link into a quote?</Trans>
        </b>
        <div class={styles['quote-suggestion-url']}>{quoteSuggestion.url}</div>
      </div>
      <div class={styles['quote-status']}>
        <Status
          status={quoteSuggestion.status}
          instance={quoteSuggestion.instance}
          size="s"
          readOnly
        />
      </div>
      <div class={styles['quote-suggestion-actions']}>
        <span class="spacer" />
        <button type="button" class="plain" onClick={onCancel}>
          {hasCurrentQuoteStatus ? (
            <Trans>Cancel</Trans>
          ) : (
            <Trans>Keep as link</Trans>
          )}
        </button>
        <button type="button" class="plain6" onClick={onAccept}>
          {hasCurrentQuoteStatus ? (
            <Trans>Replace current quote</Trans>
          ) : (
            <Trans>Turn into quote</Trans>
          )}
        </button>
      </div>
    </div>
  );
}
