import { Trans } from '@lingui/react/macro';

import { useEffect, useState } from 'preact/hooks';

import { getLists } from '../../utils/lists';
import supports from '../../utils/supports';

import Icon from '../icon';
import ListExclusiveBadge from '../list-exclusive-badge';
import MenuLink from '../menu-link';
import SubMenu2 from '../submenu2';

interface ListMenuProps {
  menuState?: string;
}

export default function ListMenu({ menuState }: ListMenuProps) {
  const supportsLists = supports('@mastodon/lists');
  const [lists, setLists] = useState<any[]>([]);

  useEffect(() => {
    if (!supportsLists) return;
    if (menuState === 'open') {
      getLists().then(setLists);
    }
  }, [menuState, supportsLists]);

  return lists.length > 0 ? (
    <SubMenu2
      menuClassName="nav-submenu"
      overflow="auto"
      gap={-8}
      label={
        <>
          <Icon icon="list" size="l" />
          <span class="menu-grow">
            <Trans>Lists</Trans>
          </span>
          <Icon icon="chevron-right" />
        </>
      }
    >
      <MenuLink to="/l">
        <span>
          <Trans>All Lists</Trans>
        </span>
      </MenuLink>
      {lists?.length > 0 && (
        <>
          <MenuDivider />
          {lists.map((list) => (
            <MenuLink key={list.id} to={`/l/${list.id}`}>
              <span>
                {list.title}
                {list.exclusive && (
                  <>
                    {' '}
                    <ListExclusiveBadge />
                  </>
                )}
              </span>
            </MenuLink>
          ))}
        </>
      )}
    </SubMenu2>
  ) : (
    supportsLists && (
      <MenuLink to="/l">
        <Icon icon="list" size="l" />
        <span>
          <Trans>Lists</Trans>
        </span>
      </MenuLink>
    )
  );
}
