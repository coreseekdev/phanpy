import type { Account, Status, Notification } from 'masto';

// This is like very lame "type-checking" lol
const notificationTypeKeys: Record<string, string[]> = {
  mention: ['account', 'status'],
  quote: ['account', 'status'],
  status: ['account', 'status'],
  reblog: ['account', 'status'],
  follow: ['account'],
  follow_request: ['account'],
  favourite: ['account', 'status'],
  poll: ['status'],
  update: ['status'],
};

const GROUP_TYPES = ['favourite', 'reblog', 'follow', 'admin.sign_up'];
const groupable = (type: string): boolean => GROUP_TYPES.includes(type);

interface GroupedNotificationAccount extends Account {
  _types?: string[];
}

interface GroupedNotification extends Notification {
  _ids?: string;
  _accounts?: GroupedNotificationAccount[];
  _statuses?: (Status | null)[];
  _groupKeys?: string[];
  _notificationsCount?: number[];
  _sampleAccountsCount?: number[];
}

export function fixNotifications(notifications: Notification[]): Notification[] {
  return notifications.filter((notification) => {
    const { type, id, createdAt } = notification;
    if (!type) {
      console.warn('Notification missing type', notification);
      return false;
    }
    if (!id || !createdAt) {
      console.warn('Notification missing id or createdAt', notification);
      // Continue processing this notification despite missing id or createdAt
    }
    const keys = notificationTypeKeys[type];
    if (keys?.length) {
      return keys.every((key) => !!(notification as Record<string, unknown>)[key]);
    }
    return true; // skip other types
  });
}

interface NotificationGroupsResponse {
  accounts?: Account[];
  notificationGroups?: Array<{
    sampleAccountIds?: string[];
    statusId?: string;
    [key: string]: unknown;
  }>;
  statuses?: Status[];
}

interface NotificationGroup {
  sampleAccountIds?: string[];
  statusId?: string;
  [key: string]: unknown;
}

interface MergedNotificationGroup extends NotificationGroup {
  sampleAccounts: (Account | undefined)[];
  status: Status | null;
}

export function massageNotifications2(
  notifications: NotificationGroupsResponse | Notification[],
): MergedNotificationGroup[] | Notification[] {
  if ((notifications as NotificationGroupsResponse).notificationGroups) {
    const {
      accounts = [],
      notificationGroups = [],
      statuses = [],
    } = notifications as NotificationGroupsResponse;
    return notificationGroups.map((group) => {
      const { sampleAccountIds, statusId } = group;
      const sampleAccounts =
        sampleAccountIds?.map((id) => accounts.find((a) => a.id === id)) || [];
      const status = statuses?.find((s) => s.id === statusId) || null;
      return {
        ...group,
        sampleAccounts,
        status,
      };
    });
  }
  return notifications as Notification[];
}

export function groupNotifications2(
  groupNotifications: GroupedNotification[],
): GroupedNotification[] {
  // Make grouped notifications to look like faux grouped notifications
  const newGroupNotifications: GroupedNotification[] = groupNotifications.map((gn) => {
    const {
      latestPageNotificationAt,
      mostRecentNotificationId,
      sampleAccounts,
      notificationsCount,
    } = gn;

    return {
      id: '' + mostRecentNotificationId,
      createdAt: latestPageNotificationAt,
      account: sampleAccounts?.[0],
      ...gn,
    };
  });

  // Merge favourited and reblogged of same status into a single notification
  // - new type: "favourite+reblog"
  // - sum numbers for `notificationsCount` and `sampleAccounts`
  const notificationsMap: Record<string, GroupedNotification> = {};
  const newGroupNotifications1: GroupedNotification[] = [];
  for (let i = 0; i < newGroupNotifications.length; i++) {
    const gn = newGroupNotifications[i];
    const {
      type,
      status,
      createdAt,
      notificationsCount,
      sampleAccounts,
      groupKey,
    } = gn;
    const date = createdAt ? new Date(createdAt as string).toLocaleDateString() : '';
    let virtualType = type;
    const sampleCountDiffNotificationsCount =
      (notificationsCount as number) > 0 &&
      sampleAccounts?.length > 0 &&
      (notificationsCount as number) > sampleAccounts?.length;
    if (
      !sampleCountDiffNotificationsCount &&
      (type === 'favourite' || type === 'reblog')
    ) {
      virtualType = 'favourite+reblog';
    }
    const key = `${(status as Status)?.id}-${virtualType}-${date}`;
    const mappedNotification = notificationsMap[key];
    if (!groupable(type)) {
      // Merge mention and quote if same status
      // NOTES:
      // - status.id is definitely the same
      // - account is definitely the same too and will only be one
      if ((type === 'mention' || type === 'quote') && (status as Status)?.id) {
        const otherGN = newGroupNotifications1.find(
          (o) =>
            ((type === 'quote' && o.type === 'mention') ||
              (type === 'mention' && o.type === 'quote')) &&
            (o.status as Status)?.id === (status as Status).id,
        );
        if (otherGN) {
          otherGN.type = 'mention+quote';
          continue; // Skip below logic
        }
      }

      newGroupNotifications1.push(gn);
    } else if (mappedNotification) {
      // Merge sampleAccounts + merge _types
      (sampleAccounts as GroupedNotificationAccount[]).forEach((a) => {
        const mappedNotificationAccounts = (mappedNotification.sampleAccounts as GroupedNotificationAccount[]) || [];
        const mappedAccount = mappedNotificationAccounts.find(
          (ma) => ma.id === a.id,
        );
        if (!mappedAccount) {
          mappedNotificationAccounts.push({
            ...a,
            _types: [type],
          });
        } else {
          mappedAccount._types = mappedAccount._types || [];
          mappedAccount._types.push(type);
          mappedAccount._types.sort().reverse();
        }
      });
      mappedNotification.notificationsCount = Math.min(
        mappedNotification.notificationsCount as number,
        notificationsCount as number,
      );
      (mappedNotification._notificationsCount as number[]).push(notificationsCount as number);
      (mappedNotification._sampleAccountsCount as number[]).push(sampleAccounts?.length as number);
      mappedNotification._accounts = mappedNotification.sampleAccounts;
      if (groupKey) (mappedNotification._groupKeys as string[]).push(groupKey as string);
    } else {
      const accounts = (sampleAccounts as GroupedNotificationAccount[]).map((a) => ({
        ...a,
        _types: [type],
      }));
      notificationsMap[key] = {
        ...gn,
        sampleAccounts: accounts,
        type: virtualType,
        _accounts: accounts,
        _groupKeys: groupKey ? [groupKey as string] : [],
        _notificationsCount: [notificationsCount as number],
        _sampleAccountsCount: [sampleAccounts?.length as number],
      };
      newGroupNotifications1.push(notificationsMap[key]);
    }
  }

  // 2nd pass.
  // - Group 1 account favourte/reblog multiple posts
  // - _statuses: [status, status, ...]
  const notificationsMap2: Record<string, GroupedNotification> = {};
  const newGroupNotifications2: GroupedNotification[] = [];
  for (let i = 0; i < newGroupNotifications1.length; i++) {
    const gn = newGroupNotifications1[i];
    const { type, account, _accounts, sampleAccounts, createdAt, groupKey } =
      gn;
    const date = createdAt ? new Date(createdAt as string).toLocaleDateString() : '';
    const hasOneAccount =
      sampleAccounts?.length === 1 || _accounts?.length === 1;
    if (
      (type === 'favourite' ||
        type === 'reblog' ||
        type === 'favourite+reblog') &&
      hasOneAccount
    ) {
      const key = `${(account as Account)?.id}-${type}-${date}`;
      const mappedNotification = notificationsMap2[key];
      if (mappedNotification) {
        (mappedNotification._statuses as (Status | null)[]).push(gn.status as Status);
        (mappedNotification._ids as string) += `-${gn.id}`;
        (mappedNotification._groupKeys as string[]).push(groupKey as string);
      } else {
        const n: GroupedNotification = (notificationsMap2[key] = {
          ...gn,
          type,
          _ids: gn.id as string,
          _statuses: [gn.status as Status],
          _groupKeys: groupKey ? [groupKey as string] : [],
        });
        newGroupNotifications2.push(n);
      }
    } else {
      newGroupNotifications2.push(gn);
    }
  }

  console.log('newGroupNotifications2', newGroupNotifications2);

  return newGroupNotifications2;
}

export default function groupNotifications(
  notifications: Notification[],
): GroupedNotification[] {
  // Filter out invalid notifications
  notifications = fixNotifications(notifications);

  // Create new flat list of notifications
  // Combine sibling notifications based on type and status id
  // Concat all notification.account into an array of _accounts
  const notificationsMap: Record<string, GroupedNotification> = {};
  const cleanNotifications: GroupedNotification[] = [];
  for (let i = 0, j = 0; i < notifications.length; i++) {
    const notification = notifications[i] as GroupedNotification;
    const { id, status, account, type, createdAt } = notification;
    const date = createdAt ? new Date(createdAt as string).toLocaleDateString() : '';
    let virtualType = type;
    if (type === 'favourite' || type === 'reblog') {
      virtualType = 'favourite+reblog';
    }
    const key = `${(status as Status)?.id}-${virtualType}-${date}`;
    const mappedNotification = notificationsMap[key];
    if (!groupable(type)) {
      cleanNotifications[j++] = notification;
    } else if (mappedNotification?.account) {
      const mappedAccount = (mappedNotification._accounts as GroupedNotificationAccount[]).find(
        (a) => a.id === (account as Account).id,
      );
      if (mappedAccount) {
        mappedAccount._types = mappedAccount._types || [];
        mappedAccount._types.push(type);
        mappedAccount._types.sort().reverse();
        (mappedNotification._ids as string) += `-${id}`;
      } else {
        (account as GroupedNotificationAccount)._types = [type];
        (mappedNotification._accounts as GroupedNotificationAccount[]).push(account as GroupedNotificationAccount);
        (mappedNotification._ids as string) += `-${id}`;
      }
    } else {
      if (account) (account as GroupedNotificationAccount)._types = [type];
      const n: GroupedNotification = (notificationsMap[key] = {
        ...notification,
        type: virtualType,
        _ids: id as string,
        _accounts: account ? [account as GroupedNotificationAccount] : [],
      });
      cleanNotifications[j++] = n;
    }
  }

  // 2nd pass to group "favourite+reblog"-type notifications by account if _accounts.length <= 1
  // This means one acount has favourited and reblogged the multiple statuses
  // The grouped notification
  // - type: "favourite+reblog+account"
  // - _statuses: [status, status, ...]
  const notificationsMap2: Record<string, GroupedNotification> = {};
  const cleanNotifications2: GroupedNotification[] = [];
  for (let i = 0, j = 0; i < cleanNotifications.length; i++) {
    const notification = cleanNotifications[i];
    const { id, account, _accounts, type, createdAt } = notification;
    const date = createdAt ? new Date(createdAt as string).toLocaleDateString() : '';
    if (type === 'favourite+reblog' && account && (_accounts as GroupedNotificationAccount[]).length === 1) {
      const key = `${(account as Account)?.id}-${type}-${date}`;
      const mappedNotification = notificationsMap2[key];
      if (mappedNotification) {
        (mappedNotification._statuses as (Status | null)[]).push(notification.status as Status);
        (mappedNotification._ids as string) += `-${id}`;
      } else {
        const n: GroupedNotification = (notificationsMap2[key] = {
          ...notification,
          type,
          _ids: id as string,
          _statuses: [notification.status as Status],
        });
        cleanNotifications2[j++] = n;
      }
    } else {
      cleanNotifications2[j++] = notification;
    }
  }

  console.log({ notifications, cleanNotifications, cleanNotifications2 });

  // return cleanNotifications;
  return cleanNotifications2;
}
