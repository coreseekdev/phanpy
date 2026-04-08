import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import { api } from '../../utils/api';
import haptics from '../../utils/haptics';
import showToast from '../../utils/show-toast';
import states from '../../utils/states';

import Icon from '../icon';
import MenuConfirm from '../menu-confirm';

interface StatusReportMenuProps {
  status: any;
  instance: string;
  username: string;
  acct: string;
  isQuotingMyPost: boolean;
}

export function StatusReportMenuItems({
  status,
  instance,
  username,
  acct,
  isQuotingMyPost,
}: StatusReportMenuProps) {
  const { t } = useLingui();
  return (
    <>
      {isQuotingMyPost && (
        <MenuConfirm
          subMenu
          confirmLabel={
            <>
              <Icon icon="quote" />
              <span>
                <Trans>
                  Remove my post from{' '}
                  <span class="bidi-isolate">@{username || acct}</span>
                  's post?
                </Trans>
              </span>
            </>
          }
          itemProps={{
            className: 'danger',
          }}
          menuItemClassName="danger"
          onClick={() => {
            haptics.trigger('light');
            (async () => {
              try {
                const quotedStatusID = status.quote.quotedStatus.id;
                const { masto } = api({ instance });
                await masto.v1.statuses
                  .$select(quotedStatusID)
                  .quotes.$select(status.id)
                  .revoke.create();
                showToast(t`Quote removed`);
                states.reloadStatusPage++;
              } catch (e) {
                console.error(e);
                showToast(t`Unable to remove quote`);
              }
            })();
          }}
        >
          <Icon icon="quote" />
          <Trans>Remove quote…</Trans>
        </MenuConfirm>
      )}
      <MenuItem
        className="danger"
        onClick={() => {
          states.showReportModal = {
            account: status.account,
            post: status,
          };
        }}
      >
        <Icon icon="flag" />
        <span>
          <Trans>Report post…</Trans>
        </span>
      </MenuItem>
    </>
  );
}
