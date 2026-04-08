import { useMemo } from 'preact/hooks';

import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';

import {
  getPostQuoteApprovalPolicy,
  supportsNativeQuote,
} from '../utils/quote-utils';

const quoteMessages = {
  quotePrivate: msg`Private posts cannot be quoted`,
  requestQuote: msg`Request to quote`,
  quoteManualReview: msg`Author will manually review`,
  quoteFollowersOnly: msg`Only followers can quote this post`,
  quoteCannot: msg`You are not allowed to quote this post`,
};

interface UseVisibilityPermissionsOptions {
  authenticated: boolean;
  isSelf: boolean;
  visibility: string;
  quoteApproval?: any;
  isPublic: boolean;
  currentAccount: string;
  accountId: string;
}

interface UseVisibilityPermissionsResult {
  isPublic: boolean;
  canBoost: boolean;
  canQuote: boolean;
  quoteDisabled: boolean;
  quoteText: string;
  quoteMetaText?: string;
  postQuoteApprovalPolicy: string;
}

export function useVisibilityPermissions({
  authenticated,
  isSelf,
  visibility,
  quoteApproval,
  isPublic: isPublicProp,
  currentAccount,
  accountId,
}: UseVisibilityPermissionsOptions): UseVisibilityPermissionsResult {
  const { t, _ } = useLingui();

  const isPublic = ['public', 'unlisted'].includes(visibility);
  const canBoost = useMemo(() => {
    if (!authenticated) return false;
    if (isPublic) return true;
    if (visibility === 'private' && isSelf) return true;
    return false;
  }, [authenticated, isPublic, visibility, isSelf]);

  // Quote logic blatantly copied from https://github.com/mastodon/mastodon/blob/854aaec6fe69df02e6d850cb90eef37032b4d72f/app/javascript/mastodon/components/status/boost_button_utils.ts#L131-L163
  const quoteDisabled = useMemo(() => {
    if (!supportsNativeQuote()) return true;

    const isMine = currentAccount && currentAccount === accountId;
    const isMineAndPrivate = isMine && visibility === 'private';
    const isQuoteAutomaticallyAccepted =
      quoteApproval?.currentUser === 'automatic' &&
      (isPublic || isMineAndPrivate);
    const isQuoteManuallyAccepted =
      quoteApproval?.currentUser === 'manual' && (isPublic || isMineAndPrivate);
    const isQuoteFollowersOnly =
      quoteApproval?.automatic?.[0] === 'followers' ||
      quoteApproval?.manual?.[0] === 'followers';

    if (!isPublic && !isMine) {
      return true;
    } else if (isQuoteAutomaticallyAccepted) {
      return false;
    } else if (isQuoteManuallyAccepted) {
      return false;
    } else {
      return true;
    }
  }, [quoteApproval, isPublic, currentAccount, accountId, visibility]);

  const quoteText = useMemo(() => {
    if (!supportsNativeQuote() || quoteDisabled) return t`Quote`;

    const isMine = currentAccount && currentAccount === accountId;
    const isMineAndPrivate = isMine && visibility === 'private';
    const isQuoteManuallyAccepted =
      quoteApproval?.currentUser === 'manual' && (isPublic || isMineAndPrivate);

    if (isQuoteManuallyAccepted) {
      return _(quoteMessages.requestQuote);
    }
    return t`Quote`;
  }, [quoteDisabled, quoteApproval, isPublic, currentAccount, accountId, visibility, t, _]);

  const quoteMetaText = useMemo(() => {
    if (!supportsNativeQuote()) return undefined;

    const isMine = currentAccount && currentAccount === accountId;
    const isMineAndPrivate = isMine && visibility === 'private';
    const isQuoteManuallyAccepted =
      quoteApproval?.currentUser === 'manual' && (isPublic || isMineAndPrivate);
    const isQuoteFollowersOnly =
      quoteApproval?.automatic?.[0] === 'followers' ||
      quoteApproval?.manual?.[0] === 'followers';

    if (!isPublic && !isMine) {
      return _(quoteMessages.quotePrivate);
    } else if (isQuoteManuallyAccepted) {
      return _(quoteMessages.quoteManualReview);
    } else if (quoteDisabled) {
      return isQuoteFollowersOnly
        ? _(quoteMessages.quoteFollowersOnly)
        : _(quoteMessages.quoteCannot);
    }
    return undefined;
  }, [
    quoteDisabled,
    quoteApproval,
    isPublic,
    currentAccount,
    accountId,
    visibility,
    _,
  ]);

  const postQuoteApprovalPolicy = useMemo(
    () => getPostQuoteApprovalPolicy(quoteApproval),
    [quoteApproval],
  );

  const canQuote = useMemo(() => {
    return supportsNativeQuote() && !quoteDisabled;
  }, [quoteDisabled]);

  return {
    isPublic,
    canBoost,
    canQuote,
    quoteDisabled,
    quoteText,
    quoteMetaText,
    postQuoteApprovalPolicy,
  };
}
