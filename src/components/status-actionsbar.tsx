import { useLingui } from '@lingui/react/macro';
import { memo } from 'preact/compat';

import haptics from '../utils/haptics';
import Icon from './icon';
import StatusButton from './status-button';

interface StatusActionsBarProps {
  isContextMenuOpen?: any;
  replyStatus: (e: any, mode?: string) => void;
  favouriteStatusNotify: (e: any) => void;
  favourited?: boolean;
  favouritesCount?: number;
  tooManyMentions?: boolean;
  setContextMenuProps: (props: any) => void;
  setIsContextMenuOpen: (open: any) => void;
}

function StatusActionsBar({
  isContextMenuOpen,
  replyStatus,
  favouriteStatusNotify,
  favourited,
  favouritesCount,
  tooManyMentions,
  setContextMenuProps,
  setIsContextMenuOpen,
}: StatusActionsBarProps) {
  const { t } = useLingui();

  return (
    <div
      class={`status-actions ${isContextMenuOpen === 'actions-bar' ? 'open' : ''}`}
    >
      <StatusButton
        size="s"
        title={t`Reply`}
        alt={t`Reply`}
        class="reply-button"
        icon="comment"
        iconSize="m"
        onClick={(e) => {
          haptics.trigger('light');
          replyStatus(e, tooManyMentions ? 'author-first' : 'all');
        }}
      />
      <StatusButton
        size="s"
        checked={favourited}
        title={[t`Like`, t`Unlike`]}
        alt={[t`Like`, t`Liked`]}
        class="favourite-button"
        icon="heart"
        iconSize="m"
        count={favouritesCount}
        onClick={favouriteStatusNotify}
      />
      <button
        type="button"
        title={t`More`}
        class="plain more-button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setContextMenuProps({
            anchorRef: {
              current: e.currentTarget,
            },
            align: 'start',
            direction: 'left',
            gap: 0,
            shift: -8,
          });
          setIsContextMenuOpen('actions-bar');
        }}
      >
        <Icon icon="more2" size="m" alt={t`More`} />
      </button>
    </div>
  );
}

export default memo(StatusActionsBar);
