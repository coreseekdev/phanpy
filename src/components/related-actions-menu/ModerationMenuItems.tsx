import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import { api } from '../../utils/api';
import showToast from '../../utils/show-toast';
import states from '../../utils/states';
import Icon from '../icon';
import MenuConfirm from '../menu-confirm';

interface ModerationMenuItemsProps {
  currentInfo: any;
  info: any;
  id: string;
  username: string;
  followedBy: boolean;
  blocking: boolean;
  relationshipUIState: string;
  setRelationshipUIState: (state: string) => void;
  setRelationship: (relationship: any) => void;
}

export function ModerationMenuItems({
  currentInfo,
  info,
  id,
  username,
  followedBy,
  blocking,
  relationshipUIState,
  setRelationshipUIState,
  setRelationship,
}: ModerationMenuItemsProps) {
  const { t } = useLingui();
  const { masto: currentMasto } = api();

  return (
    <>
      {followedBy && (
        <MenuConfirm
          subMenu
          menuItemClassName="danger"
          confirmLabel={
            <>
              <Icon icon="user-x" />
              <span>
                <Trans>
                  Remove <span class="bidi-isolate">@{username}</span>{' '}
                  from followers?
                </Trans>
              </span>
            </>
          }
          onClick={() => {
            setRelationshipUIState('loading');
            (async () => {
              try {
                const newRelationship = await currentMasto.v1.accounts
                  .$select(currentInfo?.id || id)
                  .removeFromFollowers();
                console.log(
                  'removing from followers',
                  newRelationship,
                );
                setRelationship(newRelationship);
                setRelationshipUIState('default');
                showToast(t`@${username} removed from followers`);
                states.reloadGenericAccounts.id = 'followers';
                states.reloadGenericAccounts.counter++;
              } catch (e) {
                console.error(e);
                setRelationshipUIState('error');
              }
            })();
          }}
        >
          <Icon icon="user-x" />
          <span>
            <Trans>Remove follower…</Trans>
          </span>
        </MenuConfirm>
      )}
      <MenuConfirm
        subMenu
        confirm={!blocking}
        confirmLabel={
          <>
            <Icon icon="block" />
            <span>
              <Trans>
                Block <span class="bidi-isolate">@{username}</span>?
              </Trans>
            </span>
          </>
        }
        itemProps={{
          className: 'danger',
        }}
        menuItemClassName="danger"
        onClick={() => {
          setRelationshipUIState('loading');
          (async () => {
            try {
              if (blocking) {
                const newRelationship = await currentMasto.v1.accounts
                  .$select(currentInfo?.id || id)
                  .unblock();
                console.log('unblocking', newRelationship);
                setRelationship(newRelationship);
                setRelationshipUIState('default');
                showToast(t`Unblocked @${username}`);
              } else {
                const newRelationship = await currentMasto.v1.accounts
                  .$select(currentInfo?.id || id)
                  .block();
                console.log('blocking', newRelationship);
                setRelationship(newRelationship);
                setRelationshipUIState('default');
                showToast(t`Blocked @${username}`);
              }
              states.reloadGenericAccounts.id = 'block';
              states.reloadGenericAccounts.counter++;
            } catch (e) {
              console.error(e);
              setRelationshipUIState('error');
              if (blocking) {
                showToast(t`Unable to unblock @${username}`);
              } else {
                showToast(t`Unable to block @${username}`);
              }
            }
          })();
        }}
      >
        {blocking ? (
          <>
            <Icon icon="unblock" />
            <span>
              <Trans>
                Unblock <span class="bidi-isolate">@{username}</span>
              </Trans>
            </span>
          </>
        ) : (
          <>
            <Icon icon="block" />
            <span>
              <Trans>
                Block <span class="bidi-isolate">@{username}</span>…
              </Trans>
            </span>
          </>
        )}
      </MenuConfirm>
      <MenuItem
        className="danger"
        onClick={() => {
          states.showReportModal = {
            account: currentInfo || info,
          };
        }}
      >
        <Icon icon="flag" />
        <span>
          <Trans>
            Report <span class="bidi-isolate">@{username}</span>…
          </Trans>
        </span>
      </MenuItem>
    </>
  );
}
