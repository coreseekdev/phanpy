import styles from './custom-emoji-button.module.css';

import { memo } from 'preact/compat';

interface CustomEmojiData {
  shortcode: string;
  url?: string;
  staticUrl?: string;
  category?: string;
}

interface CustomEmojiButtonProps {
  emoji: CustomEmojiData;
  onClick: () => void;
  showCode?: boolean;
}

function CustomEmojiButton({
  emoji,
  onClick,
  showCode,
}: CustomEmojiButtonProps) {
  const addEdges = (e: JSX.TargetedEvent<HTMLElement>) => {
    // Add edge-left or edge-right class based on self position relative to scrollable parent
    // If near left edge, add edge-left, if near right edge, add edge-right
    const buffer = 88;
    const parent = e.currentTarget.closest('main');
    if (parent) {
      const rect = parent.getBoundingClientRect();
      const selfRect = e.currentTarget.getBoundingClientRect();
      const targetClassList = e.currentTarget.classList;
      if (selfRect.left < rect.left + buffer) {
        targetClassList.add(styles['edge-left']);
        targetClassList.remove(styles['edge-right']);
      } else if (selfRect.right > rect.right - buffer) {
        targetClassList.add(styles['edge-right']);
        targetClassList.remove(styles['edge-left']);
      } else {
        targetClassList.remove(styles['edge-left'], styles['edge-right']);
      }
    }
  };

  return (
    <button
      type="button"
      className="plain4"
      onClick={onClick}
      data-title={showCode ? undefined : emoji.shortcode}
      onPointerEnter={addEdges}
      onFocus={addEdges}
    >
      <picture>
        {!!emoji.staticUrl && (
          <source
            srcSet={emoji.staticUrl}
            media="(prefers-reduced-motion: reduce)"
          />
        )}
        <img
          className="shortcode-emoji"
          src={emoji.url || emoji.staticUrl}
          alt={emoji.shortcode}
          width="24"
          height="24"
          loading="lazy"
          decoding="async"
        />
      </picture>
      {showCode && (
        <>
          {' '}
          <code>{emoji.shortcode}</code>
        </>
      )}
    </button>
  );
}

export default memo(CustomEmojiButton);
export type { CustomEmojiData, CustomEmojiButtonProps };
