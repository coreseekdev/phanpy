import type { Status } from 'masto';

import getHTMLText from './getHTMLText';

interface StatusPeekable {
  spoilerText?: string;
  content: string;
  poll?: {
    multiple: boolean;
    options: Array<{ title: string }>;
  } | null;
  mediaAttachments?: Array<{ type: string }>;
  quote?: {
    quotedStatus?: StatusPeekable;
  } | null;
  [key: string]: unknown;
}

function statusPeek(status: StatusPeekable): string {
  const { spoilerText, content, poll, mediaAttachments, quote } = status;
  let text = '';
  // Don't need supportsNativeQuote because checking quotedStatus ID is enough
  const hasQuote = !!(quote as { quotedStatus?: { id?: string } } | undefined)?.quotedStatus?.id;
  if (spoilerText?.trim()) {
    text += spoilerText;
  } else {
    text += getHTMLText(content, {
      preProcess: (dom: DocumentFragment) => {
        if (hasQuote) {
          const reContainer = dom.querySelector('.quote-inline');
          if (reContainer) {
            reContainer.remove();
          }
        }
      },
    });
  }
  text = text.trim();
  if (poll?.options?.length) {
    text += `\n\n📊:\n${poll.options
      .map((o: { title: string }) => `${poll.multiple ? '▪️' : '•'} ${o.title}`)
      .join('\n')}`;
  }
  if (mediaAttachments?.length) {
    text +=
      ' ' +
      mediaAttachments
        .map(
          (m: { type: string }) =>
            ({
              image: '🖼️',
              gifv: '🎞️',
              video: '📹',
              audio: '🎵',
              unknown: '',
            })[m.type] || '',
        )
        .join('');
  }
  if (hasQuote) {
    const quotePeek = statusPeek((quote as { quotedStatus: StatusPeekable }).quotedStatus);
    text += `\n\n❝\n${quotePeek}\n❞`;
  }
  return text;
}

export default statusPeek;
