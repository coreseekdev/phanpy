import { useMemo, useRef, useState } from 'preact/hooks';
import supportedLanguages from '../data/status-supported-languages';
import localeCode2Text from '../utils/localeCode2Text';
import states from '../utils/states';

const supportedLanguagesMap = supportedLanguages.reduce((acc, l) => {
  const [code, common, native] = l;
  acc[code] = {
    common,
    native,
  };
  return acc;
}, {});

interface UseComposeLanguagesOptions {
  language: string;
  prevLanguage: React.MutableRefObject<string>;
  DEFAULT_LANG: string;
}

export function useComposeLanguages({
  language,
  prevLanguage,
  DEFAULT_LANG,
}: UseComposeLanguagesOptions) {
  const [autoDetectedLanguages, setAutoDetectedLanguages] = useState<string[] | null>(null);

  const [topSupportedLanguages, restSupportedLanguages] = useMemo(() => {
    const topLanguages = [];
    const restLanguages = [];
    const { contentTranslationHideLanguages = [] } = states.settings;
    supportedLanguages.forEach((l) => {
      const [code] = l;
      if (
        code === language ||
        code === prevLanguage.current ||
        code === DEFAULT_LANG ||
        contentTranslationHideLanguages.includes(code) ||
        (autoDetectedLanguages?.length && autoDetectedLanguages.includes(code))
      ) {
        topLanguages.push(l);
      } else {
        restLanguages.push(l);
      }
    });
    topLanguages.sort(([codeA, commonA], [codeB, commonB]) => {
      if (codeA === language) return -1;
      if (codeB === language) return 1;
      return commonA.localeCompare(commonB);
    });
    restLanguages.sort(([codeA, commonA], [codeB, commonB]) =>
      commonA.localeCompare(commonB),
    );
    return [topLanguages, restLanguages];
  }, [language, autoDetectedLanguages, DEFAULT_LANG, prevLanguage]);

  const highlightLanguageField =
    language !== prevLanguage.current ||
    (autoDetectedLanguages?.length &&
      !autoDetectedLanguages.includes(language));

  return {
    autoDetectedLanguages,
    setAutoDetectedLanguages,
    topSupportedLanguages,
    restSupportedLanguages,
    highlightLanguageField,
    supportedLanguagesMap,
  };
}
