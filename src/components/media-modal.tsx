import { Trans, useLingui } from '@lingui/react/macro';
import type { MediaAttachment } from 'masto';
import { useState } from 'preact/hooks';

import isRTL from '../utils/is-rtl';
import states from '../utils/states';

import Media from './media';
import { MediaModalControls } from './MediaModalControls';
import { useCarouselNavigation } from './useCarouselNavigation';
import { useMediaColors } from './useMediaColors';
import { useMediaGestureHandlers } from './useMediaGestureHandlers';

interface MediaModalProps {
  mediaAttachments: MediaAttachment[];
  statusID?: string;
  instance?: string;
  lang?: string;
  index?: number;
  onClose?: (e?: any, index?: number, mediaAttachments?: MediaAttachment[], ref?: any) => void;
}

function MediaModal({
  mediaAttachments,
  statusID,
  instance,
  lang,
  index = 0,
  onClose = () => {},
}: MediaModalProps) {
  const { t } = useLingui();
  const [showControls, setShowControls] = useState(true);

  // Carousel navigation logic
  const {
    carouselRef,
    carouselFocusItem,
    currentIndex,
    setCurrentIndex,
    scrollToIndex,
  } = useCarouselNavigation({ index, statusID });

  // Color calculation and theme management
  const { mediaAccentColors, mediaAccentGradients } = useMediaColors(
    mediaAttachments,
    currentIndex,
  );

  // Gesture and event handling
  useMediaGestureHandlers({
    carouselRef,
    currentIndex,
    mediaAttachments,
    onClose,
  });

  return (
    <div
      class={`media-modal-container media-modal-count-${mediaAttachments?.length}`}
    >
      <div
        ref={carouselRef}
        tabIndex="0"
        data-swipe-threshold="44"
        class="carousel"
        onClick={(e: MouseEvent) => {
          if (
            (e.target as HTMLElement).classList.contains('carousel-item') ||
            (e.target as HTMLElement).classList.contains('media') ||
            (e.target as HTMLElement).classList.contains('media-zoom')
          ) {
            onClose(e, currentIndex, mediaAttachments, carouselRef);
          }
        }}
        style={
          mediaAttachments.length > 1
            ? ({
                backgroundAttachment: 'local',
                '--accent-gradient-light': mediaAccentGradients?.light,
                '--accent-gradient-dark': mediaAccentGradients?.dark,
              } as any)
            : {}
        }
      >
        {mediaAttachments?.map((media, i) => {
          const accentColor =
            mediaAttachments.length === 1 ? mediaAccentColors[i] : null;
          return (
            <div
              class="carousel-item"
              style={
                accentColor
                  ? ({
                      '--accent-color': `rgb(${accentColor.default.join(',')})`,
                      '--accent-light-color': `rgb(${accentColor.light?.join(
                        ',',
                      )})`,
                      '--accent-dark-color': `rgb(${accentColor.dark?.join(
                        ',',
                      )})`,
                      '--accent-alpha-color': `rgba(${accentColor.default.join(
                        ',',
                      )}, 0.4)`,
                    } as any)
                  : {}
              }
              tabindex="0"
              key={media.id}
              ref={i === currentIndex ? carouselFocusItem : null}
              onClick={(e: MouseEvent) => {
                if (!(e.target as HTMLElement).classList.contains('media')) {
                  setShowControls(!showControls);
                }
              }}
            >
              <Media media={media} showOriginal lang={lang} />
            </div>
          );
        })}
      </div>
      <MediaModalControls
        showControls={showControls}
        currentIndex={currentIndex}
        mediaAttachments={mediaAttachments}
        carouselRef={carouselRef}
        statusID={statusID}
        instance={instance}
        lang={lang}
        onClose={onClose}
        onDotClick={scrollToIndex}
        onPrevClick={(e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          scrollToIndex(currentIndex - 1);
        }}
        onNextClick={(e: MouseEvent) => {
          e.preventDefault();
          e.stopPropagation();
          scrollToIndex(currentIndex + 1);
        }}
      />
    </div>
  );
}

export default MediaModal;
