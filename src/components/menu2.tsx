import { Menu } from '@szhsin/react-menu';
import type { RefObject } from 'preact';
import { useRef } from 'preact/hooks';

import isRTL from '../utils/is-rtl';
import safeBoundingBoxPadding from '../utils/safe-bounding-box-padding';
import useWindowSize from '../utils/useWindowSize';

interface Menu2Props {
  containerProps?: Record<string, unknown>;
  instanceRef?: RefObject<unknown>;
  align?: string;
  [key: string]: unknown;
}

// It's like Menu but with sensible defaults, bug fixes and improvements.
function Menu2(props: Menu2Props) {
  const { containerProps, instanceRef: _instanceRef, align } = props;
  const size = useWindowSize();
  const instanceRef = _instanceRef?.current ? _instanceRef : useRef();

  // Values: start, end, center
  // Note: don't mess with 'center'
  const rtlAlign = isRTL()
    ? align === 'end'
      ? 'start'
      : align === 'start'
        ? 'end'
        : align
    : align;

  return (
    <Menu
      boundingBoxPadding={safeBoundingBoxPadding()}
      repositionFlag={`${size.width}x${size.height}`}
      unmountOnClose
      {...props}
      align={rtlAlign}
      instanceRef={instanceRef}
      containerProps={{
        onClick: (e: MouseEvent) => {
          if (e.target === e.currentTarget) {
            (instanceRef.current as { closeMenu?: () => void })?.closeMenu?.();
          }
          containerProps?.onClick?.(e);
        },
        ...containerProps,
      }}
    />
  );
}

export default Menu2;
