import mem from './mem';

const MEDIA_CAPTION_LIMIT = 140;
const MEDIA_CAPTION_LIMIT_LONGER = 280;

export const isMediaCaptionLong = mem((caption?: string | null) =>
  caption?.length
    ? caption.length > MEDIA_CAPTION_LIMIT ||
      /[\n\r].*[\n\r]/.test(caption.trim())
    : false,
);

// https://caniuse.com/http-live-streaming
export const isStreamingVideoSupported = (() => {
  try {
    const video = document.createElement('video');
    if (!video.canPlayType) return false;
    return (
      video.canPlayType('application/vnd.apple.mpegurl') !== '' ||
      video.canPlayType('application/x-mpegURL') !== '' ||
      video.canPlayType('audio/mpegurl') !== ''
    );
  } catch (e) {
    return false;
  }
})();

export function getURLObj(url: string) {
  return URL.parse(url, location.origin);
}

export function getSafeViewTransitionName(inputString: string) {
  let safeName = inputString.replace(/[^a-zA-Z0-9_-]/g, '-');

  if (safeName.match(/^[0-9-]/)) {
    safeName = 'vt-' + safeName;
  }

  return safeName;
}

/**
 * Scale dimensions to fit within a matrix limit while preserving aspect ratio
 * @param matrix - Current number of pixels (width × height)
 * @param matrixLimit - Maximum number of pixels allowed
 * @param width - Current width
 * @param height - Current height
 * @returns Object with newWidth and newHeight (floored integers)
 */
export function scaleDimension(
  matrix: number,
  matrixLimit: number,
  width: number,
  height: number,
): { newWidth: number; newHeight: number } {
  const scalingFactor = Math.sqrt(matrixLimit / matrix);
  const newWidth = Math.floor(width * scalingFactor);
  const newHeight = Math.floor(height * scalingFactor);
  return { newWidth, newHeight };
}
