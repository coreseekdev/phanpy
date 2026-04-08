import type { JSX } from 'preact';

interface MediaPreviewProps {
  url: string | null;
  suffixType: string;
  checkMaxError: boolean;
  onImageLoad: (width: number, height: number) => void;
  onVideoLoad: (width: number, height: number) => void;
}

/**
 * Media preview component that displays image, video, or audio previews
 * and captures dimension information for validation
 */
export function MediaPreview({
  url,
  suffixType,
  checkMaxError,
  onImageLoad,
  onVideoLoad,
}: MediaPreviewProps): JSX.Element {
  return (
    <div class="media-preview">
      {suffixType === 'image' ? (
        <img
          src={url || undefined}
          alt=""
          onLoad={(e) => {
            if (!checkMaxError) return;
            const { naturalWidth, naturalHeight } = e.currentTarget;
            onImageLoad(naturalWidth, naturalHeight);
          }}
        />
      ) : suffixType === 'video' || suffixType === 'gifv' ? (
        <video
          src={url ? url + '#t=0.1' : undefined}
          playsinline
          muted
          disablePictureInPicture
          preload="metadata"
          onLoadedMetadata={(e) => {
            if (!checkMaxError) return;
            const { videoWidth, videoHeight } = e.currentTarget;
            if (videoWidth && videoHeight) {
              onVideoLoad(videoWidth, videoHeight);
            }
          }}
        />
      ) : suffixType === 'audio' ? (
        <audio src={url || undefined} controls />
      ) : null}
    </div>
  );
}
