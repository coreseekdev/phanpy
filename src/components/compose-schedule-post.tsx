import { Trans } from '@lingui/react/macro';

import Icon from './icon';
import ScheduledAtField, { getLocalTimezoneName } from './ScheduledAtField';

interface SchedulePostSectionProps {
  scheduledAt: Date | null;
  setScheduledAt: (date: Date | null) => void;
  focusLastFocusedField: () => void;
}

export function SchedulePostSection({
  scheduledAt,
  setScheduledAt,
  focusLastFocusedField,
}: SchedulePostSectionProps) {
  if (!scheduledAt) return null;

  return (
    <div class="toolbar scheduled-at">
      <span>
        <label>
          <Trans>
            Posting on{' '}
            <ScheduledAtField
              scheduledAt={scheduledAt}
              setScheduledAt={setScheduledAt}
            />
          </Trans>
        </label>{' '}
        <small class="tag insignificant">
          {getLocalTimezoneName()}
        </small>
      </span>
      <button
        type="button"
        class="plain4 close-button small"
        onClick={() => {
          setScheduledAt(null);
          focusLastFocusedField();
        }}
      >
        <Icon icon="x" alt="Cancel" />
      </button>
    </div>
  );
}
