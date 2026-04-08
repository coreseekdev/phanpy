import { useEffect, useState } from 'preact/hooks';

import type { AttachmentData, MatrixInfo, MaxError } from './types';

interface Configuration {
  mediaAttachments?: {
    imageSizeLimit?: number;
    imageMatrixLimit?: number;
    videoSizeLimit?: number;
    videoMatrixLimit?: number;
  };
}

/**
 * Hook to validate media attachments against server limits
 * @param attachment - The attachment data to validate
 * @param configuration - Server configuration with limits
 * @returns Object containing maxError, imageMatrix, videoMatrix, and setters
 */
export function useMediaValidation(
  attachment: AttachmentData,
  configuration: Configuration,
) {
  const { type, file } = attachment;
  const fileSize = attachment.size ?? file?.size;

  const checkMaxError = !!fileSize;
  const mediaAttachments = (configuration?.mediaAttachments ||
    {}) as Configuration['mediaAttachments'];
  const {
    imageSizeLimit,
    imageMatrixLimit,
    videoSizeLimit,
    videoMatrixLimit,
  } = mediaAttachments;

  const [maxError, setMaxError] = useState<MaxError | null>(() => {
    if (!checkMaxError) return null;
    if (
      type.startsWith('image') &&
      imageSizeLimit &&
      fileSize! > imageSizeLimit
    ) {
      return {
        type: 'imageSizeLimit',
        details: {
          imageSize: fileSize!,
          imageSizeLimit,
        },
      };
    } else if (
      type.startsWith('video') &&
      videoSizeLimit &&
      fileSize! > videoSizeLimit
    ) {
      return {
        type: 'videoSizeLimit',
        details: {
          videoSize: fileSize!,
          videoSizeLimit,
        },
      };
    }
    return null;
  });

  const [imageMatrix, setImageMatrix] = useState<MatrixInfo>({});
  useEffect(() => {
    if (!checkMaxError || !imageMatrixLimit) return;
    if (imageMatrix?.matrix! > imageMatrixLimit) {
      setMaxError({
        type: 'imageMatrixLimit',
        details: {
          imageMatrix: imageMatrix?.matrix,
          imageMatrixLimit,
          width: imageMatrix?.width,
          height: imageMatrix?.height,
        },
      });
    }
  }, [imageMatrix, imageMatrixLimit, checkMaxError]);

  const [videoMatrix, setVideoMatrix] = useState<MatrixInfo>({});
  useEffect(() => {
    if (!checkMaxError || !videoMatrixLimit) return;
    if (videoMatrix?.matrix! > videoMatrixLimit) {
      setMaxError({
        type: 'videoMatrixLimit',
        details: {
          videoMatrix: videoMatrix?.matrix,
          videoMatrixLimit,
          width: videoMatrix?.width,
          height: videoMatrix?.height,
        },
      });
    }
  }, [videoMatrix, videoMatrixLimit, checkMaxError]);

  return {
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
  };
}
