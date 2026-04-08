import { getCurrentAccountID } from '../../utils/store-utils';

interface NotificationTypeAnalysis {
  favsCount: number;
  reblogsCount: number;
  adjustedType: string;
}

export function analyzeNotificationTypes(
  notification: any
): NotificationTypeAnalysis {
  let { type, _accounts } = notification;
  let favsCount = 0;
  let reblogsCount = 0;

  if (type === 'favourite+reblog' && _accounts) {
    for (const acc of _accounts) {
      if (acc._types?.includes('favourite')) {
        favsCount++;
      }
      if (acc._types?.includes('reblog')) {
        reblogsCount++;
      }
    }
    if (!reblogsCount && favsCount) type = 'favourite';
    if (!favsCount && reblogsCount) type = 'reblog';
  }

  return {
    favsCount,
    reblogsCount,
    adjustedType: type,
  };
}

export function determinePollType(
  isSelf: boolean,
  isVoted: boolean
): 'poll' | 'poll-self' | 'poll-voted' {
  if (isSelf) return 'poll-self';
  if (isVoted) return 'poll-voted';
  return 'poll';
}

export function calculateNotificationCount(
  type: string,
  notificationsCount: number,
  sampleAccounts: any[] | undefined,
  _accounts: any[] | undefined,
  status: any
): number {
  if (
    (type === 'favourite' || type === 'reblog' || type === 'admin.sign_up') &&
    notificationsCount
  ) {
    const diffCount = notificationsCount > 0 && notificationsCount > sampleAccounts?.length;
    return diffCount ? notificationsCount : sampleAccounts?.length || 0;
  }
  return _accounts?.length || sampleAccounts?.length || (status ? 1 : 0);
}

export function checkIsFiltered(
  status: any,
  currentAccount: string,
  isSelf: boolean
): boolean {
  if (!status?.filtered) return false;

  const isOwnPost = status?.account?.id === currentAccount;
  const { isFiltered } = require('../../utils/filters');
  const filterInfo = isFiltered(status.filtered, 'notifications');

  return !isSelf && !isOwnPost && filterInfo?.action === 'hide';
}
