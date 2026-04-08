import { Trans } from '@lingui/react/macro';
import { getBlurHashAverageColor } from 'fast-blurhash';
import { memo } from 'preact/compat';
import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'preact/hooks';
import QuickPinchZoom, { make3dTransformValue } from 'react-quick-pinch-zoom';

import { getSafeViewTransitionName, getURLObj } from '../utils/media-utils';

import AltBadge from './alt-badge';
import Icon from './icon';

const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

interface MediaImageProps {
  class?: string;
  media: any;
  to?: string;
  lang?: string;
  showOriginal?: boolean;
  showCaption?: boolean;
  allowLongerCaption?: boolean;
  altIndex?: number;
  checkAspectRatio?: boolean;
  onClick?: (e: MouseEvent) => void;
  Parent: any;
  orientation: string | null;
  mediaStyles: any;
  averageColorStyle: any;
  mediaVTN: string;
  width?: number;
  height?: number;
  focalPosition?: string;
  showInlineDesc: boolean;
  description?: string | null;
}

function MediaImage({
  class: className = '',
  media,
  to,
  lang,
  showOriginal,
  altIndex,
  checkAspectRatio = true,
  onClick,
  Parent,
  orientation,
  mediaStyles,
  averageColorStyle,
  mediaVTN,
  width,
  height,
  focalPosition,
  showInlineDesc,
  description,
}: MediaImageProps) {
  let { previewUrl, remoteUrl, url } = media;

  const mediaURL = showOriginal ? url : previewUrl || url;
  const remoteMediaURL = showOriginal ? remoteUrl : previewRemoteUrl || remoteUrl;

  const hasPreviewDimensions = media.meta?.small?.width && media.meta?.small?.height;
  const hasDimensions = width && height;

  const rgbAverageColor = media.blurhash ? getBlurHashAverageColor(media.blurhash) : null;

  const mediaRef = useRef<HTMLDivElement>(null);
  const onUpdate = useCallback(({ x, y, scale }: { x: number; y: number; scale: number }) => {
    const { current: media } = mediaRef;

    if (media) {
      const value = make3dTransformValue({ x, y, scale });

      if (scale === 1) {
        media.style.removeProperty('transform');
      } else {
        media.style.setProperty('transform', value);
      }

      (media.closest('.media-zoom') as HTMLElement)!.style.touchAction =
        scale <= 1.01 ? 'pan-x' : '';
    }
  }, []);

  const [pinchZoomEnabled, setPinchZoomEnabled] = useState(false);
  const quickPinchZoomProps: any = {
    enabled: pinchZoomEnabled,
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
    onUpdate,
  };

  const [mediaLoadError, setMediaLoadError] = useState(false);

  const parentRef = useRef<HTMLElement>(null);
  const [imageSmallerThanParent, setImageSmallerThanParent] = useState(false);
  useLayoutEffect(() => {
    if (!showOriginal) return;
    if (!parentRef.current) return;
    const { offsetWidth, offsetHeight } = parentRef.current;
    const smaller = width < offsetWidth && height < offsetHeight;
    if (smaller) setImageSmallerThanParent(smaller);
  }, [width, height]);

  const postViewState = () =>
    window.matchMedia('(min-width: calc(40em + 350px))').matches
      ? 'large'
      : 'small';
  const interceptOnClick = useCallback(
    (e: MouseEvent) => {
      const isOnPostPage = (e.target as HTMLElement).closest('.status-deck');
      if (
        showOriginal ||
        (postViewState() === 'large' && isOnPostPage) ||
        !(document as any).startViewTransition
      ) {
        onClick?.(e);
        return;
      }
      const el =
        (e.target as HTMLElement).closest('[data-view-transition-name]') ||
        (e.target as HTMLElement).querySelector('[data-view-transition-name]');
      if (el) {
        if (onClick) {
          onClick(e);
        } else {
          e.preventDefault();
          if ((el as HTMLElement).dataset.viewTransitioned) {
            (el as HTMLElement).style.viewTransitionName = mediaVTN;
            try {
              (document as any).startViewTransition(() => {
                (el as HTMLElement).style.viewTransitionName = '';
                location.hash = `#${to}`;
              });
            } catch (e) {
              console.error(e);
              (el as HTMLElement).style.viewTransitionName = '';
              location.hash = `#${to}`;
            }
          } else {
            location.hash = `#${to}`;
          }
        }
      } else {
        onClick?.(e);
      }
    },
    [mediaVTN, showOriginal, onClick],
  );

  quickPinchZoomProps.containerProps.style.display = 'inherit';

  useLayoutEffect(() => {
    if (!isSafari) return;
    if (!showOriginal) return;
    (async () => {
      try {
        await fetch(mediaURL, { mode: 'no-cors' });
        if (mediaRef.current) (mediaRef.current as any).src = mediaURL;
      } catch (e) {
        // Ignore
      }
    })();
  }, [mediaURL]);

  return (
    <>
      <Parent
        ref={parentRef}
        class={`media media-image ${className}`}
        onClick={interceptOnClick}
        data-orientation={orientation}
        data-has-alt={!showInlineDesc || undefined}
        style={
          showOriginal
            ? {
                backgroundImage: `url(${previewUrl})`,
                '--bg-image': `url(${previewUrl})`,
                backgroundSize: imageSmallerThanParent
                  ? `${width}px ${height}px`
                  : undefined,
                ...averageColorStyle,
              }
            : mediaStyles
        }
      >
        {showOriginal ? (
          <QuickPinchZoom {...quickPinchZoomProps}>
            <img
              ref={mediaRef as any}
              src={mediaURL}
              alt={description}
              width={width}
              height={height}
              data-orientation={orientation}
              loading="eager"
              decoding="sync"
              style={{
                'view-transition-name': mediaVTN,
              }}
              onLoad={(e: Event) => {
                const el = e.target as HTMLImageElement;
                const mediaImage = el.closest('.media-image');
                if (mediaImage) {
                  mediaImage.style.backgroundImage = `url(${el.src})`;
                  mediaImage.style.removeProperty('--bg-image');
                }
                (el.closest('.media-zoom') as HTMLElement)!.style.display = '';
                setPinchZoomEnabled(true);
              }}
              onError={(e: Event) => {
                const { src } = e.target as HTMLImageElement;
                if (
                  src === mediaURL &&
                  remoteMediaURL &&
                  mediaURL !== remoteMediaURL
                ) {
                  (e.target as HTMLImageElement).src = remoteMediaURL;
                }
              }}
            />
          </QuickPinchZoom>
        ) : (
          <>
            <img
              src={mediaURL}
              alt={showInlineDesc ? '' : description}
              width={width}
              height={height}
              data-orientation={orientation}
              loading="lazy"
              data-view-transition-name={mediaVTN}
              style={{
                objectPosition: focalPosition || 'center',
                '--anim-duration': `${Math.min(
                  Math.max(Math.max(width, height) / 100, 5),
                  120,
                )}s`,
              }}
              onLoad={(e: Event) => {
                const target = e.target as HTMLImageElement;
                target.dataset.loaded = true;
                const $media = target.closest('.media');
                if (!hasPreviewDimensions && $media) {
                  const { naturalWidth, naturalHeight } = target;
                  $media.dataset.orientation =
                    naturalWidth > naturalHeight ? 'landscape' : 'portrait';
                  $media.style.setProperty('--width', `${naturalWidth}px`);
                  $media.style.setProperty('--height', `${naturalHeight}px`);
                  $media.style.aspectRatio = `${naturalWidth}/${naturalHeight}`;
                }

                if (checkAspectRatio && $media) {
                  setTimeout(() => {
                    const {
                      clientWidth,
                      clientHeight,
                      naturalWidth,
                      naturalHeight,
                    } = target;
                    if (
                      clientWidth &&
                      clientHeight &&
                      naturalWidth &&
                      naturalHeight
                    ) {
                      const minDimension = 88;
                      if (
                        naturalWidth < minDimension ||
                        naturalHeight < minDimension
                      ) {
                        $media.dataset.hasSmallDimension = 'true';
                      } else {
                        const displayNaturalHeight =
                          (naturalHeight * clientWidth) / naturalWidth;
                        const almostSimilarHeight =
                          Math.abs(displayNaturalHeight - clientHeight) < 5;

                        if (almostSimilarHeight) {
                          const $mediaParent = $media.closest('.media');
                          if ($mediaParent) {
                            $mediaParent.dataset.hasNaturalAspectRatio = 'true';
                          }
                        }
                      }
                    }
                  }, 300);
                }
              }}
              onError={(e: Event) => {
                const { src } = e.target as HTMLImageElement;
                if (
                  src === mediaURL &&
                  remoteMediaURL &&
                  mediaURL !== remoteMediaURL
                ) {
                  (e.target as HTMLImageElement).src = remoteMediaURL;
                } else {
                  setMediaLoadError(true);
                }
              }}
            />
            {!showInlineDesc && (
              <AltBadge alt={description} lang={lang} index={altIndex} />
            )}
          </>
        )}
      </Parent>
      {mediaLoadError && (
        <div>
          <a href={remoteUrl} class="button plain6 small" target="_blank">
            <Icon icon="external" />{' '}
            <span>
              <Trans>Open file</Trans>
            </span>
          </a>
        </div>
      )}
    </>
  );
}

export default memo(MediaImage);
