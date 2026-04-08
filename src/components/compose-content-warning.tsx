import { useLingui } from '@lingui/react/macro';

import Icon from './icon';
import TextExpander from './text-expander';

interface ContentWarningFieldProps {
  spoilerTextRef: React.RefObject<HTMLInputElement>;
  sensitive: boolean;
  setSensitive: (value: boolean) => void;
  uiState: string;
  language: string;
  updateCharCount: () => void;
  setShowEmoji2Picker: (value: any) => void;
  focusTextarea: () => void;
}

export function ContentWarningField({
  spoilerTextRef,
  sensitive,
  setSensitive,
  uiState,
  language,
  updateCharCount,
  setShowEmoji2Picker,
  focusTextarea,
}: ContentWarningFieldProps) {
  const { t } = useLingui();

  return (
    <div class={`compose-cw-container ${sensitive ? '' : 'collapsed'}`}>
      <input
        type="hidden"
        name="sensitive"
        value={sensitive ? 'on' : 'off'}
      />
      {/* mimic the old checkbox */}
      <TextExpander
        keys=":"
        class="spoiler-text-field-container"
        onTrigger={(action) => {
          if (action?.name === 'custom-emojis') {
            setShowEmoji2Picker({
              targetElement: spoilerTextRef,
              defaultSearchTerm: action?.defaultSearchTerm || null,
            });
          }
        }}
      >
        <input
          ref={spoilerTextRef}
          type="text"
          name="spoilerText"
          placeholder={t`Content warning`}
          data-allow-custom-emoji="true"
          disabled={uiState === 'loading'}
          class="spoiler-text-field"
          lang={language}
          spellCheck="true"
          autocomplete="off"
          dir="auto"
          onInput={() => {
            updateCharCount();
          }}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.ctrlKey &&
              !e.metaKey &&
              !e.isComposing
            ) {
              e.preventDefault();
              focusTextarea();
            }
          }}
        />
      </TextExpander>
      <button
        type="button"
        class="close-button plain4 small"
        onClick={() => {
          setSensitive(false);
          focusTextarea();
        }}
      >
        <Icon icon="x" alt={t`Cancel`} />
      </button>
    </div>
  );
}
