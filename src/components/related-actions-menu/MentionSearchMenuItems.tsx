import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import showCompose from '../../utils/show-compose';
import states from '../../utils/states';
import Icon from '../icon';

interface MentionSearchMenuItemsProps {
  currentInfo: any;
  acct: string;
  username: string;
  searchEnabled: boolean;
  setShowTranslatedBio: (v: boolean) => void;
  setShowPrivateNoteModal: (v: boolean) => void;
  supportsProfilePrivateNote: boolean;
  privateNote?: string;
}

export function MentionSearchMenuItems({
  currentInfo,
  acct,
  username,
  searchEnabled,
  setShowTranslatedBio,
  setShowPrivateNoteModal,
  supportsProfilePrivateNote,
  privateNote,
}: MentionSearchMenuItemsProps) {
  const { t } = useLingui();

  return (
    <>
      <MenuItem
        onClick={() => {
          showCompose({
            draftStatus: {
              status: `@${currentInfo?.acct || acct} `,
            },
          });
        }}
      >
        <Icon icon="at" />
        <span>
          <Trans>
            Mention <span class="bidi-isolate">@{username}</span>
          </Trans>
        </span>
      </MenuItem>
      {searchEnabled && (
        <MenuItem
          onClick={() => {
            states.showSearchCommand = { query: `from:${acct} ` };
          }}
        >
          <Icon icon="search" />
          <span>
            <Trans>
              Search <span class="bidi-isolate">@{username}</span>'s
              posts
            </Trans>
          </span>
        </MenuItem>
      )}
      <MenuItem
        onClick={() => {
          setShowTranslatedBio(true);
        }}
      >
        <Icon icon="translate" />
        <span>
          <Trans>Translate bio</Trans>
        </span>
      </MenuItem>
      {supportsProfilePrivateNote && (
        <MenuItem
          onClick={() => {
            setShowPrivateNoteModal(true);
          }}
        >
          <Icon icon="note" />
          <span>{privateNote ? t`Edit notes` : t`Add notes`}</span>
        </MenuItem>
      )}
    </>
  );
}
