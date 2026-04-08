import { msg } from '@lingui/core/macro';
import { Trans } from '@lingui/react/macro';

import { useRelationship } from '../hooks/use-relationship';
import Icon from './icon';
import MenuConfirm from './menu-confirm';

interface FollowButtonProps {
  accountID: string;
  currentInfo: any;
  username: string;
  locked: boolean;
  following: boolean;
  requested: boolean;
  showEndorsements?: boolean;
  supportsEndorsements?: boolean;
  renderEndorsements?: boolean | string;
  setRenderEndorsements?: (v: boolean | string) => void;
}

export function FollowButton({
  accountID,
  currentInfo,
  username,
  locked,
  following,
  requested,
  showEndorsements = false,
  supportsEndorsements = false,
  renderEndorsements = false,
  setRenderEndorsements = () => {},
}: FollowButtonProps) {
  const { uiState, follow, unfollow } = useRelationship({
    accountID,
    currentInfo,
    username,
  });

  const loading = uiState === 'loading';

  return (
    <MenuConfirm
      confirm={following || requested}
      confirmLabel={
        <span>
          {requested
            ? msg`Withdraw follow request?`
            : msg`Unfollow @${currentInfo?.acct || username}?`}
        </span>
      }
      menuItemClassName="danger"
      align="end"
      disabled={loading}
      onClick={async () => {
        try {
          let newRelationship;

          if (following || requested) {
            newRelationship = await unfollow();
          } else {
            newRelationship = await follow();
          }

          if (newRelationship) {
            // Show endorsements if start following
            if (
              showEndorsements &&
              supportsEndorsements &&
              !renderEndorsements &&
              newRelationship.following
            ) {
              setRenderEndorsements('onlyOpenIfHasEndorsements');
            }
          }
        } catch (e) {
          alert(e);
        }
      }}
    >
      <button
        type="button"
        class={`${following || requested ? 'light swap' : ''}`}
        data-swap-state={following || requested ? 'danger' : ''}
        disabled={loading}
      >
        {following ? (
          <>
            <span>
              <Trans>Following</Trans>
            </span>
            <span>
              <Trans>Unfollow…</Trans>
            </span>
          </>
        ) : requested ? (
          <>
            <span>
              <Trans>Requested</Trans>
            </span>
            <span>
              <Trans>Withdraw…</Trans>
            </span>
          </>
        ) : locked ? (
          <>
            <Icon icon="lock" />{' '}
            <span>
              <Trans>Follow</Trans>
            </span>
          </>
        ) : (
          msg`Follow`
        )}
      </button>
    </MenuConfirm>
  );
}
