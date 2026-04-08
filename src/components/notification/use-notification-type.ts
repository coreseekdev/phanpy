import { getCurrentAccountID } from '../../utils/store-utils';

interface UseNotificationTypeParams {
  notification: any;
  status?: any;
}

interface UseNotificationTypeResult {
  type: string;
  favsCount: number;
  reblogsCount: number;
}

export function useNotificationType({
  notification,
  status,
}: UseNotificationTypeParams): UseNotificationTypeResult {
  let { type } = notification;

  // Handle favourite+reblog type
  let favsCount = 0;
  let reblogsCount = 0;
  if (type === 'favourite+reblog') {
    const { _accounts } = notification;
    if (_accounts) {
      for (const acc of _accounts) {
        if (acc._types?.includes('favourite')) {
          favsCount++;
        }
        if (acc._types?.includes('reblog')) {
          reblogsCount++;
        }
      }
    }
    if (!reblogsCount && favsCount) type = 'favourite';
    if (!favsCount && reblogsCount) type = 'reblog';
  }

  return { type, favsCount, reblogsCount };
}
