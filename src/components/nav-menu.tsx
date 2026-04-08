import { ControlledMenu, MenuDivider } from '@szhsin/react-menu';
import { memo } from 'preact/compat';

import { api } from '../utils/api';
import store from '../utils/store';
import supports from '../utils/supports';

import MainMenuItems from './nav-menu/main-menu-items';
import ExploreMenuItems from './nav-menu/explore-menu-items';
import SettingsMenuItems from './nav-menu/settings-menu-items';
import UpdateNotification from './nav-menu/update-notification';
import NavMenuButton from './nav-menu/nav-menu-button';
import { useNavMenuState } from './nav-menu/use-nav-menu-state';
import { useNavMenuAccounts } from './nav-menu/use-nav-menu-accounts';
import { useModerationFetchers } from './nav-menu/use-moderation-fetchers';
import HomeMenuItem from './nav-menu/home-menu-item';

function NavMenu(props: Record<string, unknown>) {
  const { masto, instance, authenticated } = api();
  const {
    buttonRef,
    menuState,
    buttonClickTS,
    boundingBoxPadding,
    handleButtonClick,
    handleClose,
  } = useNavMenuState();
  const { currentAccount, showAvatarInButton, showFollowing } =
    useNavMenuAccounts();
  const { fetchMutes, fetchBlocks } = useModerationFetchers();

  return (
    <>
      <NavMenuButton
        buttonRef={buttonRef}
        showAvatarInButton={showAvatarInButton}
        currentAccount={currentAccount}
        menuState={menuState}
        onClick={handleButtonClick}
      />
      <ControlledMenu
        menuClassName="nav-menu"
        state={menuState}
        anchorRef={buttonRef}
        onClose={handleClose}
        containerProps={{
          style: {
            zIndex: 10,
          },
          onClick: () => {
            if (Date.now() - buttonClickTS.current < 300) {
              return;
            }
          },
        }}
        portal={{
          target: document.body,
        }}
        {...props}
        overflow="auto"
        viewScroll="close"
        position="anchor"
        align="center"
        boundingBoxPadding={boundingBoxPadding}
        unmountOnClose
      >
        <UpdateNotification commitHash={__COMMIT_HASH__} />
        <section>
          <HomeMenuItem />
          <MainMenuItems
            authenticated={authenticated}
            instance={instance}
            currentAccount={currentAccount}
            menuState={menuState}
            showFollowing={showFollowing}
            fetchMutes={fetchMutes}
            fetchBlocks={fetchBlocks}
          />
        </section>
        <section>
          <MenuDivider />
          <ExploreMenuItems instance={instance} />
          <SettingsMenuItems authenticated={authenticated} />
        </section>
      </ControlledMenu>
    </>
  );
}

export default memo(NavMenu);
