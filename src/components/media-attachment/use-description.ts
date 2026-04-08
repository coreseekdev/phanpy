import { useEffect, useState } from 'preact/hooks';
import { useDebouncedCallback } from 'use-debounce';

import extractImageDescription from '../../utils/extract-image-desc';

import type { AttachmentData } from './types';

interface UseDescriptionOptions {
  attachment: AttachmentData;
  onDescriptionChange: (description: string) => void;
  debounceMs?: number;
  setUIState: (state: string) => void;
}

/**
 * Hook to manage media attachment description state and auto-extraction
 * @param options - Configuration options
 * @returns Object containing description state and setter
 */
export function useDescription({
  attachment,
  onDescriptionChange,
  debounceMs = 250,
  setUIState,
}: UseDescriptionOptions) {
  const { type, id, fileData, fileName, file, description: initialDescription } =
    attachment;

  const [description, setDescription] = useState(initialDescription);

  // Extract description from images that's not uploaded yet
  useEffect(() => {
    const hasFileData = fileData || file;
    if (
      !hasFileData ||
      !type.startsWith('image/') ||
      id ||
      attachment.description
    ) {
      return;
    }

    let cancelled = false;

    (async () => {
      setUIState('loading');
      try {
        // Reconstruct File from fileData, or fall back to legacy file object
        const fileObj = fileData
          ? new File([fileData], fileName || 'upload', { type })
          : file!;
        const extractedDescription = await extractImageDescription(fileObj);
        if (!cancelled && extractedDescription) {
          setDescription(extractedDescription);
        }
      } catch (error) {
        console.debug('Failed to extract image metadata:', error);
      } finally {
        if (!cancelled) {
          setUIState('default');
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const debouncedOnDescriptionChange = useDebouncedCallback(
    onDescriptionChange,
    debounceMs,
  );
  useEffect(() => {
    debouncedOnDescriptionChange(description);
  }, [description, debouncedOnDescriptionChange]);

  return { description, setDescription };
}
