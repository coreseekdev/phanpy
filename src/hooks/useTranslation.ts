import { useEffect, useMemo, useState } from 'preact/hooks';

import { useSnapshot } from 'valtio';

import states from '../utils/states';
import {
  getHTMLTextForDetectLang,
  detectLang,
  DIFFERENT_LANG_CHECK,
  diffLangCheckCacheKey,
  checkDifferentLanguage,
} from '../components/status-utils';

interface UseTranslationOptions {
  content: string;
  emojis?: any[];
  language: string;
  enableTranslate?: boolean;
  readOnly?: boolean;
  withinContext?: boolean;
  isSizeLarge?: boolean;
  previewMode?: boolean;
  spoilerText?: string;
  sensitive?: boolean;
  poll?: any;
  card?: any;
  mediaAttachments?: any[];
  contentLength?: number;
  forceTranslate?: boolean;
}

const INLINE_TRANSLATE_LIMIT = 140;

interface UseTranslationResult {
  language: string;
  languageAutoDetected: string | null;
  forceTranslate: boolean | undefined;
  setForceTranslate: (value: boolean | undefined) => void;
  inlineTranslate: boolean;
  differentLanguage: boolean;
}

export function useTranslation({
  content,
  emojis = [],
  language: _language,
  enableTranslate,
  readOnly,
  withinContext,
  isSizeLarge,
  previewMode,
  spoilerText,
  sensitive,
  poll,
  card,
  mediaAttachments = [],
  contentLength,
  forceTranslate: _forceTranslate,
}: UseTranslationOptions): UseTranslationResult {
  const snapStates = useSnapshot(states);
  const [languageAutoDetected, setLanguageAutoDetected] = useState<string | null>(null);
  const [forceTranslate, setForceTranslate] = useState<boolean | undefined>(_forceTranslate);

  const { contentTranslation, contentTranslationAutoInline } = snapStates.settings;

  // Auto-detect language if not provided
  useEffect(() => {
    if (!content) return;
    if (_language) return;
    if (languageAutoDetected) return;
    let timer;
    timer = setTimeout(async () => {
      let detected = await detectLang(
        getHTMLTextForDetectLang(content, emojis),
      );
      setLanguageAutoDetected(detected);
    }, 1000);
    return () => clearTimeout(timer);
  }, [content, _language, emojis]);

  const language = _language || languageAutoDetected || '';

  // Inline translate calculation
  const inlineTranslate = useMemo(() => {
    if (
      !contentTranslation ||
      !contentTranslationAutoInline ||
      readOnly ||
      (withinContext && !isSizeLarge) ||
      previewMode ||
      spoilerText ||
      sensitive ||
      poll ||
      card /*||
      mediaAttachments?.length*/
    ) {
      return false;
    }
    return contentLength > 0 && contentLength <= INLINE_TRANSLATE_LIMIT;
  }, [
    contentTranslation,
    contentTranslationAutoInline,
    readOnly,
    withinContext,
    isSizeLarge,
    previewMode,
    spoilerText,
    sensitive,
    poll,
    card,
    mediaAttachments,
    contentLength,
  ]);

  // Different language check
  const contentTranslationHideLanguages =
    snapStates.settings.contentTranslationHideLanguages || [];
  const [differentLanguage, setDifferentLanguage] = useState(
    DIFFERENT_LANG_CHECK[
      diffLangCheckCacheKey(language, contentTranslationHideLanguages)
    ],
  );

  useEffect(() => {
    if (!language || differentLanguage) {
      return;
    }
    if (
      !differentLanguage &&
      DIFFERENT_LANG_CHECK[
        diffLangCheckCacheKey(language, contentTranslationHideLanguages)
      ]
    ) {
      setDifferentLanguage(true);
      return;
    }
    let timeout = setTimeout(() => {
      const different = checkDifferentLanguage(
        language,
        contentTranslationHideLanguages,
      );
      if (different) setDifferentLanguage(different);
    }, 100);
    return () => clearTimeout(timeout);
  }, [language, differentLanguage, contentTranslationHideLanguages]);

  return {
    language,
    languageAutoDetected,
    forceTranslate,
    setForceTranslate,
    inlineTranslate,
    differentLanguage,
  };
}
