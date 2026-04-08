import type { InstanceConfiguration } from 'masto';
import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { useState } from 'preact/hooks';

import { api } from '../utils/api';
import { getDtfLocale } from '../utils/dtf-locale';
import mem from '../utils/mem';
import states from '../utils/states';
import unfurlMastodonLink from '../utils/unfurl-link';
import {
  supportsNativeQuote,
} from '../utils/quote-utils';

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

interface UseComposeMediaProps {
  instance: string;
  maxMediaAttachments?: number;
  configuration: InstanceConfiguration;
  editStatus?: any;
  currentQuoteStatus?: any;
  quoteStatus?: any;
  visibility?: string;
  poll?: any;
  onClose?: () => void;
  setQuoteSuggestion?: (suggestion: any) => void;
  setLocalQuoteStatus?: (status: any) => void;
}

interface UseComposeMediaReturn {
  mediaAttachments: MediaAttachment[];
  sensitiveMedia: boolean;
  setSensitiveMedia: (sensitive: boolean) => void;
  processFiles: (files: File[]) => Promise<MediaAttachment[] | null>;
  handlePastedLink: (url: string) => Promise<void>;
  removeMedia: (index: number) => void;
  updateMediaDescription: (index: number, description: string) => void;
  setMediaAttachments: (attachments: MediaAttachment[] | ((prev: MediaAttachment[]) => MediaAttachment[])) => void;
}

function isMimeTypeSupported(fileType: string, supportedMimeTypes?: string[]): boolean {
  if (!supportedMimeTypes) return true;
  if (supportedMimeTypes.includes(fileType)) return true;

  // If type is not supported, try to find a supported type with the same subtype
  // E.g. application/ogg -> audio/ogg
  const [suffixType, subtype] = fileType.split('/');
  const subTypeMap: Record<string, string> = {};
  supportedMimeTypes.forEach((mimeType) => {
    const [t, st] = mimeType.split('/');
    subTypeMap[st] = t;
  });

  return !!subTypeMap[subtype];
}

const LF = mem((locale) => new Intl.ListFormat(locale || undefined));

export function useComposeMedia({
  instance,
  maxMediaAttachments,
  configuration,
  editStatus,
  currentQuoteStatus,
  quoteStatus,
  visibility,
  poll,
  setQuoteSuggestion,
  setLocalQuoteStatus,
}: UseComposeMediaProps): UseComposeMediaReturn {
  const { i18n, _ } = useLingui();
  const [mediaAttachments, setMediaAttachments] = useState<MediaAttachment[]>([]);
  const [sensitiveMedia, setSensitiveMedia] = useState(false);
  const lf = LF(i18n.locale);

  const {
    mediaAttachments: {
      supportedMimeTypes,
    } = {},
  } = configuration || {};

  const currentAccountInfo = api().currentAccount?.info;

  // Quote eligibility logic duplicated from status.jsx
  const checkQuoteEligibility = (status) => {
    if (!supportsNativeQuote()) return false;

    const { visibility, quoteApproval, account } = status;
    const isSelf = currentAccountInfo && currentAccountInfo.id === account.id;
    const isPublic = ['public', 'unlisted'].includes(visibility);
    const isMineAndPrivate = isSelf && visibility === 'private';

    const isQuoteAutomaticallyAccepted =
      quoteApproval?.currentUser === 'automatic' &&
      (isPublic || isMineAndPrivate);
    const isQuoteManuallyAccepted =
      quoteApproval?.currentUser === 'manual' && (isPublic || isMineAndPrivate);

    if (!isPublic && !isSelf) {
      return false;
    } else if (isQuoteAutomaticallyAccepted) {
      return true;
    } else if (isQuoteManuallyAccepted) {
      return true;
    } else {
      return false;
    }
  };

  const processFiles = async (files: File[]): Promise<MediaAttachment[] | null> => {
    const supportedFiles = [];
    const unsupportedFiles = [];
    for (const file of files || []) {
      if (!isMimeTypeSupported(file.type, supportedMimeTypes)) {
        unsupportedFiles.push(file);
      } else {
        supportedFiles.push(file);
      }
    }

    if (unsupportedFiles.length > 0) {
      alert(
        plural(unsupportedFiles.length, {
          one: `File ${unsupportedFiles[0].name} is not supported.`,
          other: `Files ${lf.format(
            unsupportedFiles.map((f) => f.name),
          )} are not supported.`,
        }),
      );
    }

    if (supportedFiles.length > 0) {
      // Auto-cut-off files to avoid exceeding maxMediaAttachments
      let allowedFiles = supportedFiles;
      if (maxMediaAttachments !== undefined) {
        const max = maxMediaAttachments - mediaAttachments.length;
        if (max <= 0) {
          alert(
            plural(maxMediaAttachments, {
              one: 'You can only attach up to 1 file.',
              other: 'You can only attach up to # files.',
            }),
          );
          return null;
        }
        allowedFiles = allowedFiles.slice(0, max);
      }
      return Promise.all(
        allowedFiles.map(async (file) => ({
          fileData: await file.arrayBuffer(),
          fileName: file.name,
          type: file.type,
          size: file.size,
          url: URL.createObjectURL(file),
          id: null,
          description: null,
        })),
      );
    }
    return null;
  };

  const handlePastedLink = async (url: string) => {
    // Handle QP links
    if (supportsNativeQuote()) {
      // Quotes cannot coexist with media attachments or polls
      if (mediaAttachments.length > 0 || poll) {
        return;
      }

      // Cannot add/remove/replace current quote when editing
      if (editStatus) {
        return;
      }

      // Don't show quote suggestion when visibility is 'direct'
      if (visibility === 'direct') {
        return;
      }

      try {
        const unfurledData = await unfurlMastodonLink(instance, url);
        if (unfurledData?.id) {
          const status =
            states.statuses[`${unfurledData.instance}/${unfurledData.id}`];
          if (status && checkQuoteEligibility(status)) {
            // Don't show suggestion if it's the same as current quote
            if (currentQuoteStatus?.id === status.id) {
              return;
            }

            setQuoteSuggestion?.({
              status,
              instance: unfurledData.instance,
              url: unfurledData.originalURL,
            });
          }
        }
      } catch (error) {
        console.error(error);
      }
    }
  };

  const removeMedia = (index: number) => {
    setMediaAttachments((attachments) => {
      return attachments.filter((_, j) => j !== index);
    });
  };

  const updateMediaDescription = (index: number, description: string) => {
    setMediaAttachments((attachments) => {
      const newAttachments = [...attachments];
      newAttachments[index] = {
        ...newAttachments[index],
        description,
      };
      return newAttachments;
    });
  };

  return {
    mediaAttachments,
    sensitiveMedia,
    setSensitiveMedia,
    processFiles,
    handlePastedLink,
    removeMedia,
    updateMediaDescription,
    setMediaAttachments,
  };
}
