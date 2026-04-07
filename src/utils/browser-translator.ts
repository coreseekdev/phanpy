// Types for the browser's built-in Translation/Language Detection APIs
// These are experimental APIs not yet in standard TypeScript lib
interface LanguageDetectionResult {
  detectedLanguage: string;
  confidence: number;
}

interface LanguageDetectorInstance {
  detect(text: string): Promise<LanguageDetectionResult[]>;
  ready: Promise<void>;
}

interface TranslatorInstance {
  translate(text: string): Promise<string>;
  ready: Promise<void>;
}

interface LanguageDetectorConstructor {
  availability(): Promise<string>;
  create(options?: { monitor(m: EventTarget): void }): Promise<LanguageDetectorInstance>;
}

interface TranslatorConstructor {
  availability(options: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(options: { sourceLanguage: string; targetLanguage: string; monitor?(m: EventTarget): void }): Promise<TranslatorInstance>;
}

declare const LanguageDetector: LanguageDetectorConstructor;
declare const Translator: TranslatorConstructor;

const supportsLanguageDetector = 'LanguageDetector' in self;
export const supportsBrowserTranslator: boolean =
  supportsLanguageDetector && 'Translator' in self;

// https://developer.chrome.com/docs/ai/language-detection
export let langDetector: LanguageDetectorInstance | undefined;
if (supportsLanguageDetector) {
  (async () => {
    try {
      const availability = await LanguageDetector.availability();
      if (availability === 'unavailable') {
        console.log('🎺 Language detector is unavailable');
        // The language detector isn't usable.
        return;
      }
      if (availability === 'available') {
        console.log('🎺 Language detector is available');
        // The language detector can immediately be used.
        langDetector = await LanguageDetector.create();
      } else {
        console.log(`🎺 Language detector is ${availability}`);
        // The language detector can be used after model download.
        langDetector = await LanguageDetector.create({
          monitor(m) {
            m.addEventListener('downloadprogress', (e) => {
              console.log(
                `🎺 Language detector: Downloaded ${(e as ProgressEvent).loaded * 100}%`,
              );
            });
          },
        });
        await langDetector.ready;
      }
    } catch (e) {
      console.error(e);
    }
  })();
}

interface TranslateResult {
  content?: string;
  detectedSourceLanguage?: string;
  provider?: string;
  error?: unknown;
}

// https://developer.chrome.com/docs/ai/translator-api
export const translate = async (text: string, source: string, target: string): Promise<TranslateResult> => {
  let detectedSourceLanguage: string | undefined;
  const originalSource = source;
  if (source === 'auto') {
    if (!langDetector?.detect) {
      return {
        error: 'No language detector',
      };
    }
    try {
      const results = await langDetector.detect(text);
      source = results[0].detectedLanguage;
      detectedSourceLanguage = source;
    } catch (e) {
      console.warn(e);
      return {
        error: e,
      };
    }
  }
  const groupLabel = `💬 BROWSER TRANSLATE ${text}`;
  console.groupCollapsed(groupLabel);
  console.log(originalSource, detectedSourceLanguage, target);
  try {
    const translatorCapabilities = await Translator.availability({
      sourceLanguage: source,
      targetLanguage: target,
    });
    // Note: Translator.availability() returns 'unavailable', 'downloadable', 'downloading', or 'available'.
    if (translatorCapabilities === 'unavailable') {
      console.groupEnd();
      return {
        error: `Unsupported language pair: ${source} -> ${target}`,
      };
    }
    let translator: TranslatorInstance;
    if (translatorCapabilities === 'available') {
      translator = await Translator.create({
        sourceLanguage: source,
        targetLanguage: target,
      });
    } else {
      translator = await Translator.create({
        sourceLanguage: source,
        targetLanguage: target,
        monitor(m) {
          m.addEventListener('downloadprogress', (e) => {
            console.log(
              `Translate ${source} -> ${target}: Downloaded ${(e as ProgressEvent).loaded * 100}%`,
            );
          });
        },
      });
      await translator.ready;
    }

    const content = await translator.translate(text);
    console.log(content);
    console.groupEnd();

    return {
      content,
      detectedSourceLanguage,
      provider: 'browser',
    };
  } catch (e) {
    console.groupEnd();
    console.error(e);
    return {
      error: e,
    };
  }
};
