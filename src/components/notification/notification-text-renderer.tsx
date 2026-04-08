import { Trans } from '@lingui/react/macro';
import type { ComponentChildren } from 'preact';

import NameText from '../name-text';
import notificationTextContent from './notification-text-content';

interface NotificationTextRendererProps {
  type: string;
  account: any;
  sampleAccounts: any[];
  _accounts: any[];
  _statuses: any[];
  status: any;
  report: any;
  event: any;
  annualReport: any;
  isSelf: boolean;
  isVoted: boolean;
  isReplyToOthers: boolean;
  notificationsCount: number;
  count: number;
  postsCount: number;
  postType: string;
  notification: any;
  components: { Subject: any };
}

export function NotificationTextRenderer({
  type,
  account,
  sampleAccounts,
  _accounts,
  _statuses,
  status,
  report,
  event,
  annualReport,
  isSelf,
  isVoted,
  isReplyToOthers,
  notificationsCount,
  count,
  postsCount,
  postType,
  notification,
  components,
}: NotificationTextRendererProps) {
  let text: any;

  if (type === 'poll') {
    const pollType = isSelf ? 'poll-self' : isVoted ? 'poll-voted' : 'poll';
    text = notificationTextContent[pollType];
  } else if (notificationTextContent[type]) {
    text = notificationTextContent[type];
  } else {
    text = `[Unknown notification type: ${type}]`;
  }

  if (typeof text === 'function') {
    if (type === 'admin.report') {
      const targetAccount = report?.targetAccount;
      if (targetAccount) {
        text = text({
          account: <NameText account={account} showAvatar />,
          targetAccount: <NameText account={targetAccount} showAvatar />,
        });
      }
    } else if (type === 'severed_relationships') {
      const targetName = event?.targetName;
      if (targetName) {
        text = text({ name: targetName });
      }
    } else if (
      (type === 'emoji_reaction' || type === 'pleroma:emoji_reaction') &&
      notification.emoji
    ) {
      const emojiURL =
        notification.emoji_url ||
        status?.emojis?.find?.(
          (emoji: any) =>
            emoji?.shortcode ===
            notification.emoji.replace(/^:/, '').replace(/:$/, ''),
        );
      text = text({
        account: <NameText account={account} showAvatar />,
        emoji: notification.emoji,
        emojiURL,
      });
    } else if (type === 'annual_report') {
      text = text({
        ...notification.annualReport,
      });
    } else {
      text = text({
        account: account ? (
          <NameText account={account} showAvatar />
        ) : (
          sampleAccounts?.[0] && (
            <NameText account={sampleAccounts[0]} showAvatar />
          )
        ),
        count,
        postsCount,
        postType: isReplyToOthers ? 'reply' : 'post',
        components,
      });
    }
  }

  return <p>{text}</p>;
}
