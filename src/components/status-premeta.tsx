import { Trans } from '@lingui/react/macro';
import { Fragment } from 'preact';

import Icon from './icon';
import Link from './link';
import NameText from './name-text';

interface StatusPreMetaProps {
  type: 'reblog' | 'group' | 'followed-tags';
  account?: any;
  instance?: string;
  tags?: string[];
  sKey?: string;
  onMouseEnter?: (e: any) => void;
  children?: any;
}

function StatusPreMeta({
  type,
  account,
  instance,
  tags,
  sKey,
  onMouseEnter,
  children,
}: StatusPreMetaProps) {
  const content = {
    reblog: (
      <Trans>
        <NameText account={account} instance={instance} showAvatar />{' '}
        <span>boosted</span>
      </Trans>
    ),
    group: (
      <>
        <NameText account={account} instance={instance} showAvatar />
      </>
    ),
    'followed-tags': (
      <>
        {tags?.slice(0, 3).map((tag) => (
          <Link
            key={tag}
            to={instance ? `/${instance}/t/${tag}` : `/t/${tag}`}
            class="status-followed-tag-item"
          >
            {tag}
          </Link>
        ))}
      </>
    ),
  };

  const icons = {
    reblog: 'rocket',
    group: 'group',
    'followed-tags': 'hashtag',
  };

  const classes = {
    reblog: 'status-reblog',
    group: 'status-group',
    'followed-tags': 'status-followed-tags',
  };

  return (
    <div
      data-state-post-id={sKey}
      class={classes[type]}
      onMouseEnter={onMouseEnter}
    >
      <div class="status-pre-meta">
        <Icon icon={icons[type]} size="l" alt="" /> {content[type]}
      </div>
      {children}
    </div>
  );
}

export default StatusPreMeta;
