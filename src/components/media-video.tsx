import { memo } from 'preact/compat';
import { useRef, useState } from 'preact/hooks';
import QuickPinchZoom from 'react-quick-pinch-zoom';

import formatDuration from '../utils/format-duration';
import { getSafeViewTransitionName, getURLObj, isStreamingVideoSupported } from '../utils/media-utils';

import AltBadge from './alt-badge';
import Icon from './icon';

interface MediaVideoProps {
  class?: string;
  media: any;
  to?: string;
  lang?: string;
  showOriginal?: boolean;
  autoAnimate?: boolean;
  showCaption?: boolean;
  altIndex?: number;
  onClick?: (e: MouseEvent) => void;
  Parent: any;
  orientation: string | null;
  mediaStyles: any;
  mediaVTN: string;
  width?: number;
  height?: number;
  showInlineDesc: boolean;
  description?: string | null;
}

function MediaVideo({
  class: className = '',
  media,
  to,
  lang,
  showOriginal,
  autoAnimate,
  altIndex,
  onClick,
  Parent,
  orientation,
  mediaStyles,
  mediaVTN,
  width,
  height,
  showInlineDesc,
  description,
}: MediaVideoProps) {
  let { previewUrl, remoteUrl, url, type, meta } = media;
  const { original = {} as any } = meta || {};

  const videoRef = useRef<HTMLVideoElement>(null);

  const hasDuration = original.duration > 0;
  const shortDuration = original.duration < 31;
  const isGIF = type === 'gifv' && shortDuration;
  const loopable = original.duration < 61;
  const formattedDuration = formatDuration(original.duration);
  const hoverAnimate = !showOriginal && !autoAnimate && isGIF;
  const autoGIFAnimate = !showOriginal && autoAnimate && isGIF;
  const showProgress = original.duration > 5;

  const gifHTML = `
    <video
      src="${url}"
      poster="${previewUrl}"
      width="${width}"
      height="${height}"
      data-orientation="${orientation}"
      style="view-transition-name: ${mediaVTN}"
      preload="auto"
      autoplay
      muted
      playsinline
      ${loopable ? 'loop' : ''}
      ondblclick="this.paused ? this.play() : this.pause()"
      ${
        showProgress
          ? "ontimeupdate=\"this.closest('.media-gif') && this.closest('.media-gif').style.setProperty('--progress', `${~~((this.currentTime / this.duration) * 100)}%`)\""
          : ''
      }
    ></video>
  `;

  const hasPreviewDimensions = media.meta?.small?.width && media.meta?.small?.height;
  const remoteMediaURL = showOriginal ? remoteUrl : previewRemoteUrl || remoteUrl;
  const remoteMediaURLObj = remoteMediaURL ? getURLObj(remoteMediaURL) : null;
  const isStreamingVideoMaybe =
    remoteMediaURLObj &&
    /\.m3u8$/i.test(remoteMediaURLObj.pathname) &&
    isStreamingVideoSupported;
  const isPreviewVideoMaybe =
    (previewUrl &&
      /\.(mp4|m4r|m4v|mov|webm)$/i.test(getURLObj(previewUrl)!.pathname)) ||
    isStreamingVideoMaybe;
  const videoURL = isStreamingVideoMaybe ? remoteMediaURL : url;
  const videoHTML = `
    <video
      src="${videoURL}"
      poster="${previewUrl}"
      width="${width}"
      height="${height}"
      data-orientation="${orientation}"
      style="view-transition-name: ${mediaVTN}"
      preload="auto"
      autoplay
      playsinline
      ${loopable ? 'loop' : ''}
      controls
    ></video>
  `;

  const quickPinchZoomProps: any = {
    enabled: true,
    draggableUnZoomed: false,
    inertiaFriction: 0.9,
    tapZoomFactor: 2,
    doubleTapToggleZoom: true,
    containerProps: {
      className: 'media-zoom',
      style: {
        overflow: 'visible',
      },
    },
  };

  return (
    <Parent
      class={`media ${className} media-${isGIF ? 'gif' : 'video'} ${
        autoGIFAnimate ? 'media-contain' : ''
      } ${hoverAnimate ? 'media-hover-animate' : ''}`}
      data-orientation={orientation}
      data-formatted-duration={!showOriginal ? formattedDuration : undefined}
      data-label={isGIF && !showOriginal && !autoGIFAnimate ? 'GIF' : undefined}
      data-has-alt={!showInlineDesc || undefined}
      style={!showOriginal && mediaStyles}
      onClick={(e: MouseEvent) => {
        if (hoverAnimate) {
          try {
            videoRef.current!.pause();
          } catch (e) {}
        }
        onClick?.(e);
      }}
      onMouseEnter={() => {
        if (hoverAnimate) {
          try {
            videoRef.current!.play();
          } catch (e) {}
        }
      }}
      onMouseLeave={() => {
        if (hoverAnimate) {
          try {
            videoRef.current!.pause();
          } catch (e) {}
        }
      }}
      onFocus={() => {
        if (hoverAnimate) {
          try {
            videoRef.current!.play();
          } catch (e) {}
        }
      }}
      onBlur={() => {
        if (hoverAnimate) {
          try {
            videoRef.current!.pause();
          } catch (e) {}
        }
      }}
    >
      {showOriginal || autoGIFAnimate ? (
        isGIF && showOriginal ? (
          <QuickPinchZoom {...quickPinchZoomProps} enabled>
            <div
              ref={videoRef as any}
              dangerouslySetInnerHTML={{
                __html: gifHTML,
              }}
            />
          </QuickPinchZoom>
        ) : isGIF ? (
          <div
            class="video-container"
            dangerouslySetInnerHTML={{
              __html: gifHTML,
            }}
          />
        ) : (
          <div
            class="video-container"
            dangerouslySetInnerHTML={{ __html: videoHTML }}
          />
        )
      ) : isGIF ? (
        <video
          ref={videoRef}
          src={url}
          poster={previewUrl}
          width={width}
          height={height}
          data-orientation={orientation}
          data-view-transition-name={mediaVTN}
          preload="auto"
          playsinline
          loop
          muted
          onTimeUpdate={
            showProgress
              ? (e: Event) => {
                  const target = e.target as HTMLVideoElement;
                  const container = target?.closest('.media-gif');
                  if (container) {
                    const percentage =
                      (target.currentTime / target.duration) * 100;
                    (container as HTMLElement).style.setProperty(
                      '--progress',
                      `${percentage}%`,
                    );
                  }
                }
              : undefined
          }
        />
      ) : (
        <>
          {previewUrl && !isPreviewVideoMaybe ? (
            <img
              src={previewUrl}
              alt={showInlineDesc ? '' : description}
              width={width}
              height={height}
              data-orientation={orientation}
              loading="lazy"
              decoding="async"
              data-view-transition-name={mediaVTN}
              onLoad={(e: Event) => {
                if (!hasPreviewDimensions) {
                  const $media = (e.target as HTMLElement).closest('.media');
                  if ($media) {
                    const { naturalHeight, naturalWidth } = e.target as HTMLImageElement;
                    $media.dataset.orientation =
                      naturalWidth > naturalHeight
                        ? 'landscape'
                        : 'portrait';
                    $media.style.setProperty(
                      '--width',
                      `${naturalWidth}px`,
                    );
                    $media.style.setProperty(
                      '--height',
                      `${naturalHeight}px`,
                    );
                    $media.style.aspectRatio = `${naturalWidth}/${naturalHeight}`;
                  }
                }
              }}
            />
          ) : (
            <video
              src={videoURL + '#t=0.1'}
              width={width}
              height={height}
              data-orientation={orientation}
              data-view-transition-name={mediaVTN}
              preload="metadata"
              muted
              disablePictureInPicture
              onLoadedMetadata={(e: Event) => {
                if (!hasDuration) {
                  const { duration } = e.target as HTMLVideoElement;
                  if (duration) {
                    const dur = formatDuration(duration);
                    const container = (e.target as HTMLElement).closest('.media-video');
                    if (container) {
                      container.dataset.formattedDuration = dur;
                    }
                  }
                }
              }}
            />
          )}
          <div class="media-play">
            <Icon icon="play" size="xl" alt="▶" />
          </div>
        </>
      )}
      {!showOriginal && !showInlineDesc && (
        <AltBadge alt={description} lang={lang} index={altIndex} />
      )}
    </Parent>
  );
}

export default memo(MediaVideo);
