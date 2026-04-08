import { msg, Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import { api } from '../../utils/api';
import haptics from '../../utils/haptics';
import showCompose from '../../utils/show-compose';
import showToast from '../../utils/show-toast';
import states, { saveStatus, getStatus } from '../../utils/states';
import supports from '../../utils/supports';
import { supportsNativeQuote } from '../../utils/quote-utils';

import Icon from '../icon';
import MenuConfirm from '../menu-confirm';

const quoteApprovalPolicyMessages = {
  public: msg`Anyone can quote`,
  followers: msg`Your followers can quote`,
  nobody: msg`Only you can quote`,
};

interface StatusModerationMenuProps {
  status: any;
  instance: string;
  id: string;
  username: string;
  acct: string;
  visibility: string;
  muted: boolean;
  pinned: boolean;
  isSizeLarge: boolean;
  postQuoteApprovalPolicy: string;
  setShowQuoteSettings: (show: boolean) => void;
}

export function StatusModerationMenuItems({
  status,
  instance,
  id,
  username,
  acct,
  visibility,
  muted,
  pinned,
  isSizeLarge,
  postQuoteApprovalPolicy,
  setShowQuoteSettings,
}: StatusModerationMenuProps) {
  const { _, t } = useLingui();

  return (
    <>
      <MenuItem
        onClick={async () => {
          haptics.trigger('light');
          try {
            const { masto } = api({ instance });
            const newStatus = await masto.v1.statuses
              .$select(id)
              [muted ? 'unmute' : 'mute']();
            saveStatus(newStatus, instance);
            showToast(
              muted ? t`Conversation unmuted` : t`Conversation muted`,
            );
          } catch (e) {
            console.error(e);
            showToast(
              muted
                ? 'Unable to unmute conversation'
                : 'Unable to mute conversation',
            );
          }
        }}
      >
        {muted ? (
          <>
            <Icon icon="unmute" />
            <span>
              <Trans>Unmute conversation</Trans>
            </span>
          </>
        ) : (
          <>
            <Icon icon="mute" />
            <span>
              <Trans>Mute conversation</Trans>
            </span>
          </>
        )}
      </MenuItem>
      {['public', 'unlisted', 'private'].includes(visibility) && (
        <MenuItem
          onClick={async () => {
            haptics.trigger('light');
            try {
              const { masto } = api({ instance });
              const newStatus = await masto.v1.statuses
                .$select(id)
                [pinned ? 'unpin' : 'pin']();
              saveStatus(newStatus, instance);
              showToast(
                pinned
                  ? t`Post unpinned from profile`
                  : t`Post pinned to profile`,
              );
            } catch (e) {
              console.error(e);
              showToast(
                pinned ? 'Unable to unpin post' : 'Unable to pin post',
              );
            }
          }}
        >
          {pinned ? (
            <>
              <Icon icon="unpin" />
              <span>
                <Trans>Unpin from profile</Trans>
              </span>
            </>
          ) : (
            <>
              <Icon icon="pin" />
              <span>
                <Trans>Pin to profile</Trans>
              </span>
            </>
          )}
        </MenuItem>
      )}
      {supportsNativeQuote() && !['private', 'direct'].includes(visibility) && (
        <MenuItem onClick={() => setShowQuoteSettings(true)}>
          <Icon icon="quote2" />
          <small>
            <Trans>Quote settings</Trans>
            <br />
            <span class="more-insignificant">
              {_(quoteApprovalPolicyMessages[postQuoteApprovalPolicy])}
            </span>
          </small>
        </MenuItem>
      )}
      <div class="menu-horizontal">
        {supports('@mastodon/post-edit') && (
          <MenuItem
            onClick={() => {
              showCompose({
                editStatus: status,
                quoteStatus: status.quote?.quotedStatus,
              });
            }}
          >
            <Icon icon="pencil" />
            <span>
              <Trans>Edit</Trans>
            </span>
          </MenuItem>
        )}
        {isSizeLarge && (
          <MenuConfirm
            subMenu
            confirmLabel={
              <>
                <Icon icon="trash" />
                <span>
                  <Trans>Delete this post?</Trans>
                </span>
              </>
            }
            itemProps={{
              className: 'danger',
            }}
            menuItemClassName="danger"
            onClick={() => {
              (async () => {
                try {
                  const { masto } = api({ instance });
                  await masto.v1.statuses.$select(id).remove();
                  const cachedStatus = getStatus(id, instance);
                  cachedStatus._deleted = true;
                  showToast(t`Post deleted`);
                } catch (e) {
                  console.error(e);
                  showToast(t`Unable to delete post`);
                }
              })();
            }}
          >
            <Icon icon="trash" />
            <span>
              <Trans>Delete…</Trans>
            </span>
          </MenuConfirm>
        )}
      </div>
    </>
  );
}
