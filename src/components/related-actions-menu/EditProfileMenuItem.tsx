import { Trans } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import supports from '../../utils/supports';
import Icon from '../icon';

interface EditProfileMenuItemProps {
  setShowEditProfile: (v: boolean) => void;
}

export function EditProfileMenuItem({
  setShowEditProfile,
}: EditProfileMenuItemProps) {
  if (!supports('@mastodon/profile-edit')) return null;

  return (
    <MenuItem
      onClick={() => {
        setShowEditProfile(true);
      }}
    >
      <Icon icon="pencil" />
      <span>
        <Trans>Edit profile</Trans>
      </span>
    </MenuItem>
  );
}
