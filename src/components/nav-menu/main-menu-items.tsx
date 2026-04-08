import { Trans } from '@lingui/react/macro';
import { MenuDivider, MenuItem } from '@szhsin/react-menu';

import { useSnapshot } from 'valtio';

import states from '../../utils/states';
import supports from '../../utils/supports';

import Icon from '../icon';
import MenuLink from '../menu-link';
import SubMenu2 from '../submenu2';

import ListMenu from './list-menu';

interface MainMenuItemsProps {
  authenticated: boolean;
  instance: string;
  currentAccount: {
    info?: {
      id?: string;
      avatar?: string;
      avatarStatic?: string;
      bot?: boolean;
    };
  };
  menuState?: string;
  showFollowing: boolean;
  fetchMutes: (firstLoad: boolean) => Promise<any>;
  fetchBlocks: (firstLoad: boolean) => Promise<any>;
}

export default function MainMenuItems({
  authenticated,
  instance,
  currentAccount,
  menuState,
  showFollowing,
  fetchMutes,
  fetchBlocks,
}: MainMenuItemsProps) {
  const snapStates = useSnapshot(states);

  if (!authenticated) {
    return (
      <>
        <MenuDivider />
        <MenuLink to="/login">
          <Icon icon="user" size="l" />{' '}
          <span>
            <Trans>Log in</Trans>
          </span>
        </MenuLink>
      </>
    );
  }

  return (
    <>
      {showFollowing && (
        <MenuLink to="/following">
          <Icon icon="following" size="l" />{' '}
          <span>
            <Trans id="following.title">Following</Trans>
          </span>
        </MenuLink>
      )}
      <MenuLink to="/catchup">
        <Icon icon="history2" size="l" />
        <span>
          <Trans>Catch-up</Trans>
        </span>
      </MenuLink>
      {supports('@mastodon/mentions') && (
        <MenuLink to="/mentions">
          <Icon icon="at" size="l" />{' '}
          <span>
            <Trans>Mentions</Trans>
          </span>
        </MenuLink>
      )}
      <MenuLink to="/notifications">
        <Icon icon="notification" size="l" />{' '}
        <span>
          <Trans>Notifications</Trans>
        </span>
        {snapStates.notificationsShowNew && (
          <sup title="New" style={{ opacity: 0.5 }}>
            {' '}
            &bull;
          </sup>
        )}
      </MenuLink>
      <MenuDivider />
      {currentAccount?.info?.id && (
        <MenuLink to={`/${instance}/a/${currentAccount.info.id}`}>
          <Icon icon="user" size="l" />{' '}
          <span>
            <Trans>Profile</Trans>
          </span>
        </MenuLink>
      )}
      <ListMenu menuState={menuState} />
      <MenuLink to="/b">
        <Icon icon="bookmark" size="l" />{' '}
        <span>
          <Trans>Bookmarks</Trans>
        </span>
      </MenuLink>
      <SubMenu2
        menuClassName="nav-submenu"
        overflow="auto"
        gap={-8}
        label={
          <>
            <Icon icon="more" size="l" />
            <span class="menu-grow">
              <Trans>More…</Trans>
            </span>
            <Icon icon="chevron-right" />
          </>
        }
      >
        <MenuLink to="/f">
          <Icon icon="heart" size="l" />{' '}
          <span>
            <Trans>Likes</Trans>
          </span>
        </MenuLink>
        <MenuLink to="/fh">
          <Icon icon="hashtag" size="l" />{' '}
          <span>
            <Trans>Followed Hashtags</Trans>
          </span>
        </MenuLink>
        <MenuLink to="/sp">
          <Icon icon="schedule" size="l" />{' '}
          <span>
            <Trans>Scheduled Posts</Trans>
          </span>
        </MenuLink>
        <MenuDivider />
        {supports('@mastodon/filters') && (
          <MenuLink to="/ft">
            <Icon icon="filters" size="l" />{' '}
            <span>
              <Trans>Filters</Trans>
            </span>
          </MenuLink>
        )}
        <MenuItem
          onClick={() => {
            states.showGenericAccounts = {
              id: 'mute',
              heading: 'Muted users',
              fetchAccounts: fetchMutes,
              excludeRelationshipAttrs: ['muting'],
            };
          }}
        >
          <Icon icon="mute" size="l" />{' '}
          <span>
            <Trans>Muted users…</Trans>
          </span>
        </MenuItem>
        <MenuItem
          onClick={() => {
            states.showGenericAccounts = {
              id: 'block',
              heading: 'Blocked users',
              fetchAccounts: fetchBlocks,
              excludeRelationshipAttrs: ['blocking'],
            };
          }}
        >
          <Icon icon="block" size="l" />{' '}
          <span>
            <Trans>Blocked users…</Trans>
          </span>
        </MenuItem>{' '}
      </SubMenu2>
      <MenuDivider />
      <MenuItem
        onClick={() => {
          states.showAccounts = true;
        }}
      >
        <Icon icon="group" size="l" />{' '}
        <span>
          <Trans>Accounts…</Trans>
        </span>
      </MenuItem>
    </>
  );
}
