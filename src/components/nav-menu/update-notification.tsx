import { Trans } from '@lingui/react/macro';
import { MenuDivider, MenuItem } from '@szhsin/react-menu';

import { useSnapshot } from 'valtio';

import states from '../../utils/states';

import Icon from '../icon';

interface UpdateNotificationProps {
  commitHash: string;
}

export default function UpdateNotification({ commitHash }: UpdateNotificationProps) {
  const snapStates = useSnapshot(states);

  if (
    !!snapStates.appVersion?.commitHash &&
    commitHash !== snapStates.appVersion.commitHash
  ) {
    return (
      <div class="top-menu">
        <MenuItem
          onClick={() => {
            const yes = confirm('Reload page now to update?');
            if (yes) {
              (async () => {
                try {
                  location.reload();
                } catch (e) {}
              })();
            }
          }}
        >
          <Icon icon="sparkles" class="sparkle-icon" size="l" />{' '}
          <span>
            <Trans>New update available…</Trans>
          </span>
        </MenuItem>
        <MenuDivider />
      </div>
    );
  }

  return null;
}
