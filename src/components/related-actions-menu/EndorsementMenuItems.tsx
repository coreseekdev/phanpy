import { msg } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import { api } from '../../utils/api';
import showToast from '../../utils/show-toast';
import states from '../../utils/states';
import supports from '../../utils/supports';
import Icon from '../icon';

interface EndorsementMenuItemsProps {
  currentInfo: any;
  id: string;
  username: string;
  following: boolean;
  endorsed: boolean;
  relationshipUIState: string;
  showEndorsements?: boolean;
  renderEndorsements?: boolean | string;
  setRenderEndorsements?: (v: boolean | string) => void;
  setRelationshipUIState: (state: string) => void;
  setRelationship: (relationship: any) => void;
}

export function EndorsementMenuItems({
  currentInfo,
  id,
  username,
  following,
  endorsed,
  relationshipUIState,
  showEndorsements,
  renderEndorsements,
  setRenderEndorsements,
  setRelationshipUIState,
  setRelationship,
}: EndorsementMenuItemsProps) {
  const { _ } = useLingui();
  const { masto: currentMasto } = api();
  const supportsEndorsements = supports('@mastodon/endorsements');

  if (!supportsEndorsements) return null;

  return (
    <>
      {following && (
        <MenuItem
          onClick={() => {
            setRelationshipUIState('loading');
            (async () => {
              try {
                if (endorsed) {
                  const newRelationship = await currentMasto.v1.accounts
                    .$select(currentInfo?.id || id)
                    .unpin();
                  setRelationship(newRelationship);
                  setRelationshipUIState('default');
                  showToast(t`@${username} is no longer featured on your profile.`);
                } else {
                  const newRelationship = await currentMasto.v1.accounts
                    .$select(currentInfo?.id || id)
                    .pin();
                  setRelationship(newRelationship);
                  setRelationshipUIState('default');
                  showToast(t`@${username} is now featured on your profile.`);
                }
              } catch (e) {
                console.error(e);
                setRelationshipUIState('error');
                if (endorsed) {
                  showToast(t`Unable to unfeature @${username} on your profile.`);
                } else {
                  showToast(t`Unable to feature @${username} on your profile.`);
                }
              }
            })();
          }}
        >
          <Icon icon="endorsement" />
          {endorsed
            ? t`Don't feature on profile`
            : t`Feature on profile`}
        </MenuItem>
      )}
      {showEndorsements &&
        supportsEndorsements &&
        !renderEndorsements && (
          <MenuItem onClick={() => setRenderEndorsements!(true)}>
            <Icon icon="endorsement" />
            <span>
              <Trans>Show featured profiles</Trans>
            </span>
          </MenuItem>
        )}
    </>
  );
}
