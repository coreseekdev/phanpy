import type { MouseEvent } from 'react';

import states from './states';

const supportsHover = window.matchMedia('(hover: hover)').matches;

interface Mention {
  url: string;
  acct: string;
  username: string;
}

interface HandleContentLinksOptions {
  mentions?: Mention[];
  instance?: string;
  previewMode?: boolean;
  statusURL?: string;
}

function handleContentLinks(opts: HandleContentLinksOptions) {
  const { mentions = [], instance, previewMode, statusURL } = opts || {};
  return (e: MouseEvent) => {
    // If cmd/ctrl/shift/alt key is pressed or middle-click, let the browser handle it
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.which === 2) {
      return;
    }

    let target = e.target as HTMLElement;

    // Experiment opening custom emoji in a modal
    // TODO: Rename this function because it's not just for links
    if (target.closest('.shortcode-emoji')) {
      const imgTarget = target as HTMLImageElement;
      const { naturalWidth, naturalHeight, width, height } = imgTarget;
      const kindaLargeRatio = 2;
      const kindaLarge =
        naturalWidth > width * kindaLargeRatio ||
        naturalHeight > height * kindaLargeRatio;
      if (kindaLarge) {
        e.preventDefault();
        e.stopPropagation();
        states.showMediaModal = {
          mediaAttachments: [
            {
              type: 'image',
              url: imgTarget.src,
              description: imgTarget.title || imgTarget.alt,
            },
          ],
        };
        return;
      }
    }

    const linkTarget = target.closest('a');
    if (!linkTarget) return;
    // Only handle links inside, not itself or anything outside
    if (!e.currentTarget.contains(linkTarget)) return;

    const { href } = linkTarget;

    const prevText = linkTarget.previousSibling?.textContent;
    const textBeforeLinkIsAt =
      prevText?.endsWith('@') || prevText?.endsWith('＠');
    const textStartsWithAt =
      linkTarget.innerText.startsWith('@') || linkTarget.innerText.startsWith('＠');
    if (
      ((linkTarget.classList.contains('u-url') ||
        linkTarget.classList.contains('mention')) &&
        textStartsWithAt) ||
      (textBeforeLinkIsAt && !textStartsWithAt)
    ) {
      const targetText = (
        linkTarget.querySelector('span') || linkTarget
      ).innerText.trim();
      const username = targetText.replace(/^[@＠]/, '');
      // Only fallback to acct/username check if url doesn't match
      const mention =
        mentions.find((mention) => mention.url === href) ||
        mentions.find(
          (mention) =>
            mention.acct === username || mention.username === username,
        );
      console.warn('MENTION', mention, href);
      if (mention) {
        e.preventDefault();
        e.stopPropagation();
        states.showAccount = {
          account: mention.acct,
          instance,
        };
        return;
      } else if (!/^http/i.test(targetText)) {
        console.log('mention not found', targetText);
        e.preventDefault();
        e.stopPropagation();
        states.showAccount = {
          account: href,
          instance,
        };
        return;
      }
    } else if (!previewMode) {
      const textBeforeLinkIsHash =
        prevText?.endsWith('#') || prevText?.endsWith('＃');
      if (linkTarget.classList.contains('hashtag') || textBeforeLinkIsHash) {
        e.preventDefault();
        e.stopPropagation();
        const tag = linkTarget.innerText.replace(/^[#＃]/, '').trim();
        const hashURL = instance ? `#/${instance}/t/${tag}` : `#/t/${tag}`;
        console.log({ hashURL });
        location.hash = hashURL;
        return;
      } else if ((states.unfurledLinks[href] as { url?: string })?.url && statusURL !== href) {
        // If unfurled AND not self-referential
        e.preventDefault();
        e.stopPropagation();
        states.prevLocation = {
          pathname: location.hash.replace(/^#/, ''),
        };
        location.hash = `#${(states.unfurledLinks[href] as { url: string }).url}`;
        return;
      }
    }

    try {
      const urlObj = URL.parse(href);
      const domain = urlObj!.hostname.replace(/^www\./i, '');
      const containsDomain = linkTarget.innerText
        .toLowerCase()
        .includes(domain.toLowerCase());
      // Only show this on non-hover devices (touch-only)
      // Assuming that hover-supported = there's a statusbar to see the URL
      // Non-hover devices don't have statusbar, so we show this
      if (!containsDomain && !supportsHover) {
        e.preventDefault();
        e.stopPropagation();
        const linkText = linkTarget.innerText.trim();
        states.showOpenLink = {
          url: href,
          linkText,
        };
      }
    } catch (e) {}
  };
}

export default handleContentLinks;
