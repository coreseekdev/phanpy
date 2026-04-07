import styles from './list-exclusive-badge.module.css';

import { useLingui } from '@lingui/react/macro';
import type { JSX } from 'preact';

import Icon from './icon';

interface ListExclusiveBadgeProps {
  insignificant?: boolean;
}

function ListExclusiveBadge({ insignificant }: ListExclusiveBadgeProps): JSX.Element {
  const { t } = useLingui();
  return (
    <Icon
      icon="filter"
      size="xs"
      class={`${styles['list-exclusive-badge']} ${insignificant ? 'insignificant' : ''}`}
      title={t`Posts on this list are hidden from Home/Following`}
    />
  );
}

export default ListExclusiveBadge;
