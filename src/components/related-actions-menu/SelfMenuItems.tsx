import { Trans } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import { api } from '../../utils/api';
import states from '../../utils/states';
import supports from '../../utils/supports';
import Icon from '../icon';

interface SelfMenuItemsProps {
  currentInfo: any;
  username: string;
  searchEnabled: boolean;
  showEndorsements: boolean;
  renderEndorsements: boolean | string;
  setRenderEndorsements: (v: boolean | string) => void;
  setShowEditProfile: (v: boolean) => void;
  standalone?: boolean;
}

export function SelfMenuItems({
  currentInfo,
  username,
  searchEnabled,
  showEndorsements,
  renderEndorsements,
  setRenderEndorsements,
  setShowEditProfile,
  standalone,
}: SelfMenuItemsProps) {
  const { masto: currentMasto } = api();
  const supportsEndorsements = supports('@mastodon/endorsements');

  return (
    <>
      {searchEnabled && (
        <MenuItem
          onClick={() => {
            states.showSearchCommand = { query: 'from:me ' };
          }}
        >
          <Icon icon="search" />
          <span>
            <Trans>Search my posts</Trans>
          </span>
        </MenuItem>
      )}
      {supportsEndorsements && !renderEndorsements && (
        <MenuItem onClick={() => setRenderEndorsements(true)}>
          <Icon icon="endorsement" />
          <Trans>Show featured profiles</Trans>
        </MenuItem>
      )}
      {((searchEnabled) ||
        (supportsEndorsements && !renderEndorsements)) && (
        <></>
      )}
      {standalone && supports('@mastodon/profile-edit') && (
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
      )}
      {import.meta.env.DEV && (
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
      )}
    </>
  );
}
