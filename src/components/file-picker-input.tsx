import { plural } from '@lingui/core/macro';
import type { JSX } from 'preact';
import type { ChangeEventHandler } from 'preact/compat';

interface MediaFile {
  fileData?: ArrayBuffer;
  fileName?: string;
  type: string;
  size: number;
  url: string;
  id: null;
  description: null;
}

interface FilePickerInputProps {
  hidden?: boolean;
  supportedMimeTypes?: string[];
  maxMediaAttachments: number;
  mediaAttachments: unknown[];
  disabled?: boolean;
  setMediaAttachments: (fn: (attachments: unknown[]) => unknown[]) => void;
}

function FilePickerInput({
  hidden,
  supportedMimeTypes,
  maxMediaAttachments,
  mediaAttachments,
  disabled = false,
  setMediaAttachments,
}: FilePickerInputProps): JSX.Element {
  return (
    <input
      type="file"
      hidden={hidden}
      accept={supportedMimeTypes?.join(',')}
      multiple={
        maxMediaAttachments === undefined ||
        maxMediaAttachments - mediaAttachments >= 2
      }
      disabled={disabled}
      onChange={async (e: JSX.TargetedEvent<HTMLInputElement>) => {
        const files = e.currentTarget.files;
        if (!files) return;

        let mediaFiles: MediaFile[];
        try {
          mediaFiles = await Promise.all(
            Array.from(files).map(async (file) => ({
              fileData: await file.arrayBuffer(),
              fileName: file.name,
              type: file.type,
              size: file.size,
              url: URL.createObjectURL(file),
              id: null, // indicate uploaded state
              description: null,
            })),
          );
        } catch (err) {
          console.error('Failed to read file(s):', err);
          return;
        }
        console.log('MEDIA ATTACHMENTS', files, mediaFiles);

        // Validate max media attachments
        if (mediaAttachments.length + mediaFiles.length > maxMediaAttachments) {
          alert(
            plural(maxMediaAttachments, {
              one: 'You can only attach up to 1 file.',
              other: 'You can only attach up to # files.',
            }),
          );
        } else {
          setMediaAttachments((attachments) => {
            return attachments.concat(mediaFiles);
          });
        }
        // Reset
        (e.target as HTMLInputElement).value = '';
      }}
    />
  );
}

export default FilePickerInput;
