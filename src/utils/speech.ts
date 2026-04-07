export const supportsTTS: boolean = 'speechSynthesis' in window;

export function speak(text: string, lang?: string): void {
  if (!supportsTTS) return;
  try {
    if (speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }
    const utterance = new SpeechSynthesisUtterance(text);
    if (lang) utterance.lang = lang;
    speechSynthesis.speak(utterance);
  } catch (e) {
    alert(e as Error);
  }
}
