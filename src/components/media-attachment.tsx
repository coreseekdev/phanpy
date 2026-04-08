import { Trans, useLingui } from '@lingui/react/macro';
import type { JSX } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';

import { getCurrentInstanceConfiguration } from '../utils/store-utils';
import supports from '../utils/supports';

import Icon from './icon';
import type {
  AttachmentData,
  MatrixInfo,
  MaxError,
  MediaAttachmentProps,
} from './media-attachment/types';
import { getMaxErrorText } from './media-attachment/error-messages';
import { MediaPreview } from './media-attachment/media-preview';
import { MediaModal } from './media-attachment/media-modal';
import { useDescription } from './media-attachment/use-description';
import { useMediaValidation } from './media-attachment/use-media-validation';

function MediaAttachment({
  attachment,
  disabled,
  lang,
  supportedMimeTypes,
  descriptionLimit = 1500,
  onDescriptionChange = () => {},
  onRemove = () => {},
}: MediaAttachmentProps): JSX.Element {
  const { i18n, t } = useLingui();
  const [uiState, setUIState] = useState<string>('default');
  const supportsEdit =
    supports('@mastodon') || supports('@gotosocial/edit-media-attributes');
  const { type, id, fileData, fileName, file } = attachment;
  const fileSize = attachment.size ?? file?.size;
  const url = useMemo(() => {
    let objectURL: string | undefined;
    // Prioritize fileData so restored drafts get a fresh blob URL
    if (fileData) {
      const blob = new Blob([fileData], { type });
      objectURL = URL.createObjectURL(blob);
    } else if (file) {
      objectURL = URL.createObjectURL(file);
    }
    if (objectURL) {
      return objectURL;
    }
    return attachment.url || null;
  }, [fileData, file, attachment.url, type]);

  useEffect(() => {
    return () => {
      if (url && url !== attachment.url) {
        URL.revokeObjectURL(url);
      }
    };
  }, [url]);

  console.log({ attachment });

  const configuration = getCurrentInstanceConfiguration();
  const {
    maxError,
    setMaxError,
    imageMatrix,
    setImageMatrix,
    videoMatrix,
    setVideoMatrix,
    checkMaxError,
    imageSizeLimit,
    imageMatrixLimit,
    videoSizeLimit,
    videoMatrixLimit,
  } = useMediaValidation(attachment, configuration);

  const { description, setDescription } = useDescription({
    attachment,
    onDescriptionChange,
    setUIState,
  });

  let [suffixType, subtype] = type.split('/');
  // If type is not supported, try to find a supported type with the same subtype
  // E.g. application/ogg -> audio/ogg
  const suffixTypes = new Set<string>();
  const subTypeMap: Record<string, string> = {};
  if (supportedMimeTypes?.length) {
    supportedMimeTypes.forEach((mimeType) => {
      const [t, st] = mimeType.split('/');
      subTypeMap[st] = t;
      suffixTypes.add(t);
    });
  }
  if (subtype && !suffixTypes.has(suffixType) && subTypeMap[subtype]) {
    suffixType = subTypeMap[subtype];
  }

  const [showModal, setShowModal] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    if (showModal && textareaRef.current) {
      timer = setTimeout(() => {
        textareaRef.current?.focus();
      }, 100);
    }
    return () => {
      clearTimeout(timer);
    };
  }, [showModal]);

  const descTextarea = (
    <>
      {!!id && !supportsEdit ? (
        <div class="media-desc">
          <span class="tag">
            <Trans>Uploaded</Trans>
          </span>
          <p title={description}>
            {attachment.description || <i>No description</i>}
          </p>
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          value={description || ''}
          lang={lang}
          placeholder={
            {
              image: t`Image description`,
              video: t`Video description`,
              gifv: t`Video description`,
              audio: t`Audio description`,
            }[suffixType]
          }
          autoCapitalize="sentences"
          autoComplete="on"
          autoCorrect="on"
          spellCheck="true"
          dir="auto"
          disabled={disabled || uiState === 'loading'}
          class={uiState === 'loading' ? 'loading' : ''}
          maxlength={descriptionLimit}
          onInput={(e) => {
            const { value } = e.currentTarget;
            setDescription(value);
          }}
        ></textarea>
      )}
    </>
  );

  const maxErrorToast = useRef<ReturnType<typeof showToast> | null>(null);

  return (
    <>
      <div class="media-attachment">
        <div
          tabIndex="0"
          onClick={() => {
            setShowModal(true);
          }}
        >
          <MediaPreview
            url={url}
            suffixType={suffixType}
            checkMaxError={checkMaxError}
            onImageLoad={(width, height) => {
              setImageMatrix({
                matrix: width * height,
                width,
                height,
              });
            }}
            onVideoLoad={(width, height) => {
              setVideoMatrix({
                matrix: width * height,
                width,
                height,
              });
            }}
          />
        </div>
        {descTextarea}
        <div class="media-aside">
          <button
            type="button"
            class="plain close-button"
            disabled={disabled}
            onClick={onRemove}
          >
            <Icon icon="x" alt={t`Remove`} />
          </button>
          {!!maxError && (
            <button
              type="button"
              class="media-error"
              title={getMaxErrorText({ error: maxError, t, i18n })}
              onClick={() => {
                if (maxErrorToast.current) {
                  maxErrorToast.current.hideToast?.();
                }
                maxErrorToast.current = showToast({
                  text: getMaxErrorText({ error: maxError, t, i18n }),
                  duration: 10_000,
                });
              }}
            >
              <Icon icon="alert" alt={t`Error`} />
            </button>
          )}
        </div>
      </div>
      <MediaModal
        show={showModal}
        url={url}
        suffixType={suffixType}
        subtype={subtype}
        description={description}
        disabled={disabled}
        lang={lang}
        uiState={uiState}
        file={file}
        onClose={() => {
          setShowModal(false);
        }}
        setDescription={setDescription}
        setUIState={setUIState}
        descTextarea={descTextarea}
      />
    </>
  );
}

export default MediaAttachment;
