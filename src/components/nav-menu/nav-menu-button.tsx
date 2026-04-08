import { useLingui } from '@lingui/react/macro';

import { useLongPress } from 'use-long-press';

import states from '../../utils/states';

import Avatar from '../avatar';
import Icon from '../icon';

interface NavMenuButtonProps {
  buttonRef: React.RefObject<HTMLButtonElement>;
  showAvatarInButton: boolean;
  currentAccount: {
    info?: {
      avatar?: string;
      avatarStatic?: string;
      bot?: boolean;
    };
  };
  menuState?: string;
  onClick: () => void;
}

export default function NavMenuButton({
  buttonRef,
  showAvatarInButton,
  currentAccount,
  menuState,
  onClick,
}: NavMenuButtonProps) {
  const { t } = useLingui();

  const bindLongPress = useLongPress(
    () => {
      states.showAccounts = true;
    },
    {
      threshold: 600,
      detect: 'touch',
      cancelOnMovement: true,
    },
  );

  return (
    <button
      ref={buttonRef}
      type="button"
      class={`button plain nav-menu-button ${
        showAvatarInButton ? 'with-avatar' : ''
      } ${menuState === 'open' ? 'active' : ''}`}
      style={{ position: 'relative' }}
      onClick={onClick}
      onContextMenu={(e: MouseEvent) => {
        e.preventDefault();
        states.showAccounts = true;
      }}
      {...bindLongPress()}
    >
      {showAvatarInButton && (
        <Avatar
          url={
            currentAccount?.info?.avatar || currentAccount?.info?.avatarStatic
          }
          size="l"
          squircle={currentAccount?.info?.bot}
        />
      )}
      <Icon icon="menu" size={showAvatarInButton ? 's' : 'l'} alt={t`Menu`} />
    </button>
  );
}
