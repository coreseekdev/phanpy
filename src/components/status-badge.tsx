import { useLingui } from '@lingui/react/macro';
import { memo } from 'preact/compat';

import Icon from './icon';

interface StatusBadgeProps {
  reblogged?: boolean;
  favourited?: boolean;
  bookmarked?: boolean;
  pinned?: boolean;
}

function StatusBadge({
  reblogged,
  favourited,
  bookmarked,
  pinned,
}: StatusBadgeProps) {
  const { t } = useLingui();

  return (
    <div class="status-badge">
      {reblogged && (
        <Icon class="reblog" icon="rocket" size="s" alt={t`Boosted`} />
      )}
      {favourited && (
        <Icon class="favourite" icon="heart" size="s" alt={t`Liked`} />
      )}
      {bookmarked && (
        <Icon class="bookmark" icon="bookmark" size="s" alt={t`Bookmarked`} />
      )}
      {pinned && <Icon class="pin" icon="pin" size="s" alt={t`Pinned`} />}
    </div>
  );
}

export default memo(StatusBadge);
