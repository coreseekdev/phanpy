import { deepEqual } from 'fast-equals';
import { useEffect, useRef } from 'preact/hooks';

import useInterval from '../utils/useInterval';
import {
  getCurrentAccountNS,
  getPreferences,
} from '../utils/store-utils';
import db from '../utils/db';
import states from '../utils/states';

interface MediaAttachment {
  id?: string;
  fileData?: ArrayBuffer;
  fileName?: string;
  file?: File;
  type?: string;
  size?: number;
  url?: string;
  description?: string | null;
}

interface PollData {
  options: string[];
  expiresIn: number;
  multiple: boolean;
}

interface DraftData {
  uid: string;
  status: string;
  spoilerText: string;
  visibility: string;
  language: string;
  sensitive: boolean;
  sensitiveMedia: boolean | null;
  poll: PollData | null;
  mediaAttachments: MediaAttachment[];
  scheduledAt: Date | null;
  quoteApprovalPolicy: string;
}

interface UseComposeDraftProps {
  UID: { current: string };
  replyToStatus?: {
    id: string;
    account: {
      id: string;
      username: string;
      acct: string;
    };
  } | null;
  editStatus?: object | null;
  currentQuoteStatus?: {
    id: string;
  } | null;
  textareaRef: { current: HTMLTextAreaElement | undefined };
  spoilerTextRef: { current: HTMLInputElement | undefined };
  visibility: string;
  language: string;
  sensitive: boolean;
  sensitiveMedia: boolean | null;
  poll: PollData | null;
  mediaAttachments: MediaAttachment[];
  scheduledAt: Date | null;
  quoteApprovalPolicy: string;
  canClose: () => boolean;
}

interface UseComposeDraftReturn {
  saveDraft: () => void;
  clearDraft: () => void;
}

export function useComposeDraft({
  UID,
  replyToStatus,
  editStatus,
  currentQuoteStatus,
  textareaRef,
  spoilerTextRef,
  visibility,
  language,
  sensitive,
  sensitiveMedia,
  poll,
  mediaAttachments,
  scheduledAt,
  quoteApprovalPolicy,
  canClose,
}: UseComposeDraftProps): UseComposeDraftReturn {
  const prevBackgroundDraft = useRef({});

  const draftKey = () => {
    const ns = getCurrentAccountNS();
    return `${ns}#${UID.current}`;
  };

  const saveUnsavedDraft = () => {
    // Not enabling this for editing status
    // I don't think this warrant a draft mode for a status that's already posted
    // Maybe it could be a big edit change but it should be rare
    if (editStatus) return;
    if (states.composerState.minimized) return;
    const key = draftKey();
    const backgroundDraft = {
      key,
      replyTo: replyToStatus
        ? {
            /* Smaller payload of replyToStatus. Reasons:
              - No point storing whole thing
              - Could have media attachments
              - Could be deleted/edited later
            */
            id: replyToStatus.id,
            account: {
              id: replyToStatus.account.id,
              username: replyToStatus.account.username,
              acct: replyToStatus.account.acct,
            },
          }
        : null,
      draftStatus: {
        uid: UID.current,
        status: textareaRef.current?.value || '',
        spoilerText: spoilerTextRef.current?.value || '',
        visibility,
        language,
        sensitive,
        sensitiveMedia,
        poll,
        mediaAttachments,
        scheduledAt,
        quoteApprovalPolicy,
      },
      quote: currentQuoteStatus?.id
        ? {
            // Smaller payload, same reason as replyTo
            id: currentQuoteStatus.id,
          }
        : null,
    };
    if (
      !deepEqual(backgroundDraft, prevBackgroundDraft.current) &&
      !canClose()
    ) {
      console.debug('not equal', backgroundDraft, prevBackgroundDraft.current);
      db.drafts
        .set(key, {
          ...backgroundDraft,
          state: 'unsaved',
          updatedAt: Date.now(),
        })
        .then(() => {
          console.debug('DRAFT saved', key, backgroundDraft);
        })
        .catch((e) => {
          console.error('DRAFT failed', key, e);
        });
      prevBackgroundDraft.current = structuredClone(backgroundDraft);
    }
  };

  const clearDraft = () => {
    db.drafts.del(draftKey());
  };

  // Save draft every 5 seconds
  useInterval(saveUnsavedDraft, 5000);

  // Save draft on mount and clear on unmount
  useEffect(() => {
    saveUnsavedDraft();
    // If unmounted, means user discarded the draft
    // Also means pop-out 🙈, but it's okay because the pop-out will persist the ID and re-create the draft
    return () => {
      clearDraft();
    };
  }, []);

  return {
    saveDraft: saveUnsavedDraft,
    clearDraft,
  };
}
