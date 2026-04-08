import { Trans } from '@lingui/react/macro';

interface TimelineErrorProps {
  errorText?: any;
  onRetry: () => void;
}

export default function TimelineError({ errorText, onRetry }: TimelineErrorProps) {
  return (
    <p class="ui-state">
      {errorText}
      <br />
      <br />
      <button type="button" onClick={onRetry}>
        <Trans>Try again</Trans>
      </button>
    </p>
  );
}
