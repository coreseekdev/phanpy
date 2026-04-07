import type { Status, CustomEmoji } from 'masto';
import { msg } from '@lingui/core/macro';
import PQueue from 'p-queue';

import { langDetector } from '../utils/browser-translator';
import getTranslateTargetLanguage from '../utils/get-translate-target-language';
import getHTMLText from '../utils/getHTMLText';
import localeMatch from '../utils/locale-match';
import mem from '../utils/mem';
import pmem from '../utils/pmem';

const accountQueue = new PQueue({
  concurrency: 1,
  interval: 1000,
  intervalCap: 1,
});
function fetchAccount(id: string, masto: unknown, signal?: AbortSignal) {
  return accountQueue.add(() => (masto as any).v1.accounts.$select(id).fetch(), {
    signal,
  });
}
const memFetchAccount = pmem(fetchAccount);

interface PollData {
  options?: Array<{ title: string }>;
}

function getPollText(poll: PollData | null | undefined): string {
  if (!poll?.options?.length) return '';
  return `\u{1F4CA}:\n${poll.options.map((option) => `- ${option.title}`).join('\n')}`;
}

interface GetPostTextOpts {
  maskCustomEmojis?: boolean;
  maskURLs?: boolean;
  hideInlineQuote?: boolean;
  htmlTextOpts?: Record<string, unknown>;
}

function getPostText(status: Status, opts?: GetPostTextOpts): string {
  const {
    maskCustomEmojis,
    maskURLs,
    hideInlineQuote,
    htmlTextOpts = {},
  } = opts || {};
  const { spoilerText, poll, emojis } = status;
  let { content } = status;
  if (maskCustomEmojis && emojis?.length) {
    const emojisRegex = new RegExp(
      `:(${emojis.map((e) => e.shortcode).join('|')}):`,
      'g',
    );
    content = content.replace(emojisRegex, '\u2B1A');
  }
  const fullText = [
    spoilerText || '',
    getHTMLText(poll as unknown as PollData, {}),
    getHTMLText(content, {
      ...htmlTextOpts,
      preProcess:
        (maskURLs || hideInlineQuote) &&
        ((dom: HTMLElement) => {
          // Remove links that contains text that starts with https?://
          if (maskURLs) {
            for (const a of dom.querySelectorAll('a')) {
              const text = a.innerText.trim();
              if (/^https?:\/\//i.test(text)) {
                a.replaceWith('\u00AB\u{1F517}\u00BB');
              }
            }
          }
          // Hide inline quote
          if (hideInlineQuote) {
            const reContainer = dom.querySelector('.quote-inline');
            if (reContainer) {
              reContainer.remove();
            }
          }
        }),
    }),
  ]
    .join('\n\n')
    .trim();
  return fullText;
}

function forgivingQSA(selectors: string[] = [], dom: ParentNode = document): NodeListOf<Element> {
  // Run QSA for list of selectors
  // If a selector return invalid selector error, try the next one
  for (const selector of selectors) {
    try {
      return dom.querySelectorAll(selector);
    } catch (e) {}
  }
  return [] as unknown as NodeListOf<Element>;
}

const getHTMLTextForDetectLang = mem((content: string, emojis: CustomEmoji[] | undefined): string => {
  if (!content) return '';
  if (emojis?.length) {
    const emojisRegex = new RegExp(
      `:(${emojis.map((e) => e.shortcode).join('|')}):`,
      'g',
    );
    content = content.replace(emojisRegex, '');
  }
  content = content.trim();
  if (!content) return '';
  return getHTMLText(content, {
    preProcess: (dom: HTMLElement) => {
      // Remove anything that can skew the language detection

      // Remove .mention, .hashtag, pre, code, a:has(.invisible)
      for (const a of forgivingQSA(
        [
          '.mention, .hashtag, pre, code, a:has(.invisible)',
          '.mention, .hashtag, pre, code',
        ],
        dom,
      )) {
        a.remove();
      }

      // Remove links that contains text that starts with https?://
      for (const a of dom.querySelectorAll('a')) {
        const text = a.innerText.trim();
        if (text.startsWith('https://') || text.startsWith('http://')) {
          a.remove();
        }
      }
    },
  });
});

function isTranslateble(content: string, emojis: CustomEmoji[] | undefined): boolean {
  return !!getHTMLTextForDetectLang(content, emojis);
}

interface BrowserLangResult {
  detectedLanguage: string;
  confidence: number;
}

interface TinyldResult {
  lang: string;
  accuracy: number;
}

const detectLang = pmem(async (text: string): Promise<string | null> => {
  text = text?.trim();

  // Ref: https://github.com/komodojp/tinyld/blob/develop/docs/benchmark.md
  // 500 should be enough for now, also the default max chars for Mastodon
  if (text?.length > 500) {
    return null;
  }

  if (langDetector) {
    const langs = await langDetector.detect(text) as BrowserLangResult[];
    console.groupCollapsed(
      '\u{1F4AC} DETECTLANG BROWSER',
      langs.slice(0, 3).map((l) => l.detectedLanguage),
    );
    console.log(text, langs.slice(0, 3));
    console.groupEnd();
    const lang = langs[0];
    if (lang?.detectedLanguage && lang?.confidence > 0.5) {
      return lang.detectedLanguage;
    }
  }

  const { detectAll } = await import('tinyld/light');
  const langs = detectAll(text) as TinyldResult[];
  console.groupCollapsed(
    '\u{1F4AC} DETECTLANG TINYLD',
    langs.slice(0, 3).map((l) => l.lang),
  );
  console.log(text, langs.slice(0, 3));
  console.groupEnd();
  const lang = langs[0];
  if (lang?.lang && lang?.accuracy > 0.5) {
    // If > 50% accurate, use it
    // It can be accurate if < 50% but better be safe
    // Though > 50% also can be inaccurate 🤷‍♂️
    return lang.lang;
  }
  return null;
});

const readMoreText = msg`Read more →`;

// All this work just to make sure this only lazy-run once
// Because first run is slow due to intl-localematcher
const DIFFERENT_LANG_CHECK: Record<string, boolean> = {};
const diffLangCheckCacheKey = (l: string, hls: string[]): string => `${l}:${hls.join('|')}`;
const checkDifferentLanguage = (
  language: string | null | undefined,
  contentTranslationHideLanguages: string[] = [],
): boolean => {
  if (!language) return false;
  const cacheKey = diffLangCheckCacheKey(
    language,
    contentTranslationHideLanguages,
  );
  const targetLanguage = getTranslateTargetLanguage(true);
  const different =
    language !== targetLanguage &&
    !localeMatch([language], [targetLanguage]) &&
    !contentTranslationHideLanguages.find(
      (l) => language === l || localeMatch([language], [l]),
    );
  if (different) {
    DIFFERENT_LANG_CHECK[cacheKey] = true;
  }
  return different;
};

export {
  memFetchAccount,
  getPollText,
  getPostText,
  forgivingQSA,
  getHTMLTextForDetectLang,
  isTranslateble,
  detectLang,
  readMoreText,
  DIFFERENT_LANG_CHECK,
  diffLangCheckCacheKey,
  checkDifferentLanguage,
};
