import { MenuItem } from '@szhsin/react-menu';

import { api } from '../../utils/api';
import Icon from '../icon';

interface DevMenuItemsProps {
  currentInfo: any;
}

export function DevMenuItems({ currentInfo }: DevMenuItemsProps) {
  const { masto: currentMasto } = api();

  if (!import.meta.env.DEV) return null;

  return (
    <MenuItem
      onClick={async () => {
        const relationships =
          await currentMasto.v1.accounts.relationships.fetch({
            id: [currentInfo?.id],
          });
        const { note } = relationships[0] || {};
        if (note) {
          alert(note);
          console.log(note);
        }
      }}
    >
      <Icon icon="pencil" />
      <span>See note</span>
    </MenuItem>
  );
}
