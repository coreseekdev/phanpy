/**
 * Keyboard navigation utilities for search menu
 */

export interface KeyboardNavigationOptions {
  searchMenuOpen: boolean;
  formRef: React.RefObject<HTMLFormElement>;
  setSearchMenuOpen: (open: boolean) => void;
  onSubmit?: (e: any) => void;
}

/**
 * Handle keyboard navigation for search menu
 * @param e - Keyboard event
 * @param options - Navigation options
 */
export const handleKeyboardNavigation = (
  e: KeyboardEvent,
  options: KeyboardNavigationOptions,
) => {
  const { searchMenuOpen, formRef, setSearchMenuOpen, onSubmit } = options;
  const { key } = e;

  switch (key) {
    case 'Escape':
      setSearchMenuOpen(false);
      break;
    case 'Down':
    case 'ArrowDown':
      e.preventDefault();
      if (searchMenuOpen) {
        const focusItem = formRef.current?.querySelector(
          '.search-popover-item.focus',
        );
        if (focusItem) {
          let nextItem = focusItem.nextElementSibling;
          while (nextItem && (nextItem as HTMLElement).hidden) {
            nextItem = nextItem.nextElementSibling;
          }
          if (nextItem) {
            nextItem.classList.add('focus');
            const siblings = Array.from(
              nextItem.parentElement!.children,
            ).filter((el) => el !== nextItem);
            siblings.forEach((el) => {
              el.classList.remove('focus');
            });
          }
        } else {
          const firstItem = formRef.current?.querySelector(
            '.search-popover-item',
          );
          if (firstItem) {
            firstItem.classList.add('focus');
          }
        }
      }
      break;
    case 'Up':
    case 'ArrowUp':
      e.preventDefault();
      if (searchMenuOpen) {
        const focusItem = document.querySelector(
          '.search-popover-item.focus',
        );
        if (focusItem) {
          let prevItem = focusItem.previousElementSibling;
          while (prevItem && (prevItem as HTMLElement).hidden) {
            prevItem = prevItem.previousElementSibling;
          }
          if (prevItem) {
            prevItem.classList.add('focus');
            const siblings = Array.from(
              prevItem.parentElement!.children,
            ).filter((el) => el !== prevItem);
            siblings.forEach((el) => {
              el.classList.remove('focus');
            });
          }
        } else {
          const items = document.querySelectorAll(
            '.search-popover-item',
          );
          const lastItem = items[items.length - 1];
          if (lastItem) {
            lastItem.classList.add('focus');
          }
        }
      }
      break;
    case 'Enter':
      if (searchMenuOpen) {
        const focusItem = document.querySelector(
          '.search-popover-item.focus',
        );
        if (focusItem) {
          e.preventDefault();
          focusItem.click();
        }
        setSearchMenuOpen(false);
        onSubmit?.(e);
      }
      break;
  }
};
