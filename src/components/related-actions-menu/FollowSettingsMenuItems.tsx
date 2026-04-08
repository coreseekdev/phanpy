import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import { api } from '../../utils/api';
import showToast from '../../utils/show-toast';
import Icon from '../icon';

interface FollowSettingsMenuItemsProps {
  currentInfo: any;
  id: string;
  username: string;
  following: boolean;
  notifying: boolean;
  showingReblogs: boolean;
  relationshipUIState: string;
  setRelationshipUIState: (state: string) => void;
  setRelationship: (relationship: any) => void;
}

export function FollowSettingsMenuItems({
  currentInfo,
  id,
  username,
  following,
  notifying,
  showingReblogs,
  relationshipUIState,
  setRelationshipUIState,
  setRelationship,
}: FollowSettingsMenuItemsProps) {
  const { t } = useLingui();
  const { masto: currentMasto } = api();

  if (!following) return null;

  return (
    <>
      <MenuItem
        onClick={() => {
          setRelationshipUIState('loading');
          (async () => {
            try {
              const rel = await currentMasto.v1.accounts
                .$select(currentInfo?.id || id)
                .follow({
                  notify: !notifying,
                });
              if (rel) setRelationship(rel);
              setRelationshipUIState('default');
              showToast(
                rel.notifying
                  ? t`Notifications enabled for @${username}'s posts.`
                  : t` Notifications disabled for @${username}'s posts.`,
              );
            } catch (e) {
              alert(e);
              setRelationshipUIState('error');
            }
          })();
        }}
      >
        <Icon icon="notification" />
        <span>
          {notifying
            ? t`Disable notifications`
            : t`Enable notifications`}
        </span>
      </MenuItem>
      <MenuItem
        onClick={() => {
          setRelationshipUIState('loading');
          (async () => {
            try {
              const rel = await currentMasto.v1.accounts
                .$select(currentInfo?.id || id)
                .follow({
                  reblogs: !showingReblogs,
                });
              if (rel) setRelationship(rel);
              setRelationshipUIState('default');
              showToast(
                rel.showingReblogs
                  ? t`Boosts from @${username} enabled.`
                  : t`Boosts from @${username} disabled.`,
              );
            } catch (e) {
              alert(e);
              setRelationshipUIState('error');
            }
          })();
        }}
      >
        <Icon icon="rocket" />
        <span>
          {showingReblogs ? t`Disable boosts` : t`Enable boosts`}
        </span>
      </MenuItem>
    </>
  );
}
