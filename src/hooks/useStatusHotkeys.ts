import { useRef, RefObject } from 'preact/hooks';
import { useHotkeys } from 'react-hotkeys-hook';

import haptics from '../utils/haptics';
import niceDateTime from '../utils/nice-date-time';
import openCompose from '../utils/open-compose';
import { supportsNativeQuote } from '../utils/quote-utils';
import showCompose from '../utils/show-compose';
import showToast from '../utils/show-toast';

interface UseStatusHotkeysOptions {
  hotkeysEnabled: boolean;
  status: any;
  instance: string;
  authenticated: boolean;
  sameInstance: boolean;
  canBoost: boolean;
  quoteDisabled: boolean;
  quoteMetaText: string;
  isSizeLarge: boolean;
  username?: string;
  acct?: string;
  url?: string;
  reblogged: boolean;
  statusRef: RefObject<HTMLElement>;
  replyStatus: (e?: any, replyMode?: string) => void;
  confirmBoostStatus: () => Promise<boolean>;
  favouriteStatusNotify: () => Promise<void>;
  bookmarkStatusNotify: () => Promise<void>;
}

interface HotkeyRefs {
  rRef: RefObject<HTMLElement>;
  fRef: RefObject<HTMLElement>;
  dRef: RefObject<HTMLElement>;
  bRef: RefObject<HTMLElement>;
  xRef: RefObject<HTMLElement>;
  qRef: RefObject<HTMLElement>;
}

export function useStatusHotkeys({
  hotkeysEnabled,
  status,
  instance,
  authenticated,
  sameInstance,
  canBoost,
  quoteDisabled,
  quoteMetaText,
  isSizeLarge,
  username,
  acct,
  url,
  reblogged,
  statusRef,
  replyStatus,
  confirmBoostStatus,
  favouriteStatusNotify,
  bookmarkStatusNotify,
}: UseStatusHotkeysOptions): HotkeyRefs {
  const rRef = useHotkeys(
    'r, shift+r',
    (e, handler) => {
      // Fix bug: shift+r is fired even when r is pressed due to useKey: true
      if (e.shiftKey !== handler.shift) return;
      replyStatus(e);
    },
    {
      enabled: hotkeysEnabled,
      useKey: true,
      ignoreEventWhen: (e) =>
        e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== 'r',
    },
  );

  const fRef = useHotkeys('f, l', favouriteStatusNotify, {
    enabled: hotkeysEnabled,
    ignoreEventWhen: (e) =>
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey ||
      !['f', 'l'].includes(e.key.toLowerCase()),
    useKey: true,
  });

  const dRef = useHotkeys('d', bookmarkStatusNotify, {
    enabled: hotkeysEnabled,
    useKey: true,
    ignoreEventWhen: (e) =>
      e.metaKey ||
      e.ctrlKey ||
      e.altKey ||
      e.shiftKey ||
      e.key.toLowerCase() !== 'd',
  });

  const bRef = useHotkeys(
    'shift+b',
    (e) => {
      // Need shiftKey check due to useKey: true
      if (!e.shiftKey) return;

      (async () => {
        try {
          const done = await confirmBoostStatus();
          if (!isSizeLarge && done) {
            showToast(
              reblogged
                ? `Unboosted @${username || acct}'s post`
                : `Boosted @${username || acct}'s post`,
            );
          }
        } catch (e) {}
      })();
    },
    {
      enabled: hotkeysEnabled && canBoost,
      useKey: true,
      ignoreEventWhen: (e) =>
        e.metaKey || e.ctrlKey || e.altKey || e.key.toLowerCase() !== 'b',
    },
  );

  const xRef = useHotkeys(
    'x',
    (e) => {
      const activeStatus = document.activeElement.closest(
        '.status-link, .status-focus',
      );
      if (activeStatus) {
        const spoilerButton = activeStatus.querySelector(
          `.spoiler-button:not(.spoiling)`,
        );
        if (spoilerButton) {
          e.stopPropagation();
          spoilerButton.click();
        } else {
          const spoilerMediaButton = activeStatus.querySelector(
            `.spoiler-media-button:not(.spoiling)`,
          );
          if (spoilerMediaButton) {
            e.stopPropagation();
            spoilerMediaButton.click();
          }
        }
      }
    },
    {
      useKey: true,
      ignoreEventWhen: (e) =>
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        e.key.toLowerCase() !== 'x',
    },
  );

  const qRef = useHotkeys(
    'q',
    (e) => {
      if (!sameInstance || !authenticated) {
        return alert(
          "Sorry, your current logged-in server can't interact with this post from another server.",
        );
      }

      if (supportsNativeQuote()) {
        if (quoteDisabled) {
          showToast(quoteMetaText);
        } else {
          showCompose({
            quoteStatus: status,
          });
        }
        // Don't fallback to non-native if quoteDisabled
      } else {
        showCompose({
          draftStatus: {
            status: `\n${url}`,
          },
        });
      }
    },
    {
      enabled: hotkeysEnabled,
      useKey: true,
      ignoreEventWhen: (e) =>
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.shiftKey ||
        e.key.toLowerCase() !== 'q',
    },
  );

  return {
    rRef,
    fRef,
    dRef,
    bRef,
    xRef,
    qRef,
  };
}
