import { useEffect, useRef } from 'preact/hooks';
import states from '../utils/states';
import stringLength from '../utils/string-length';

// https://github.com/mastodon/mastodon/blob/c4a429ed47e85a6bbf0d470a41cc2f64cf120c19/app/javascript/mastodon/features/compose/util/counter.js
const usernameRegex = /(^|[^\/\w])[@＠](([a-z0-9_]+)@[a-z0-9\.\-]+[a-z0-9]+)/gi;
const urlPlaceholder = '$2xxxxxxxxxxxxxxxxxxxxxxx';

function countableText(inputText: string): string {
  return inputText
    .replace(/(https?:\/\/[^\s<>]+|www\.[^\s<>]+)/gi, urlPlaceholder)
    .replace(usernameRegex, '$1@$3');
}

interface UseComposeCharacterCountOptions {
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  spoilerTextRef: React.RefObject<HTMLInputElement>;
}

export function useComposeCharacterCount({
  textareaRef,
  spoilerTextRef,
}: UseComposeCharacterCountOptions) {
  const updateCharCount = () => {
    if (!textareaRef.current || !spoilerTextRef.current) return;
    const { value } = textareaRef.current;
    const { value: spoilerText } = spoilerTextRef.current;
    const count = stringLength(countableText(value)) + stringLength(spoilerText);
    states.composerCharacterCount = count;
  };

  useEffect(() => {
    updateCharCount();
  }, []);

  return { updateCharCount };
}
