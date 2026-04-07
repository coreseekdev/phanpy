import { Trans } from '@lingui/react/macro';
import { ComponentChildren } from 'preact';

import type { Status } from 'masto';

import Icon from './icon';
import NameText from './name-text';

interface BylineProps {
  authors?: Array<{ account: Status['account'] }>;
  hidden?: boolean;
  children?: ComponentChildren;
}

function Byline({ authors, hidden, children }: BylineProps) {
  if (hidden) return children;
  if (!authors?.[0]?.account?.id) return children;
  const author = authors[0].account;

  return (
    <div class="card-byline">
      {children}
      <div class="card-byline-author">
        <Icon icon="link" size="s" />{' '}
        <small>
          <Trans comment="More from [Author]">
            More from <NameText account={author} showAvatar />
          </Trans>
        </small>
      </div>
    </div>
  );
}

export default Byline;
