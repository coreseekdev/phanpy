import { scaleDimension } from '../../utils/media-utils';
import prettyBytes from '../../utils/pretty-bytes';

import type { MaxError } from './types';

interface GetMaxErrorTextOptions {
  error: MaxError;
  t: (message: string) => string;
  i18n: { number: (value: number) => string };
}

/**
 * Generate human-readable error messages for media validation errors
 * @param options - Error message generation options
 * @returns Formatted error message string
 */
export function getMaxErrorText({
  error,
  t,
  i18n,
}: GetMaxErrorTextOptions): string {
  const { type, details } = error;
  switch (type) {
    case 'imageSizeLimit': {
      const { imageSize, imageSizeLimit } = details;
      return t`File size too large. Uploading might encounter issues. Try reduce the file size from ${prettyBytes(
        imageSize!,
      )} to ${prettyBytes(imageSizeLimit!)} or lower.`;
    }
    case 'imageMatrixLimit': {
      const { imageMatrix, imageMatrixLimit, width, height } = details;
      const { newWidth, newHeight } = scaleDimension(
        imageMatrix!,
        imageMatrixLimit!,
        width!,
        height!,
      );
      return t`Dimension too large. Uploading might encounter issues. Try reduce dimension from ${i18n.number(
        width!,
      )}×${i18n.number(height!)}px to ${i18n.number(newWidth)}×${i18n.number(
        newHeight,
      )}px.`;
    }
    case 'videoSizeLimit': {
      const { videoSize, videoSizeLimit } = details;
      return t`File size too large. Uploading might encounter issues. Try reduce the file size from ${prettyBytes(
        videoSize!,
      )} to ${prettyBytes(videoSizeLimit!)} or lower.`;
    }
    case 'videoMatrixLimit': {
      const { videoMatrix, videoMatrixLimit, width, height } = details;
      const { newWidth, newHeight } = scaleDimension(
        videoMatrix!,
        videoMatrixLimit!,
        width!,
        height!,
      );
      return t`Dimension too large. Uploading might encounter issues. Try reduce dimension from ${i18n.number(
        width!,
      )}×${i18n.number(height!)}px to ${i18n.number(newWidth)}×${i18n.number(
        newHeight,
      )}px.`;
    }
    case 'videoFrameRateLimit': {
      // Not possible to detect this on client-side for now
      return t`Frame rate too high. Uploading might encounter issues.`;
    }
    default:
      return '';
  }
}
