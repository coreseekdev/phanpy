import { Trans } from '@lingui/react/macro';

import Icon from './icon';
import MediaAttachment from './media-attachment';

interface MediaAttachmentsListProps {
  mediaAttachments: any[];
  uiState: string;
  language: string;
  supportedMimeTypes?: string[];
  descriptionLimit?: number;
  sensitiveMedia: boolean;
  setSensitiveMedia: (value: boolean) => void;
  updateMediaDescription: (index: number, value: string) => void;
  removeMedia: (index: number) => void;
}

export function MediaAttachmentsList({
  mediaAttachments,
  uiState,
  language,
  supportedMimeTypes,
  descriptionLimit,
  sensitiveMedia,
  setSensitiveMedia,
  updateMediaDescription,
  removeMedia,
}: MediaAttachmentsListProps) {
  if (mediaAttachments.length === 0) return null;

  return (
    <div class="media-attachments">
      {mediaAttachments.map((attachment, i) => {
        const { id, file } = attachment;
        const fileID = file?.size + file?.type + file?.name;
        return (
          <MediaAttachment
            key={id || fileID || i}
            attachment={attachment}
            disabled={uiState === 'loading'}
            lang={language}
            supportedMimeTypes={supportedMimeTypes}
            descriptionLimit={descriptionLimit}
            onDescriptionChange={(value) => {
              updateMediaDescription(i, value);
            }}
            onRemove={() => {
              removeMedia(i);
            }}
          />
        );
      })}
      <label class="media-sensitive">
        <input
          name="sensitiveMedia"
          type="checkbox"
          checked={sensitiveMedia}
          disabled={uiState === 'loading'}
          onChange={(e) => {
            const sensitiveMedia = e.target.checked;
            setSensitiveMedia(sensitiveMedia);
          }}
        />{' '}
        <span>
          <Trans>Mark media as sensitive</Trans>
        </span>{' '}
        <Icon icon={`eye-${sensitiveMedia ? 'close' : 'open'}`} />
      </label>
    </div>
  );
}
