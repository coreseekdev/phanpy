import { msg } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { MenuDivider, MenuItem } from '@szhsin/react-menu';
import { useRef, useState } from 'preact/hooks';

import localeCode2Text from '../utils/localeCode2Text';
import haptics from '../utils/haptics';
import showToast from '../utils/show-toast';
import states from '../utils/states';
import store from '../utils/store';
import supports from '../utils/supports';
import visibilityIconsMap from '../utils/visibility-icons-map';
import visibilityText from '../utils/visibility-text';
import { supportsNativeQuote } from '../utils/quote-utils';
import useThrottledResizeObserver from '../utils/useThrottledResizeObserver';

import CameraCaptureInput, {
  supportsCameraCapture,
} from './camera-capture-input';
import CharCountMeter from './char-count-meter';
import FilePickerInput from './file-picker-input';
import Icon from './icon';
import Loader from './loader';
import Menu2 from './menu2';

const ADD_LABELS = {
  camera: msg`Take photo or video`,
  media: msg`Add media`,
  customEmoji: msg`Add custom emoji`,
  gif: msg`Add GIF`,
  poll: msg`Add poll`,
  sensitive: msg`Add content warning`,
  scheduledPost: msg`Schedule post`,
};

interface ComposeToolbarProps {
  uiState: string;
  maxMediaAttachments?: number;
  maxCharacters?: number;
  mediaAttachments: any[];
  poll: any;
  visibility: string;
  quoteApprovalPolicy: string;
  sensitive: boolean;
  scheduledAt: Date | null;
  editStatus: any;
  maxOptions?: number;
  supportedMimeTypes?: string[];
  supportedLanguagesMap: Record<string, any>;
  topSupportedLanguages: any[];
  restSupportedLanguages: any[];
  language: string;
  DEFAULT_LANG: string;
  showScheduledAt: boolean;
  quoteStatus?: any;
  currentQuoteStatus?: any;
  localQuoteStatus?: any;
  quoteCleared: boolean;

  // State setters
  setVisibility: (visibility: string) => void;
  setQuoteApprovalPolicy: (policy: string) => void;
  setLanguage: (language: string) => void;
  setMediaAttachments: (attachments: any[]) => void;
  setQuoteCleared: (cleared: boolean) => void;

  // Refs
  textareaRef: any;
  lastFocusedEmojiFieldRef: any;

  // Actions
  onCWButtonClick: () => void;
  onPollButtonClick: () => void;
  onScheduledAtClick: () => void;
  setShowEmoji2Picker: (show: boolean | any) => void;
  setShowGIFPicker: (show: boolean) => void;
  replyToStatus?: any;
}

export function ComposeToolbar({
  uiState,
  maxMediaAttachments,
  maxCharacters,
  mediaAttachments,
  poll,
  visibility,
  quoteApprovalPolicy,
  sensitive,
  scheduledAt,
  editStatus,
  maxOptions,
  supportedMimeTypes,
  supportedLanguagesMap,
  topSupportedLanguages,
  restSupportedLanguages,
  language,
  DEFAULT_LANG,
  showScheduledAt,
  quoteStatus,
  currentQuoteStatus,
  localQuoteStatus,
  quoteCleared,
  setVisibility,
  setQuoteApprovalPolicy,
  setLanguage,
  setMediaAttachments,
  setQuoteCleared,
  textareaRef,
  lastFocusedEmojiFieldRef,
  onCWButtonClick,
  onPollButtonClick,
  onScheduledAtClick,
  setShowEmoji2Picker,
  setShowGIFPicker,
  replyToStatus,
}: ComposeToolbarProps) {
  const { _, t } = useLingui();

  const supportedImagesVideosTypes = supportedMimeTypes?.filter((mimeType) =>
    /^(image|video)/i.test(mimeType),
  );

  const mediaButtonDisabled =
    uiState === 'loading' ||
    (maxMediaAttachments !== undefined &&
      mediaAttachments.length >= maxMediaAttachments) ||
    !!poll;

  const cwButtonDisabled = uiState === 'loading' || !!sensitive;

  // If maxOptions is not defined or defined and is greater than 1, show poll button
  const showPollButton = maxOptions == null || maxOptions > 1;
  const pollButtonDisabled =
    uiState === 'loading' || !!poll || !!mediaAttachments.length;

  const highlightVisibilityField = visibility !== 'public';

  const highlightQuoteApprovalPolicyField = quoteApprovalPolicy !== 'public';
  const disableQuotePolicy =
    visibility === 'private' || visibility === 'direct';

  const addSubToolbarRef = useRef();
  const [showAddButton, setShowAddButton] = useState(true);
  const BUTTON_WIDTH = 42; // roughly one button width
  useThrottledResizeObserver({
    ref: addSubToolbarRef,
    box: 'border-box',
    onResize: ({ width }) => {
      // If scrollable, it's truncated
      const { scrollWidth } = addSubToolbarRef.current;
      const truncated = scrollWidth > width;
      const overTruncated = width < BUTTON_WIDTH * 4;
      setShowAddButton(overTruncated || truncated);
      addSubToolbarRef.current.hidden = overTruncated;
    },
  });

  const scheduledAtButtonDisabled = uiState === 'loading' || !!scheduledAt;

  const oninputTextarea = () => {
    if (!textareaRef.current) return;
    textareaRef.current.dispatchEvent(new Event('input'));
  };

  return (
    <div class="toolbar compose-footer">
      <span class="add-toolbar-button-group spacer">
        {showAddButton && (
          <Menu2
            portal={{
              target: document.body,
            }}
            containerProps={{
              style: {
                zIndex: 1001,
              },
            }}
            menuButton={({ open }) => (
              <button
                type="button"
                class={`toolbar-button add-button ${open ? 'active' : ''}`}
              >
                <Icon icon="plus" title={t`Add`} />
              </button>
            )}
          >
            {supportsCameraCapture && (
              <MenuItem
                disabled={mediaButtonDisabled}
                className="compose-menu-add-media"
              >
                <label class="compose-menu-add-media-field">
                  <CameraCaptureInput
                    hidden
                    supportedMimeTypes={supportedImagesVideosTypes}
                    disabled={mediaButtonDisabled}
                    setMediaAttachments={setMediaAttachments}
                  />
                </label>
                <Icon icon="camera" /> <span>{_(ADD_LABELS.camera)}</span>
              </MenuItem>
            )}
            <MenuItem
              disabled={mediaButtonDisabled}
              className="compose-menu-add-media"
            >
              <label class="compose-menu-add-media-field">
                <FilePickerInput
                  hidden
                  supportedMimeTypes={supportedMimeTypes}
                  maxMediaAttachments={maxMediaAttachments}
                  mediaAttachments={mediaAttachments}
                  disabled={mediaButtonDisabled}
                  setMediaAttachments={setMediaAttachments}
                />
              </label>
              <Icon icon="media" /> <span>{_(ADD_LABELS.media)}</span>
            </MenuItem>
            <MenuItem disabled={cwButtonDisabled} onClick={onCWButtonClick}>
              <Icon icon="alert" /> <span>{_(ADD_LABELS.sensitive)}</span>
            </MenuItem>
            {showPollButton && (
              <MenuItem
                disabled={pollButtonDisabled}
                onClick={onPollButtonClick}
              >
                <Icon icon="poll" /> <span>{_(ADD_LABELS.poll)}</span>
              </MenuItem>
            )}
            <MenuDivider />
            <MenuItem
              onClick={() => {
                setShowEmoji2Picker({
                  targetElement: lastFocusedEmojiFieldRef,
                });
              }}
            >
              <Icon icon="emoji2" /> <span>{_(ADD_LABELS.customEmoji)}</span>
            </MenuItem>
            {!!states.settings.composerGIFPicker && (
              <MenuItem
                disabled={mediaButtonDisabled}
                onClick={() => {
                  setShowGIFPicker(true);
                }}
              >
                <span class="icon icon-gif" role="img" />
                <span>{_(ADD_LABELS.gif)}</span>
              </MenuItem>
            )}
            {showScheduledAt && (
              <>
                <MenuDivider />
                <MenuItem
                  disabled={scheduledAtButtonDisabled}
                  onClick={onScheduledAtClick}
                >
                  <Icon icon="schedule" /> <span>{_(ADD_LABELS.scheduledPost)}</span>
                </MenuItem>
              </>
            )}
          </Menu2>
        )}
        <span
          class="add-sub-toolbar-button-group"
          ref={addSubToolbarRef}
          hidden
        >
          {supportsCameraCapture && (
            <label class="toolbar-button">
              <CameraCaptureInput
                supportedMimeTypes={supportedImagesVideosTypes}
                mediaAttachments={mediaAttachments}
                disabled={mediaButtonDisabled}
                setMediaAttachments={setMediaAttachments}
              />
              <Icon icon="camera" alt={_(ADD_LABELS.camera)} />
            </label>
          )}
          <label class="toolbar-button">
            <FilePickerInput
              supportedMimeTypes={supportedMimeTypes}
              maxMediaAttachments={maxMediaAttachments}
              mediaAttachments={mediaAttachments}
              disabled={mediaButtonDisabled}
              setMediaAttachments={setMediaAttachments}
            />
            <Icon icon="media" alt={_(ADD_LABELS.media)} />
          </label>
          <button
            type="button"
            class="toolbar-button"
            disabled={cwButtonDisabled}
            onClick={onCWButtonClick}
          >
            <Icon icon="alert" alt={_(ADD_LABELS.sensitive)} />
          </button>
          {showPollButton && (
            <button
              type="button"
              class="toolbar-button"
              disabled={pollButtonDisabled}
              onClick={onPollButtonClick}
            >
              <Icon icon="poll" alt={_(ADD_LABELS.poll)} />
            </button>
          )}
          <div class="toolbar-divider" />
          <button
            type="button"
            class="toolbar-button"
            disabled={uiState === 'loading'}
            onClick={() => {
              setShowEmoji2Picker({
                targetElement: lastFocusedEmojiFieldRef,
              });
            }}
          >
            <Icon icon="emoji2" alt={_(ADD_LABELS.customEmoji)} />
          </button>
          {!!states.settings.composerGIFPicker && (
            <button
              type="button"
              class="toolbar-button gif-picker-button"
              disabled={mediaButtonDisabled}
              onClick={() => {
                setShowGIFPicker(true);
              }}
            >
              <span
                class="icon icon-gif"
                aria-label={_(ADD_LABELS.gif)}
              />
            </button>
          )}
          {showScheduledAt && (
            <>
              <div class="toolbar-divider" />
              <button
                type="button"
                class={`toolbar-button ${scheduledAt ? 'highlight' : ''}`}
                disabled={scheduledAtButtonDisabled}
                onClick={onScheduledAtClick}
              >
                <Icon icon="schedule" alt={_(ADD_LABELS.scheduledPost)} />
              </button>
            </>
          )}
        </span>
      </span>
      {uiState === 'loading' ? (
        <Loader abrupt />
      ) : (
        <CharCountMeter
          maxCharacters={maxCharacters}
          hidden={uiState === 'loading'}
        />
      )}
      {supportsNativeQuote() && (
        <label
          class={`toolbar-button ${highlightQuoteApprovalPolicyField ? 'highlight' : ''}`}
        >
          <Icon icon="quote2" alt="Quote settings" />
          {quoteApprovalPolicy === 'followers' && (
            <Icon icon="group" class="insignificant" />
          )}
          {quoteApprovalPolicy === 'nobody' && (
            <Icon icon="block" class="insignificant" />
          )}
          <select
            name="quoteApprovalPolicy"
            value={quoteApprovalPolicy}
            onChange={(e) => {
              setQuoteApprovalPolicy(e.target.value);
            }}
            disabled={uiState === 'loading'}
            dir="auto"
          >
            <option value="public" disabled={disableQuotePolicy}>
              <Trans>Anyone can quote</Trans>
            </option>
            <option value="followers" disabled={disableQuotePolicy}>
              <Trans>Your followers can quote</Trans>
            </option>
            <option value="nobody">
              <Trans>Only you can quote</Trans>
            </option>
          </select>
        </label>
      )}
      <label
        class={`toolbar-button ${highlightVisibilityField ? 'highlight' : ''}`}
        title={_(visibilityText[visibility])}
      >
        {visibility === 'public' || visibility === 'direct' ? (
          <Icon
            icon={visibilityIconsMap[visibility]}
            alt={_(visibilityText[visibility])}
          />
        ) : (
          <span class="icon-text">{_(visibilityText[visibility])}</span>
        )}
        <select
          name="visibility"
          value={visibility}
          onChange={(e) => {
            setVisibility(e.target.value);
            if (
              e.target.value === 'private' ||
              e.target.value === 'direct'
            ) {
              setQuoteApprovalPolicy('nobody');
            }

            if (e.target.value === 'direct' && currentQuoteStatus?.id) {
              const quoteURL = currentQuoteStatus.url;
              if (quoteURL) {
                const currentText = textareaRef.current.value;
                if (!currentText.includes(quoteURL)) {
                  textareaRef.current.value =
                    currentText + (currentText ? '\n' : '') + quoteURL;
                  oninputTextarea();
                }
              }
              setQuoteCleared(true);
              showToast(t`Quotes can't be embedded in private mentions.`);
            } else if (e.target.value !== 'direct' && quoteCleared) {
              const quoteURL = (localQuoteStatus || quoteStatus)?.url;
              if (quoteURL && textareaRef.current) {
                const currentValue = textareaRef.current.value;
                const linkPos = currentValue.indexOf(quoteURL);
                if (linkPos !== -1) {
                  let newValue =
                    currentValue.slice(0, linkPos) +
                    currentValue.slice(linkPos + quoteURL.length);
                  newValue = newValue.replace(/\n+$/, '');
                  textareaRef.current.value = newValue;
                  oninputTextarea();
                }
              }
              setQuoteCleared(false);
            }
          }}
          disabled={uiState === 'loading' || !!editStatus}
          dir="auto"
        >
          <option value="public">
            <Trans>Public</Trans>
          </option>
          {(supports('@pleroma/local-visibility-post') ||
            supports('@akkoma/local-visibility-post')) && (
            <option value="local">
              <Trans>Local</Trans>
            </option>
          )}
          <option value="unlisted">
            <Trans>Quiet public</Trans>
          </option>
          <option value="private">
            <Trans>Followers</Trans>
          </option>
          <option value="direct">
            <Trans>Private mention</Trans>
          </option>
        </select>
      </label>{' '}
      <label
        class={`toolbar-button ${
          highlightVisibilityField ? 'highlight' : ''
        }`}
      >
        <span class="icon-text">
          {supportedLanguagesMap[language]?.native || language}
        </span>
        <select
          name="language"
          value={language}
          onChange={(e) => {
            const { value } = e.target;
            setLanguage(value || DEFAULT_LANG);
            store.session.set('currentLanguage', value || DEFAULT_LANG);
          }}
          disabled={uiState === 'loading'}
          dir="auto"
        >
          {topSupportedLanguages.map(([code, common, native]) => {
            const commonText = localeCode2Text({
              code,
              fallback: common,
            });
            const showCommon = commonText !== native;
            return (
              <option value={code} key={code}>
                {showCommon ? `${native} - ${commonText}` : commonText}
              </option>
            );
          })}
          <hr />
          {restSupportedLanguages.map(([code, common, native]) => {
            const commonText = localeCode2Text({
              code,
              fallback: common,
            });
            const showCommon = commonText !== native;
            return (
              <option value={code} key={code}>
                {showCommon ? `${native} - ${commonText}` : commonText}
              </option>
            );
          })}
        </select>
      </label>{' '}
      <button
        type="submit"
        disabled={uiState === 'loading'}
        onClick={() => haptics.trigger('medium')}
      >
        {scheduledAt
          ? t`Schedule`
          : replyToStatus
            ? t`Reply`
            : editStatus
              ? t`Update`
              : t({
                  message: 'Post',
                  context: 'Submit button in composer',
                })}
      </button>
    </div>
  );
}
