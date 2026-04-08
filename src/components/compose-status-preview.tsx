import { Trans } from '@lingui/react/macro';
import { useMemo } from 'preact/hooks';

import Status from './status';
import RTF from '../utils/relative-time-format';

interface StatusPreviewProps {
  status: any;
  currentAccountInfo: any;
  rtf: Intl.RelativeTimeFormat;
  type: 'reply' | 'edit';
}

export function StatusPreview({
  status,
  currentAccountInfo,
  rtf,
  type,
}: StatusPreviewProps) {
  const monthsAgo = useMemo(
    () =>
      !!status?.createdAt &&
      Math.floor(
        (Date.now() - Date.parse(status.createdAt)) /
          (1000 * 60 * 60 * 24 * 30),
      ),
    [status],
  );

  if (type === 'edit') {
    return (
      <details class="status-preview">
        <Status status={status} size="s" previewMode />
        <summary class="status-preview-legend">
          <Trans>Editing source post</Trans>
        </summary>
      </details>
    );
  }

  // type === 'reply'
  return (
    <details class="status-preview" open>
      <Status status={status} size="s" previewMode />
      <summary class="status-preview-legend reply-to">
        {monthsAgo > 0 ? (
          <Trans>
            Replying to @
            {status.account.acct || status.account.username}
            &rsquo;s post (
            <strong>
              {rtf.format(-monthsAgo, 'month')}
            </strong>
            )
          </Trans>
        ) : (
          <Trans>
            Replying to @
            {status.account.acct || status.account.username}
            &rsquo;s post
          </Trans>
        )}
      </summary>
    </details>
  );
}
