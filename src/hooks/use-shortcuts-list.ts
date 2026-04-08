import { useSnapshot } from 'valtio';

import states from '../utils/states';
import { SHORTCUTS_LIMIT, SHORTCUTS_META } from '../components/shortcuts-settings';

export function useShortcutsList() {
  const snapStates = useSnapshot(states);
  const { shortcuts } = snapStates;

  const moveShortcut = (index: number, direction: 'up' | 'down') => {
    const shortcutsArr = Array.from(states.shortcuts);
    if (direction === 'up' && index > 0) {
      const temp = states.shortcuts[index - 1];
      shortcutsArr[index - 1] = shortcutsArr[index];
      shortcutsArr[index] = temp;
      states.shortcuts = shortcutsArr;
    } else if (direction === 'down' && index < states.shortcuts.length - 1) {
      const temp = states.shortcuts[index + 1];
      shortcutsArr[index + 1] = shortcutsArr[index];
      shortcutsArr[index] = temp;
      states.shortcuts = shortcutsArr;
    }
  };

  const canMoveUp = (index: number) => index > 0;
  const canMoveDown = (index: number) => index < shortcuts.length - 1;

  const isExcludedViewMode = (
    shortcut: any,
    index: number,
    viewMode: string
  ) => {
    let { excludeViewMode } = SHORTCUTS_META[shortcut.type];
    if (typeof excludeViewMode === 'function') {
      excludeViewMode = excludeViewMode(shortcut, index);
    }
    return excludeViewMode?.includes(viewMode);
  };

  const getShortcutMeta = (shortcut: any, index: number) => {
    const { icon, title, subtitle, excludeViewMode } =
      SHORTCUTS_META[shortcut.type];
    return {
      icon: typeof icon === 'function' ? icon(shortcut, index) : icon,
      title: typeof title === 'function' ? title(shortcut, index) : title,
      subtitle:
        typeof subtitle === 'function' ? subtitle(shortcut, index) : subtitle,
      excludeViewMode:
        typeof excludeViewMode === 'function'
          ? excludeViewMode(shortcut, index)
          : excludeViewMode,
    };
  };

  const isLimitReached = shortcuts.length >= SHORTCUTS_LIMIT;

  return {
    shortcuts,
    moveShortcut,
    canMoveUp,
    canMoveDown,
    isExcludedViewMode,
    getShortcutMeta,
    isLimitReached,
  };
}
