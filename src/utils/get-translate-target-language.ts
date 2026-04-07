import languages from '../data/translang-languages.json';

import { getDtfLocale } from './dtf-locale';
import localeMatch from './locale-match';
import states from './states';

const translationTargetLanguages = Object.entries(languages.tl).map(
  ([code, { name }]: [string, { name: string }]) => ({
    code,
    name,
  }),
);

const locales = [...navigator.languages];
const dtfLocale = getDtfLocale();
if (dtfLocale && !locales.includes(dtfLocale)) {
  locales.unshift(dtfLocale);
}

const localeTargetLanguages = (): string =>
  localeMatch(
    locales,
    translationTargetLanguages.map((l) => l.code.replace('_', '-')), // The underscore will fail Intl.Locale inside `match`
    'en',
  );

function getTranslateTargetLanguage(fromSettings = false): string {
  if (fromSettings) {
    const { contentTranslationTargetLanguage } = states.settings;
    if (contentTranslationTargetLanguage) {
      return contentTranslationTargetLanguage;
    }
  }
  return localeTargetLanguages();
}

export default getTranslateTargetLanguage;
