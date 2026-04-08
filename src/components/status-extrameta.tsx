import { Trans, useLingui } from '@lingui/react/macro';
import { memo } from 'preact/compat';

import Icon from './icon';
import RelativeTime from './relative-time';
import niceDateTime from '../utils/nice-date-time';
import visibilityIconsMap from '../utils/visibility-icons-map';
import visibilityText from '../utils/visibility-text';

interface StatusExtraMetaProps {
  status: any;
  visibility?: string;
  createdAt: string;
  editedAt?: string;
  url?: string;
  _deleted?: boolean;
  onEditedClick?: (id: string) => void;
}

function StatusExtraMeta({
  status,
  visibility,
  createdAt,
  editedAt,
  url,
  _deleted,
  onEditedClick,
}: StatusExtraMetaProps) {
  const { _ } = useLingui();

  const createdAtDate = new Date(createdAt);
  const editedAtDate = new Date(editedAt);
  const createdDateText = createdAt && niceDateTime(createdAtDate);
  const editedDateText = editedAt && niceDateTime(editedAtDate);

  return (
    <div class="extra-meta">
      {_deleted ? (
        <span class="status-deleted-tag">
          <Trans>Deleted</Trans>
        </span>
      ) : (
        <>
          <Icon icon={visibilityIconsMap[visibility]} alt="" />{' '}
          <span>{_(visibilityText[visibility])}</span> &bull;{' '}
          <a href={url} target="_blank" rel="noopener">
            {
              // within a day
              Date.now() - createdAtDate.getTime() < 86400000 && (
                <>
                  <RelativeTime datetime={createdAtDate} format="micro" />{' '}
                  ‒{' '}
                </>
              )
            }
            {!!createdAt && (
              <time
                class="created"
                datetime={createdAtDate.toISOString()}
                title={createdAtDate.toLocaleString()}
              >
                {createdDateText}
              </time>
            )}
          </a>
          {editedAt && (
            <span class="edited-container">
              {' '}
              &bull; <Icon icon="pencil" alt="Edited" />{' '}
              <time
                tabIndex={0}
                class="edited"
                datetime={editedAtDate.toISOString()}
                onClick={() => {
                  onEditedClick?.(status.id);
                }}
              >
                {editedDateText}
              </time>
            </span>
          )}
        </>
      )}
    </div>
  );
}

export default memo(StatusExtraMeta);
