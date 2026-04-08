import type { Status, InstanceConfiguration } from 'masto';
import { useLingui } from '@lingui/react/macro';
import { useState } from 'preact/hooks';

import { api } from '../utils/api';
import { saveStatus } from '../utils/states';
import supports from '../utils/supports';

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

interface UseComposeFormSubmitProps {
  status: string;
  spoilerText: string;
  visibility: string;
  sensitive: boolean;
  sensitiveMedia: boolean;
  language: string;
  mediaAttachments: MediaAttachment[];
  poll: PollData | null;
  quoteStatus?: Status;
  replyToStatus?: Status;
  editStatus?: Status;
  scheduledAt?: string;
  quoteApprovalPolicy: string;
  UID: { current: string };
  instance: string;
  configuration: InstanceConfiguration;
  onClose?: (data?: Record<string, unknown>) => void;
  setUIState: (state: string) => void;
}

interface UseComposeFormSubmitReturn {
  onSubmit: (e: Event) => Promise<void>;
  isSubmitting: boolean;
}

function removeNullUndefined(obj: Record<string, unknown>): Record<string, unknown> {
  for (let key in obj) {
    if (obj[key] === null || obj[key] === undefined) {
      delete obj[key];
    }
  }
  return obj;
}

export function useComposeFormSubmit({
  visibility,
  sensitive,
  sensitiveMedia,
  language,
  mediaAttachments,
  poll,
  quoteStatus,
  replyToStatus,
  editStatus,
  scheduledAt,
  quoteApprovalPolicy,
  UID,
  instance,
  configuration,
  onClose,
  setUIState,
}: UseComposeFormSubmitProps): UseComposeFormSubmitReturn {
  const { t } = useLingui();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (e: Event) => {
    e.preventDefault();

    const formData = new FormData(e.target as HTMLFormElement);
    const entries = Object.fromEntries(formData.entries());
    console.log('ENTRIES', entries);
    let {
      status,
      visibility: formVisibility,
      sensitive: formSensitive,
      sensitiveMedia: formSensitiveMedia,
      spoilerText: formSpoilerText,
      scheduledAt: formScheduledAt,
      quoteApprovalPolicy: formQuoteApprovalPolicy,
    } = entries as Record<string, string>;

    // Pre-cleanup
    // checkboxes return "on" if checked
    const sensitive = formSensitive === 'on';
    const sensitiveMedia = formSensitiveMedia === 'on';

    // Convert datetime-local input value to RFC3339 Date string value
    scheduledAt = formScheduledAt
      ? new Date(formScheduledAt).toISOString()
      : undefined;

    // Validation
    if (poll) {
      if (poll.options.length < 2) {
        alert(t`Poll must have at least 2 options`);
        return;
      }
      if (poll.options.some((option) => option === '')) {
        alert(t`Some poll choices are empty`);
        return;
      }
    }

    if (mediaAttachments.length > 0) {
      // If there are media attachments, check if they have no descriptions
      const hasNoDescriptions = mediaAttachments.some(
        (media) => !media.description?.trim?.(),
      );
      if (hasNoDescriptions) {
        const yes = confirm(
          t`Some media have no descriptions. Continue?`,
        );
        if (!yes) return;
      }
    }

    // Post-cleanup
    spoilerText = (sensitive && formSpoilerText) || undefined;
    status = status === '' ? undefined : status;

    const { masto } = api();

    // Import states dynamically to avoid circular dependency
    const { default: states } = await import('../utils/states');

    states.composerState.publishing = true;
    setUIState('loading');
    setIsSubmitting(true);

    try {
      console.log('MEDIA ATTACHMENTS', mediaAttachments);
      if (mediaAttachments.length > 0) {
        // Upload media attachments first
        const mediaPromises = mediaAttachments.map((attachment) => {
          const { fileData, fileName, file, type, description, id } =
            attachment;
          console.log('UPLOADING', attachment);
          if (id) {
            // If already uploaded
            return attachment;
          } else {
            // Reconstruct File from fileData, or fall back to legacy file object
            const fileObj = fileData
              ? new File([fileData], fileName || 'upload', { type })
              : file;
            const params = removeNullUndefined({
              file: fileObj,
              description,
            });
            return masto.v2.media.create(params).then((res) => {
              if (res.id) {
                attachment.id = res.id;
              }
              return res;
            });
          }
        });
        const results = await Promise.allSettled(mediaPromises);

        // If any failed, return
        if (
          results.some((result) => {
            return result.status === 'rejected' || !result.value?.id;
          })
        ) {
          states.composerState.publishing = false;
          states.composerState.publishingError = true;
          setUIState('error');
          setIsSubmitting(false);
          // Alert all the reasons
          results.forEach((result, i) => {
            if (result.status === 'rejected') {
              console.error(result);
              alert((result as PromiseRejectedResult).reason || t`Attachment #${i} failed`);
            }
          });
          return;
        }

        console.log({ results, mediaAttachments });
      }

      const supportsNativeQuote = () => {
        return configuration?.posts?.quoteSupported === true;
      };

      let params = {
        status,
        spoiler_text: spoilerText,
        language,
        sensitive: sensitive || sensitiveMedia,
        poll,
        media_ids: mediaAttachments.map(
          (attachment) => attachment.id,
        ),
      };

      if (editStatus) {
        if (supportsNativeQuote()) {
          (params as Record<string, unknown>).quote_approval_policy = quoteApprovalPolicy;
        }
        if (
          supports('@mastodon') ||
          supports('@gotosocial/edit-media-attributes')
        ) {
          (params as Record<string, unknown>).media_attributes = mediaAttachments.map(
            (attachment) => {
              return {
                id: attachment.id,
                description: attachment.description,
              };
            },
          );
        }
      } else {
        if (supportsNativeQuote() && quoteStatus?.id) {
          (params as Record<string, unknown>).quoted_status_id = quoteStatus.id;
          (params as Record<string, unknown>).quote_approval_policy = quoteApprovalPolicy;
        }
        (params as Record<string, unknown>).visibility = formVisibility;
        (params as Record<string, unknown>).in_reply_to_id = replyToStatus?.id || undefined;
        (params as Record<string, unknown>).scheduled_at = scheduledAt;
      }

      params = removeNullUndefined(params) as Record<string, unknown>;
      console.log('POST', params);

      let newStatus;
      if (editStatus) {
        newStatus = await masto.v1.statuses
          .$select(editStatus.id)
          .update(params);
        saveStatus(newStatus, instance, {
          skipThreading: true,
        });
      } else {
        try {
          newStatus = await masto.v1.statuses.create(params, {
            requestInit: {
              headers: {
                'Idempotency-Key': UID.current,
              },
            },
          });
        } catch (_) {
          // If idempotency key fails, try again without it
          newStatus = await masto.v1.statuses.create(params);
        }
      }
      states.composerState.minimized = false;
      states.composerState.publishing = false;
      setUIState('default');
      setIsSubmitting(false);

      // Close
      onClose?.({
        // type: post, reply, edit
        type: editStatus ? 'edit' : replyToStatus ? 'reply' : 'post',
        newStatus,
        instance,
        scheduledAt,
      });
    } catch (e) {
      const { default: states } = await import('../utils/states');
      states.composerState.publishing = false;
      states.composerState.publishingError = true;
      console.error(e);
      alert((e as { reason?: string })?.reason || e);
      setUIState('error');
      setIsSubmitting(false);
    }
  };

  return {
    onSubmit,
    isSubmitting,
  };
}
