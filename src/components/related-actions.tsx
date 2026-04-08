import { Trans, useLingui } from '@lingui/react/macro';
import { MenuDivider, MenuItem } from '@szhsin/react-menu';
import { useEffect, useState } from 'preact/hooks';
import punycode from 'punycode/';

import { api } from '../utils/api';
import isSearchEnabled from '../utils/is-search-enabled';
import niceDateTime from '../utils/nice-date-time';
import showToast from '../utils/show-toast';
import states from '../utils/states';
import { updateAccount } from '../utils/store-utils';
import supports from '../utils/supports';

import { handleScannerClick } from './account-info';
import AddRemoveListsSheet from './add-remove-lists-sheet';
import { FollowButton } from './follow-button';
import Icon from './icon';
import Loader from './loader';
import Menu2 from './menu2';
import Modal from './modal';
import PrivateNoteSheet from './private-note-sheet';
import TranslatedBioSheet from './translated-bio-sheet';
import { useAccountLookup } from '../hooks/use-account-lookup';
import { useRelationship } from '../hooks/use-relationship';
import { DevMenuItems } from './related-actions-menu/DevMenuItems';
import { EditProfileMenuItem } from './related-actions-menu/EditProfileMenuItem';
import { EndorsementMenuItems } from './related-actions-menu/EndorsementMenuItems';
import { FollowSettingsMenuItems } from './related-actions-menu/FollowSettingsMenuItems';
import { ListsMenuItem } from './related-actions-menu/ListsMenuItem';
import { MentionSearchMenuItems } from './related-actions-menu/MentionSearchMenuItems';
import { ModerationMenuItems } from './related-actions-menu/ModerationMenuItems';
import { MuteMenuItems } from './related-actions-menu/MuteMenuItems';
import { SelfMenuItems } from './related-actions-menu/SelfMenuItems';
import { ShareCopyMenuItems } from './related-actions-menu/ShareCopyMenuItems';

interface RelatedActionsProps {
  info: any;
  instance: string;
  standalone?: boolean;
  authenticated?: boolean;
  onRelationshipChange?: (data: any) => void;
  setShowEditProfile?: (v: boolean) => void;
  showEndorsements?: boolean;
  renderEndorsements?: boolean | string;
  setRenderEndorsements?: (v: boolean | string) => void;
}

function RelatedActions({
  info,
  instance,
  standalone,
  authenticated,
  onRelationshipChange = () => {},
  setShowEditProfile = () => {},
  showEndorsements = false,
  renderEndorsements = false,
  setRenderEndorsements = () => {},
}: RelatedActionsProps) {
  if (!info) return null;
  const { _, t } = useLingui();
  const {
    masto: currentMasto,
    authenticated: currentAuthenticated,
  } = api();

  const { id, acct, url, username, locked, lastStatusAt, note, fields, moved } =
    info;

  // Use extracted hooks
  const { currentInfo, isSelf, accountID } = useAccountLookup({
    info,
    instance,
    authenticated,
  });

  const {
    relationship,
    uiState: relationshipUIState,
    follow: followAction,
    unfollow: unfollowAction,
    mute: muteAction,
    unmute: unmuteAction,
    block: blockAction,
    unblock: unblockAction,
    setNotify,
    setReblogs,
    removeFromFollowers,
    endorse,
    unendorse,
  } = useRelationship({
    accountID: accountID || '',
    currentInfo,
    username,
    onRelationshipChange,
  });

  const {
    following,
    showingReblogs,
    notifying,
    followedBy,
    blocking,
    blockedBy,
    muting,
    mutingNotifications,
    requested,
    domainBlocking,
    endorsed,
    note: privateNote,
  }: any = relationship || {};

  const acctWithInstance = acct.includes('@') ? acct : `${acct}@${instance}`;

  const supportsEndorsements = supports('@mastodon/endorsements');

  useEffect(() => {
    if (info && isSelf) {
      updateAccount(info);
    }
  }, [info, isSelf]);

  const loading = relationshipUIState === 'loading';

  const [showTranslatedBio, setShowTranslatedBio] = useState(false);
  const [showAddRemoveLists, setShowAddRemoveLists] = useState(false);
  const [showPrivateNoteModal, setShowPrivateNoteModal] = useState(false);
  const [lists, setLists] = useState<any[]>([]);
  const [searchEnabled, setSearchEnabled] = useState(false);

  useEffect(() => {
    if (!currentAuthenticated) return;
    (async () => {
      const enabled = await isSearchEnabled(currentInstance);
      setSearchEnabled(enabled);
    })();
  }, [currentInstance, currentAuthenticated]);

  let { headerStatic, avatarStatic }: any = info;
  if (!headerStatic || /missing\.png$/.test(headerStatic)) {
    if (avatarStatic && !/missing\.png$/.test(avatarStatic)) {
      headerStatic = avatarStatic;
    }
  }

  return (
    <>
      <div class="actions">
        <span>
          {followedBy ? (
            <span class="tag">
              <Trans>Follows you</Trans>
            </span>
          ) : !!lastStatusAt ? (
            <small class="insignificant">
              <Trans>
                Last post:{' '}
                <span class="ib">
                  {niceDateTime(lastStatusAt, {
                    hideTime: true,
                  })}
                </span>
              </Trans>
            </small>
          ) : (
            <span />
          )}
          {muting && (
            <span class="tag danger">
              <Trans>Muted</Trans>
            </span>
          )}
          {blocking && (
            <span class="tag danger">
              <Trans>Blocked</Trans>
            </span>
          )}
        </span>{' '}
        <span class="buttons">
          {!!privateNote && (
            <button
              type="button"
              class="private-note-tag"
              title={t`Notes`}
              onClick={() => {
                setShowPrivateNoteModal(true);
              }}
              dir="auto"
            >
              <span>{privateNote}</span>
            </button>
          )}
          {currentAuthenticated && isSelf && (
            <button
              type="button"
              class="plain"
              onClick={() => {
                states.showQrCodeModal = {
                  text: url,
                  arena: avatarStatic,
                  backgroundMask: headerStatic,
                  caption: acct.includes('@') ? acct : `${acct}@${instance}`,
                  onScannerClick: handleScannerClick,
                };
              }}
            >
              <Icon icon="qrcode" alt={t`QR code`} />
            </button>
          )}
          <Menu2
            portal={{
              target: document.body,
            }}
            containerProps={{
              style: {
                // Higher than the backdrop
                zIndex: 1001,
              },
            }}
            align="center"
            position="anchor"
            overflow="auto"
            menuButton={
              <button type="button" class="plain4" disabled={loading}>
                <Icon icon="more2" size="l" alt={t`More`} />
              </button>
            }
            onMenuChange={(e: any) => {
              if (following && e.open) {
                // Fetch lists that have this account
                (async () => {
                  try {
                    const lists = await currentMasto.v1.accounts
                      .$select(accountID.current)
                      .lists.list();
                    console.log('fetched account lists', lists);
                    setLists(lists);
                  } catch (e) {
                    console.error(e);
                  }
                })();
              }
            }}
          >
            {currentAuthenticated && !isSelf ? (
              <>
                <MentionSearchMenuItems
                  currentInfo={currentInfo}
                  acct={acct}
                  username={username}
                  searchEnabled={searchEnabled}
                  setShowTranslatedBio={setShowTranslatedBio}
                  setShowPrivateNoteModal={setShowPrivateNoteModal}
                  supportsProfilePrivateNote={supports('@mastodon/profile-private-note')}
                  privateNote={privateNote}
                />
                <FollowSettingsMenuItems
                  currentInfo={currentInfo}
                  id={id}
                  username={username}
                  following={following}
                  notifying={notifying}
                  showingReblogs={showingReblogs}
                  relationshipUIState={relationshipUIState}
                  setRelationshipUIState={setRelationshipUIState}
                  setRelationship={setRelationship}
                />
                <EndorsementMenuItems
                  currentInfo={currentInfo}
                  id={id}
                  username={username}
                  following={following}
                  endorsed={endorsed}
                  relationshipUIState={relationshipUIState}
                  showEndorsements={showEndorsements}
                  renderEndorsements={renderEndorsements}
                  setRenderEndorsements={setRenderEndorsements}
                  setRelationshipUIState={setRelationshipUIState}
                  setRelationship={setRelationship}
                />
                <ListsMenuItem
                  following={following}
                  lists={lists}
                  setShowAddRemoveLists={setShowAddRemoveLists}
                />
                <MenuDivider />
              </>
            ) : (
              <>
                <SelfMenuItems
                  currentInfo={currentInfo}
                  username={username}
                  searchEnabled={searchEnabled}
                  showEndorsements={showEndorsements}
                  renderEndorsements={renderEndorsements}
                  setRenderEndorsements={setRenderEndorsements}
                  setShowEditProfile={setShowEditProfile}
                  standalone={standalone}
                />
                {((searchEnabled && isSelf) ||
                  (supportsEndorsements && !renderEndorsements)) && (
                  <MenuDivider />
                )}
              </>
            )}
            <MenuItem
              onClick={() => {
                const handle = `@${currentInfo?.acct || acctWithInstance}`;
                try {
                  navigator.clipboard.writeText(handle);
                  showToast(t`Handle copied`);
                } catch (e) {
                  console.error(e);
                  showToast(t`Unable to copy handle`);
                }
              }}
            >
              <Icon icon="copy" />
              <small>
                <Trans>Copy handle</Trans>
                <br />
                <span class="more-insignificant bidi-isolate">
                  @{currentInfo?.acct || acctWithInstance}
                </span>
              </small>
            </MenuItem>
            <MenuItem href={url} target="_blank">
              <Icon icon="external" />
              <small class="menu-double-lines">{niceAccountURL(url)}</small>
            </MenuItem>
            <ShareCopyMenuItems
              url={url}
              acct={acct}
              instance={instance}
              avatarStatic={avatarStatic}
              headerStatic={headerStatic}
            />
            {!!relationship && (
              <>
                <MenuDivider />
                <MuteMenuItems
                  currentInfo={currentInfo}
                  id={id}
                  username={username}
                  muting={muting}
                  relationshipUIState={relationshipUIState}
                  setRelationshipUIState={setRelationshipUIState}
                  setRelationship={setRelationship}
                />
                <ModerationMenuItems
                  currentInfo={currentInfo}
                  info={info}
                  id={id}
                  username={username}
                  followedBy={followedBy}
                  blocking={blocking}
                  relationshipUIState={relationshipUIState}
                  setRelationshipUIState={setRelationshipUIState}
                  setRelationship={setRelationship}
                />
              </>
            )}
            {currentAuthenticated && isSelf && (
              <>
                <MenuDivider />
                <EditProfileMenuItem setShowEditProfile={setShowEditProfile} />
                <DevMenuItems currentInfo={currentInfo} />
              </>
            )}
          </Menu2>
          {!relationship && relationshipUIState === 'loading' && (
            <Loader abrupt />
          )}
          {!!relationship && !moved && accountID && (
            <FollowButton
              accountID={accountID}
              currentInfo={currentInfo}
              username={username}
              locked={locked}
              following={following}
              requested={requested}
              showEndorsements={showEndorsements}
              supportsEndorsements={supportsEndorsements}
              renderEndorsements={renderEndorsements}
              setRenderEndorsements={setRenderEndorsements}
            />
          )}
        </span>
      </div>
      {!!showTranslatedBio && (
        <Modal
          onClose={() => {
            setShowTranslatedBio(false);
          }}
        >
          <TranslatedBioSheet
            note={note}
            fields={fields}
            onClose={() => setShowTranslatedBio(false)}
          />
        </Modal>
      )}
      {!!showAddRemoveLists && (
        <Modal
          onClose={() => {
            setShowAddRemoveLists(false);
          }}
        >
          <AddRemoveListsSheet
            accountID={accountID.current}
            onClose={() => setShowAddRemoveLists(false)}
          />
        </Modal>
      )}
      {!!showPrivateNoteModal && (
        <Modal
          onClose={() => {
            setShowPrivateNoteModal(false);
          }}
        >
          <PrivateNoteSheet
            account={info}
            note={privateNote}
            onRelationshipChange={(relationship: any) => {
              setRelationship(relationship);
              // onRelationshipChange({ relationship, currentID: accountID.current });
            }}
            onClose={() => setShowPrivateNoteModal(false)}
          />
        </Modal>
      )}
    </>
  );
}

function niceAccountURL(url: string) {
  if (!url) return;
  const urlObj = URL.parse(url);
  if (!urlObj) return;
  const { host, pathname } = urlObj;
  const path = pathname.replace(/\/$/, '').replace(/^\//, '');
  return (
    <>
      <span class="more-insignificant">{punycode.toUnicode(host)}/</span>
      <wbr />
      <span>{path}</span>
    </>
  );
}

export default RelatedActions;
