import { useLingui } from '@lingui/react/macro';
import { useCallback } from 'preact/hooks';

import store from '../utils/store';

import Icon from './icon';

const CUSTOM_EMOJI_SIZE = 'composer-customEmojiSize';
const EMOJI_SIZE_MIN = 1;
const EMOJI_SIZE_MAX = 2;
const EMOJI_SIZE_STEP = 0.5;

interface EmojiSizeControlsProps {
  emojiSize: number;
  onSizeChange: (size: number) => void;
}

function EmojiSizeControls({
  emojiSize,
  onSizeChange,
}: EmojiSizeControlsProps) {
  const { t } = useLingui();

  const onEmojiSizeDecrease = useCallback(() => {
    const newSize = Math.max(EMOJI_SIZE_MIN, emojiSize - EMOJI_SIZE_STEP);
    onSizeChange(newSize);
    if (newSize === EMOJI_SIZE_MIN) {
      store.local.del(CUSTOM_EMOJI_SIZE);
    } else {
      store.local.set(CUSTOM_EMOJI_SIZE, newSize);
    }
  }, [emojiSize, onSizeChange]);

  const onEmojiSizeIncrease = useCallback(() => {
    const newSize = Math.min(EMOJI_SIZE_MAX, emojiSize + EMOJI_SIZE_STEP);
    onSizeChange(newSize);
    if (newSize === EMOJI_SIZE_MIN) {
      store.local.del(CUSTOM_EMOJI_SIZE);
    } else {
      store.local.set(CUSTOM_EMOJI_SIZE, newSize);
    }
  }, [emojiSize, onSizeChange]);

  return (
    <div class="size-range">
      <button
        type="button"
        class="plain4"
        onClick={onEmojiSizeDecrease}
        disabled={emojiSize <= EMOJI_SIZE_MIN}
      >
        <Icon icon="zoom-out" size="l" alt={t`Zoom out`} />
      </button>
      <button
        type="button"
        class="plain4"
        onClick={onEmojiSizeIncrease}
        disabled={emojiSize >= EMOJI_SIZE_MAX}
      >
        <Icon icon="zoom-in" size="l" alt={t`Zoom in`} />
      </button>
    </div>
  );
}

export default EmojiSizeControls;
export type { EmojiSizeControlsProps };
