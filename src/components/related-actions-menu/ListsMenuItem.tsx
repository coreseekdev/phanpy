import { Trans } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import Icon from '../icon';

interface ListsMenuItemProps {
  following: boolean;
  lists: any[];
  setShowAddRemoveLists: (v: boolean) => void;
}

export function ListsMenuItem({
  following,
  lists,
  setShowAddRemoveLists,
}: ListsMenuItemProps) {
  if (!following) return null;

  return (
    <MenuItem
      onClick={() => {
        setShowAddRemoveLists(true);
      }}
    >
      <Icon icon="list" />
      {lists.length ? (
        <>
          <small class="menu-grow">
            <Trans>Add/Remove from Lists</Trans>
            <br />
            <span class="more-insignificant">
              {lists.map((list) => list.title).join(', ')}
            </span>
          </small>
          <small class="more-insignificant">{lists.length}</small>
        </>
      ) : (
        <span>
          <Trans>Add/Remove from Lists</Trans>
        </span>
      )}
    </MenuItem>
  );
}
