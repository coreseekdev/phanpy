import { useEffect, useRef } from 'preact/hooks';
import { useLingui } from '@lingui/react/macro';
import useCloseWatcher from '../utils/useCloseWatcher';
import { useHotkeys } from 'react-hotkeys-hook';

interface UseComposeCloseConfirmationOptions {
  uiState: string;
  mediaAttachments: any[];
  replyToStatus?: any;
  editStatus?: any;
  currentAccountInfo: any;
  textareaRef: React.RefObject<HTMLTextAreaElement>;
  standalone?: boolean;
  onClose?: () => void;
}

export function useComposeCloseConfirmation({
  uiState,
  mediaAttachments,
  replyToStatus,
  editStatus,
  currentAccountInfo,
  textareaRef,
  standalone,
  onClose,
}: UseComposeCloseConfirmationOptions) {
  const { t } = useLingui();
  const beforeUnloadCopy = t`You have unsaved changes. Discard this post?`;

  const canClose = () => {
    if (!textareaRef.current) return false;

    const { value, dataset } = textareaRef.current;

    // check if loading
    if (uiState === 'loading') {
      return false;
    }

    // check for status and media attachments
    const hasValue = (value || '')
      .trim()
      .replace(/^\p{White_Space}+|\p{White_Space}+$/gu, '');
    const hasMediaAttachments = mediaAttachments.length > 0;
    if (!hasValue && !hasMediaAttachments) {
      return true;
    }

    // check if all media attachments have IDs
    const hasIDMediaAttachments =
      mediaAttachments.length > 0 &&
      mediaAttachments.every((media) => media.id);
    if (hasIDMediaAttachments) {
      return true;
    }

    // check if status contains only "@acct", if replying
    const isSelf = replyToStatus?.account.id === currentAccountInfo.id;
    const hasOnlyAcct =
      replyToStatus && value.trim() === `@${replyToStatus.account.acct}`;
    if (!isSelf && hasOnlyAcct) {
      return true;
    }

    // check if status is same with source
    const sameWithSource = value === dataset?.source;
    if (sameWithSource) {
      return true;
    }

    return false;
  };

  const confirmClose = () => {
    if (!canClose()) {
      const yes = confirm(beforeUnloadCopy);
      return yes;
    }
    return true;
  };

  useEffect(() => {
    // Show warning if user tries to close window with unsaved changes
    const handleBeforeUnload = (e) => {
      if (!canClose()) {
        e.preventDefault();
        e.returnValue = beforeUnloadCopy;
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload, {
      capture: true,
    });
    return () =>
      window.removeEventListener('beforeunload', handleBeforeUnload, {
        capture: true,
      });
  }, [uiState, mediaAttachments, replyToStatus, editStatus, currentAccountInfo]);

  const supportsCloseWatcher = window.CloseWatcher;
  const escDownRef = useRef(false);

  useHotkeys(
    'esc',
    () => {
      escDownRef.current = true;
    },
    {
      enabled: !supportsCloseWatcher,
      enableOnFormTags: true,
      useKey: true,
      ignoreEventWhen: (e) => e.metaKey || e.ctrlKey || e.altKey || e.shiftKey,
    },
  );

  useHotkeys(
    'esc',
    () => {
      if (!standalone && escDownRef.current && confirmClose()) {
        onClose?.();
      }
      escDownRef.current = false;
    },
    {
      enabled: !supportsCloseWatcher,
      enableOnFormTags: true,
      keyup: true,
      ignoreEventWhen: (e) => {
        const modals = document.querySelectorAll('#modal-container > *');
        const hasModal = !!modals;
        const hasOnlyComposer =
          modals.length === 1 && modals[0].querySelector('#compose-container');
        return (
          (hasModal && !hasOnlyComposer) ||
          e.metaKey ||
          e.ctrlKey ||
          e.altKey ||
          e.shiftKey
        );
      },
      useKey: true,
    },
  );

  useCloseWatcher(() => {
    if (!standalone && confirmClose()) {
      onClose?.();
    }
  }, []);

  return { canClose, confirmClose };
}
