import { useEffect } from 'preact/hooks';
import { useHotkeys } from 'react-hotkeys-hook';

import showToast from '../utils/show-toast';
import states from '../utils/states';

const { PHANPY_IMG_ALT_API_URL: IMG_ALT_API_URL } = import.meta.env;

interface UseMediaGestureHandlersOptions {
  carouselRef: React.RefObject<HTMLDivElement>;
  currentIndex: number;
  mediaAttachments: any[];
  onClose: (e?: any, index?: number, mediaAttachments?: any[], ref?: any) => void;
}

export function useMediaGestureHandlers({
  carouselRef,
  currentIndex,
  mediaAttachments,
  onClose,
}: UseMediaGestureHandlersOptions) {
  useEffect(() => {
    const handleSwipe = (e: Event) => {
      onClose(e, currentIndex, mediaAttachments, carouselRef);
    };
    if (carouselRef.current) {
      carouselRef.current.addEventListener('swiped-down', handleSwipe);
    }
    return () => {
      if (carouselRef.current) {
        carouselRef.current.removeEventListener('swiped-down', handleSwipe);
      }
    };
  }, [currentIndex, mediaAttachments, onClose]);

  useHotkeys(
    'esc',
    (e) => {
      onClose(e, currentIndex, mediaAttachments, carouselRef);
    },
    {
      ignoreEventWhen: (e: KeyboardEvent) => {
        const hasModal = !!document.querySelector('#modal-container > *');
        return hasModal || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey;
      },
      useKey: true,
    },
    [onClose, currentIndex, mediaAttachments],
  );
}
