import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';

import isRTL from '../utils/is-rtl';

interface UseCarouselNavigationOptions {
  index: number;
  statusID?: string;
}

export function useCarouselNavigation({
  index,
  statusID,
}: UseCarouselNavigationOptions) {
  const [currentIndex, setCurrentIndex] = useState(index);
  const carouselRef = useRef<HTMLDivElement>(null);
  const carouselFocusItem = useRef<HTMLDivElement>(null);
  const prevStatusID = useRef(statusID);

  useLayoutEffect(() => {
    carouselFocusItem.current?.scrollIntoView();
  }, []);

  useEffect(() => {
    const scrollLeft = index * carouselRef.current!.clientWidth;
    const differentStatusID = prevStatusID.current !== statusID;
    if (differentStatusID) prevStatusID.current = statusID;
    carouselRef.current!.focus();
    carouselRef.current!.scrollTo({
      left: scrollLeft * (isRTL() ? -1 : 1),
      behavior: differentStatusID ? 'auto' : 'smooth',
    });
  }, [index, statusID]);

  useEffect(() => {
    const handleScroll = () => {
      const { clientWidth, scrollLeft } = carouselRef.current!;
      const idx = Math.round(Math.abs(scrollLeft) / clientWidth);
      setCurrentIndex(idx);
    };
    if (carouselRef.current) {
      carouselRef.current.addEventListener('scroll', handleScroll, {
        passive: true,
      });
    }
    return () => {
      if (carouselRef.current) {
        carouselRef.current.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      carouselRef.current?.focus?.();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const scrollToIndex = (index: number) => {
    const left = carouselRef.current!.clientWidth * index * (isRTL() ? -1 : 1);
    carouselRef.current!.focus();
    carouselRef.current!.scrollTo({ left, behavior: 'smooth' });
  };

  return {
    carouselRef,
    carouselFocusItem,
    currentIndex,
    setCurrentIndex,
    scrollToIndex,
  };
}
