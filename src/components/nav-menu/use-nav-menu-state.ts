import { useRef, useState } from 'preact/hooks';

import { useSnapshot } from 'valtio';

import safeBoundingBoxPadding from '../../utils/safe-bounding-box-padding';
import states from '../../utils/states';

export function useNavMenuState() {
  const snapStates = useSnapshot(states);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [menuState, setMenuState] = useState<string | undefined>(undefined);
  const buttonClickTS = useRef<number>(0);

  const boundingBoxPadding = safeBoundingBoxPadding([
    0,
    0,
    snapStates.settings.shortcutsViewMode === 'tab-menu-bar' ? 50 : 0,
    0,
  ]);

  const handleButtonClick = () => {
    buttonClickTS.current = Date.now();
    setMenuState((state) => (!state ? 'open' : undefined));
  };

  const handleClose = () => {
    setMenuState(undefined);
  };

  return {
    buttonRef,
    menuState,
    setMenuState,
    buttonClickTS,
    boundingBoxPadding,
    handleButtonClick,
    handleClose,
  };
}
