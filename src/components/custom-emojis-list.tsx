import { Trans, useLingui } from '@lingui/react/macro';
import { memo } from 'preact/compat';
import { useState } from 'preact/hooks';

import CustomEmojiButton from './custom-emoji-button';
import type { CustomEmojiData } from './custom-emoji-button';

const CUSTOM_EMOJIS_COUNT = 100;

interface CustomEmojisListProps {
  emojis: CustomEmojiData[];
  onSelect: (shortcode: string) => void;
}

function CustomEmojisList({ emojis, onSelect }: CustomEmojisListProps) {
  const { i18n } = useLingui();
  const [max, setMax] = useState(CUSTOM_EMOJIS_COUNT);
  const showMore = emojis.length > max;

  return (
    <section>
      {emojis.slice(0, max).map((emoji) => (
        <CustomEmojiButton
          key={emoji.shortcode}
          emoji={emoji}
          onClick={() => {
            onSelect(`:${emoji.shortcode}:`);
          }}
        />
      ))}
      {showMore && (
        <button
          type="button"
          class="plain small"
          onClick={() => setMax(max + CUSTOM_EMOJIS_COUNT)}
        >
          <Trans>{i18n.number(emojis.length - max)} more...</Trans>
        </button>
      )}
    </section>
  );
}

export default memo(CustomEmojisList);
export type { CustomEmojisListProps };
