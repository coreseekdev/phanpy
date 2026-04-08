import { Fragment } from 'preact';
import type { ComponentChildren } from 'preact';

import { api } from '../../utils/api';
import states, { statusKey } from '../../utils/states';

import Avatar from '../avatar';
import Icon from '../icon';
import Link from '../link';
import NOTIFICATION_ICONS from './notification-icons';

const AVATARS_LIMIT = 30;

interface NotificationAvatarsProps {
  _accounts: any[];
  _groupKeys?: string[];
  type: string;
  instance?: string;
  statusID?: string;
  notificationsCount: number;
  sampleAccounts?: any[];
}

export function NotificationAvatars({
  _accounts,
  _groupKeys,
  type,
  instance,
  statusID,
  notificationsCount,
  sampleAccounts,
}: NotificationAvatarsProps) {
  const { masto } = api();

  const genericAccountsHeading: string =
    {
      'favourite+reblog': 'Boosted/Liked by…',
      favourite: 'Liked by…',
      reblog: 'Boosted by…',
      follow: 'Followed by…',
    }[type] || 'Accounts';

  const diffCount = notificationsCount > 0 && notificationsCount > sampleAccounts?.length;
  const expandAccounts = diffCount ? 'remote' : 'local';
  const showRemoteAccounts =
    (type === 'favourite+reblog' ||
      type === 'favourite' ||
      type === 'reblog' ||
      type === 'admin.sign_up') &&
    expandAccounts === 'remote';

  const handleOpenGenericAccounts = () => {
    if (showRemoteAccounts) {
      states.showGenericAccounts = {
        heading: genericAccountsHeading,
        accounts: _accounts,
        fetchAccounts: async () => {
          const keyAccounts = await Promise.allSettled(
            _groupKeys.map(async (gKey: string) => {
              const iterator = masto.v2.notifications
                .$select(gKey)
                .accounts.list()
                .values();
              return [gKey, (await iterator.next()).value];
            }),
          );
          const accs: any[] = [];
          for (const keyAccount of keyAccounts) {
            const [key, keyAccountsList] = (keyAccount as any).value;
            const theType = /^favourite/.test(key as string)
              ? 'favourite'
              : /^reblog/.test(key as string)
                ? 'reblog'
                : null;
            for (const acc of keyAccountsList) {
              const theAccount = accs.find((a) => a.id === acc.id);
              if (theAccount && theType) {
                theAccount._types.push(theType);
              } else {
                if (theType) acc._types = [theType];
                accs.push(acc);
              }
            }
          }
          return {
            done: true,
            value: accs,
          };
        },
        showReactions: type === 'favourite+reblog',
        postID: statusKey(statusID, instance),
      };
    } else {
      states.showGenericAccounts = {
        heading: genericAccountsHeading,
        accounts: _accounts,
        showReactions: type === 'favourite+reblog',
        excludeRelationshipAttrs: type === 'follow' ? ['followedBy'] : [],
        postID: statusKey(statusID, instance),
      };
    }
  };

  return (
    <p className="avatars-stack">
      {_accounts.slice(0, AVATARS_LIMIT).map((account: any) => (
        <Fragment key={account.id}>
          <a
            key={account.id}
            href={account.url}
            rel="noopener"
            className="account-avatar-stack"
            onClick={(e: MouseEvent): void => {
              e.preventDefault();
              states.showAccount = account;
            }}
          >
            <Avatar
              url={account.avatarStatic}
              size={
                _accounts.length <= 10
                  ? 'xxl'
                  : _accounts.length < 20
                    ? 'xl'
                    : 'l'
              }
              key={account.id}
              alt={`${account.displayName} @${account.acct}`}
              squircle={account?.bot}
            />
            {type === 'favourite+reblog' && (
              <div className="account-sub-icons">
                {account._types.map((theType: string) => (
                  <Icon
                    icon={NOTIFICATION_ICONS[theType]}
                    size="s"
                    className={`${theType}-icon`}
                  />
                ))}
              </div>
            )}
          </a>{' '}
        </Fragment>
      ))}
      {showRemoteAccounts ? (
        <button
          type="button"
          className="small plain"
          data-group-keys={_groupKeys?.join(' ')}
          onClick={handleOpenGenericAccounts}
        >
          +
          {(type === 'favourite' ||
            type === 'reblog' ||
            type === 'admin.sign_up') &&
            notificationsCount - _accounts.length}
          <Icon icon="chevron-down" />
        </button>
      ) : (
        <button
          type="button"
          className="small plain"
          onClick={handleOpenGenericAccounts}
        >
          {_accounts.length > AVATARS_LIMIT &&
            `+${_accounts.length - AVATARS_LIMIT}`}
          <Icon icon="chevron-down" />
        </button>
      )}
    </p>
  );
}

interface SampleNotificationAvatarsProps {
  sampleAccounts: any[];
  instance?: string;
  statusID?: string;
  notificationsCount: number;
}

export function SampleNotificationAvatars({
  sampleAccounts,
  instance,
  statusID,
  notificationsCount,
}: SampleNotificationAvatarsProps) {
  return (
    <p className="avatars-stack">
      {sampleAccounts.map((account: any) => (
        <Fragment key={account.id}>
          <a
            key={account.id}
            href={account.url}
            rel="noopener"
            className="account-avatar-stack"
            onClick={(e: MouseEvent): void => {
              e.preventDefault();
              states.showAccount = account;
            }}
          >
            <Avatar
              url={account.avatarStatic}
              size="xxl"
              key={account.id}
              alt={`${account.displayName} @${account.acct}`}
              squircle={account?.bot}
            />
          </a>{' '}
        </Fragment>
      ))}
      {notificationsCount > sampleAccounts.length && statusID && (
        <Link
          to={
            instance ? `/${instance}/s/${statusID}` : `/s/${statusID}`
          }
          className="button small plain centered"
        >
          +{notificationsCount - sampleAccounts.length}
          <Icon icon="chevron-right" />
        </Link>
      )}
    </p>
  );
}
