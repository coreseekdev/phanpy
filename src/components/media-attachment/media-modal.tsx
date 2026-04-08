import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';
import type { JSX } from 'preact';
import { useRef } from 'preact/hooks';

import localeCode2Text from '../../utils/localeCode2Text';
import showToast from '../../utils/show-toast';
import states from '../../utils/states';

import Icon from '../icon';
import Menu2 from '../menu2';
import Modal from '../modal';

interface MediaModalProps {
  show: boolean;
  url: string | null;
  suffixType: string;
  subtype: string;
  description?: string;
  disabled?: boolean;
  lang?: string;
  uiState: string;
  file?: File;
  onClose: () => void;
  setDescription: (description: string) => void;
  setUIState: (state: string) => void;
  descTextarea: JSX.Element;
}

const { PHANPY_IMG_ALT_API_URL: IMG_ALT_API_URL } = import.meta.env;

/**
 * Modal for editing media attachment descriptions with AI generation support
 */
export function MediaModal({
  show,
  url,
  suffixType,
  subtype,
  description,
  disabled,
  lang,
  uiState,
  file,
  onClose,
  setDescription,
  setUIState,
  descTextarea,
}: MediaModalProps): JSX.Element | null {
  const { t } = useLingui();
  const toastRef = useRef<ReturnType<typeof showToast> | null>(null);

  if (!show) return null;

  const handleGenerateDescription = async (targetLang?: string) => {
    setUIState('loading');
    toastRef.current = showToast({
      text: t`Generating description. Please wait…`,
      duration: -1,
    });

    try {
      const body = new FormData();
      body.append('image', file);
      const params = targetLang ? `?lang=${targetLang}` : '';
      const response = await fetch(IMG_ALT_API_URL + params, {
        method: 'POST',
        body,
      }).then((r) => r.json());
      if (response.error) {
        throw new Error(response.error);
      }
      setDescription(response.description);
    } catch (e: any) {
      console.error(e);
      showToast(
        t`Failed to generate description${
          e?.message ? `: ${e.message}` : ''
        }`,
      );
    } finally {
      setUIState('default');
      toastRef.current?.hideToast?.();
    }
  };

  return (
    <Modal onClose={onClose}>
      <div id="media-sheet" class="sheet sheet-max">
        <button type="button" class="sheet-close" onClick={onClose}>
          <Icon icon="x" alt={t`Close`} />
        </button>
        <header>
          <h2>
            {
              {
                image: t`Edit image description`,
                video: t`Edit video description`,
                gifv: t`Edit video description`,
                audio: t`Edit audio description`,
              }[suffixType]
            }
          </h2>
        </header>
        <main tabIndex="-1">
          <div class="media-preview">
            {suffixType === 'image' ? (
              <img src={url || undefined} alt="" />
            ) : suffixType === 'video' || suffixType === 'gifv' ? (
              <video src={url || undefined} playsinline controls />
            ) : suffixType === 'audio' ? (
              <audio src={url || undefined} controls />
            ) : null}
          </div>
          <div class="media-form">
            {descTextarea}
            <footer>
              {suffixType === 'image' &&
                /^(png|jpe?g|gif|webp)$/i.test(subtype) &&
                !!states.settings.mediaAltGenerator &&
                !!IMG_ALT_API_URL && (
                  <Menu2
                    portal={{
                      target: document.body,
                    }}
                    containerProps={{
                      style: {
                        zIndex: 1001,
                      },
                    }}
                    align="center"
                    position="anchor"
                    overflow="auto"
                    menuButton={
                      <button type="button" class="plain">
                        <Icon icon="more" size="l" alt={t`More`} />
                      </button>
                    }
                  >
                    <MenuItem
                      disabled={uiState === 'loading'}
                      onClick={() => handleGenerateDescription()}
                    >
                      <Icon icon="sparkles2" />
                      {lang && lang !== 'en' ? (
                        <small>
                          <Trans>Generate description…</Trans>
                          <br />
                          (English)
                        </small>
                      ) : (
                        <span>
                          <Trans>Generate description…</Trans>
                        </span>
                      )}
                    </MenuItem>
                    {!!lang && lang !== 'en' && (
                      <MenuItem
                        disabled={uiState === 'loading'}
                        onClick={() => handleGenerateDescription(lang)}
                      >
                        <Icon icon="sparkles2" />
                        <small>
                          <Trans>Generate description…</Trans>
                          <br />
                          <Trans>
                            ({localeCode2Text(lang)}){' '}
                            <span class="more-insignificant">
                              — experimental
                            </span>
                          </Trans>
                        </small>
                      </MenuItem>
                    )}
                  </Menu2>
                )}
              <button
                type="button"
                class="light block"
                onClick={onClose}
                disabled={uiState === 'loading'}
              >
                <Trans>Done</Trans>
              </button>
            </footer>
          </div>
        </main>
      </div>
    </Modal>
  );
}
