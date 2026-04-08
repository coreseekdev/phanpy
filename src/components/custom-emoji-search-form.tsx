import { useLingui } from '@lingui/react/macro';
import { useEffect, useRef } from 'preact/hooks';

import type { CustomEmojiData } from './custom-emoji-button';

interface CustomEmojiSearchFormProps {
  onFind: (e: { target: { value: string } }) => void;
  matches: CustomEmojiData[] | null;
  onSelectEmoji: (emoji: string) => void;
  defaultSearchTerm?: string;
}

function CustomEmojiSearchForm({
  onFind,
  matches,
  onSelectEmoji,
  defaultSearchTerm,
}: CustomEmojiSearchFormProps) {
  const { t } = useLingui();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      // Put cursor at the end
      if (inputRef.current.value) {
        inputRef.current.selectionStart = inputRef.current.value.length;
        inputRef.current.selectionEnd = inputRef.current.value.length;
      }
    }
  }, []);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const emoji = matches?.[0];
        if (emoji) {
          onSelectEmoji(`:${emoji.shortcode}:`);
        }
      }}
    >
      <input
        ref={inputRef}
        type="search"
        placeholder={t`Search emoji`}
        onInput={onFind}
        autocomplete="off"
        autocorrect="off"
        autocapitalize="off"
        spellCheck="false"
        dir="auto"
        enterKeyHint="search"
        defaultValue={defaultSearchTerm || ''}
      />
    </form>
  );
}

export default CustomEmojiSearchForm;
export type { CustomEmojiSearchFormProps };
