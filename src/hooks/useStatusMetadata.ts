import { useEffect, useMemo, useState } from 'preact/hooks';

import { useSnapshot } from 'valtio';

import { api } from '../utils/api';
import { memFetchAccount } from '../components/status-utils';
import states from '../utils/states';

interface UseStatusMetadataOptions {
  withinContext?: boolean;
  inReplyToAccountId?: string;
  accountId?: string;
  inReplyToId?: string;
  accountURL?: string;
  username?: string;
  displayName?: string;
  mentions?: any[];
  statusID?: string;
  sKey: string;
  statusAccount?: any;
  enableCommentHint?: boolean;
  visibility?: string;
  repliesCount?: number;
  card?: any;
  poll?: any;
  sensitive?: boolean;
  spoilerText?: string;
  mediaAttachments?: any[];
  reblog?: any;
  content?: string;
  contentLength?: number;
  forceShowCommentCount?: boolean;
  forceShowQuoteCount?: boolean | ((count: number) => boolean);
  quotesCount?: number;
}

const QUESTION_REGEX = /[??？︖❓❔⁇⁈⁉¿‽؟]/;
const SHOW_COMMENT_COUNT_LIMIT = 280;

interface UseStatusMetadataResult {
  inReplyToAccount: any;
  isThread: boolean;
  showCommentHint: boolean;
  showCommentCount: boolean;
  showQuoteCount: boolean;
}

export function useStatusMetadata({
  withinContext,
  inReplyToAccountId,
  accountId,
  inReplyToId,
  accountURL,
  username,
  displayName,
  mentions,
  statusID,
  sKey,
  statusAccount,
  enableCommentHint,
  visibility,
  repliesCount,
  card,
  poll,
  sensitive,
  spoilerText,
  mediaAttachments,
  reblog,
  content,
  contentLength = 0,
  forceShowCommentCount,
  forceShowQuoteCount,
  quotesCount,
}: UseStatusMetadataOptions): UseStatusMetadataResult {
  const snapStates = useSnapshot(states);
  const { masto, instance } = api();

  let inReplyToAccountRef = mentions?.find(
    (mention) => mention.id === inReplyToAccountId,
  );
  if (!inReplyToAccountRef && inReplyToAccountId === accountId) {
    inReplyToAccountRef = { url: accountURL, username, displayName };
  }

  const [inReplyToAccount, setInReplyToAccount] = useState(inReplyToAccountRef);

  useEffect(() => {
    if (!withinContext && !inReplyToAccount && inReplyToAccountId) {
      const account = states.accounts[inReplyToAccountId];
      if (account) {
        setInReplyToAccount(account);
        return;
      }

      const abortController = new AbortController();
      memFetchAccount(inReplyToAccountId, masto, abortController.signal)
        .then((account) => {
          setInReplyToAccount(account);
          states.accounts[account.id] = account;
        })
        .catch((e) => {});

      return () => {
        abortController.abort();
      };
    }
  }, [withinContext, inReplyToAccount, inReplyToAccountId, masto]);

  const isThread = useMemo(() => {
    return (
      (!!inReplyToId && inReplyToAccountId === statusAccount?.id) ||
      !!snapStates.statusThreadNumber[sKey]
    );
  }, [
    inReplyToId,
    inReplyToAccountId,
    statusAccount?.id,
    snapStates.statusThreadNumber,
    sKey,
  ]);

  const showCommentHint = useMemo(() => {
    return (
      enableCommentHint &&
      !isThread &&
      !withinContext &&
      !inReplyToId &&
      visibility === 'public' &&
      repliesCount > 0
    );
  }, [
    enableCommentHint,
    isThread,
    withinContext,
    inReplyToId,
    repliesCount,
    visibility,
  ]);

  const showCommentCount = useMemo(() => {
    if (forceShowCommentCount && repliesCount > 0) return true;
    if (
      card ||
      poll ||
      sensitive ||
      spoilerText ||
      mediaAttachments?.length ||
      isThread ||
      withinContext ||
      inReplyToId ||
      repliesCount <= 0
    ) {
      return false;
    }
    const containsQuestion = QUESTION_REGEX.test(content || '');
    if (!containsQuestion) return false;
    if (contentLength > 0 && contentLength <= SHOW_COMMENT_COUNT_LIMIT) {
      return true;
    }
    return false;
  }, [
    forceShowCommentCount,
    card,
    poll,
    sensitive,
    spoilerText,
    mediaAttachments,
    isThread,
    withinContext,
    inReplyToId,
    repliesCount,
    content,
    contentLength,
  ]);

  const showQuoteCount = useMemo(() => {
    return typeof forceShowQuoteCount === 'function'
      ? forceShowQuoteCount(quotesCount || 0)
      : forceShowQuoteCount && quotesCount > 0;
  }, [forceShowQuoteCount, quotesCount]);

  return {
    inReplyToAccount,
    isThread,
    showCommentHint,
    showCommentCount,
    showQuoteCount,
  };
}
