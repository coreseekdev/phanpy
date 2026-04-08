import { Trans } from '@lingui/react/macro';
import { MenuDivider, MenuItem } from '@szhsin/react-menu';

import { useSnapshot } from 'valtio';

import states from '../../utils/states';

import Icon from '../icon';

interface SettingsMenuItemsProps {
  authenticated: boolean;
}

export default function SettingsMenuItems({ authenticated }: SettingsMenuItemsProps) {
  return (
    <>
      {authenticated ? (
        <>
          <MenuDivider className="divider-grow" />
          <MenuItem
            onClick={() => {
              states.showKeyboardShortcutsHelp = true;
            }}
          >
            <Icon icon="keyboard" size="l" />{' '}
            <span>
              <Trans>Keyboard shortcuts</Trans>
            </span>
          </MenuItem>
          <MenuItem
            onClick={() => {
              states.showShortcutsSettings = true;
            }}
          >
            <Icon icon="shortcut" size="l" />{' '}
            <span>
              <Trans>Shortcuts / Columns…</Trans>
            </span>
          </MenuItem>
          <MenuItem
            onClick={() => {
              states.showSettings = true;
            }}
          >
            <Icon icon="gear" size="l" />{' '}
            <span>
              <Trans>Settings…</Trans>
            </span>
          </MenuItem>
        </>
      ) : (
        <>
          <MenuDivider />
          <MenuItem
            onClick={() => {
              states.showSettings = true;
            }}
          >
            <Icon icon="gear" size="l" />{' '}
            <span>
              <Trans>Settings…</Trans>
            </span>
          </MenuItem>
        </>
      )}
    </>
  );
}
