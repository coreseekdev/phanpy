import { useMemo } from 'preact/hooks';

import { useSnapshot } from 'valtio';

import { getAccounts, getCurrentAccountID } from '../../utils/store-utils';
import states from '../../utils/states';

export function useNavMenuAccounts() {
  const snapStates = useSnapshot(states);

  const [currentAccount, moreThanOneAccount] = useMemo(() => {
    const accounts = getAccounts();
    const acc =
      accounts.find((account) => account.info.id === getCurrentAccountID()) ||
      accounts[0];
    return [acc, accounts.length > 1];
  }, []);

  const tabMenuHasProfile =
    snapStates.settings.shortcutsViewMode === 'tab-menu-bar' &&
    snapStates.shortcuts.some((pin: any) => pin.type === 'profile');
  const showAvatarInButton = moreThanOneAccount && !tabMenuHasProfile;

  const showFollowing =
    (snapStates.settings.shortcutsViewMode === 'multi-column' ||
      (!snapStates.settings.shortcutsViewMode &&
        snapStates.settings.shortcutsColumnsMode)) &&
    !snapStates.shortcuts.find((pin: any) => pin.type === 'following');

  return {
    currentAccount,
    moreThanOneAccount,
    showAvatarInButton,
    showFollowing,
  };
}
