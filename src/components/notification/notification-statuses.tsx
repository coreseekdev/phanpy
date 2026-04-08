import { Fragment } from 'preact';

import Link from '../link';
import Status from '../status';
import { TruncatedLink } from './notification-truncated-link';

interface NotificationStatusesProps {
  _statuses: any[];
  type: string;
  instance?: string;
}

export function NotificationStatuses({
  _statuses,
  type,
  instance,
}: NotificationStatusesProps) {
  return (
    <ul className="notification-group-statuses">
      {_statuses.map((status: any) => (
        <li key={status.id}>
          <TruncatedLink
            className={`status-link status-type-${type}`}
            to={
              instance ? `/${instance}/s/${status.id}` : `/s/${status.id}`
            }
          >
            <Status
              status={status}
              size="s"
              previewMode
              allowContextMenu
              allowFilters
            />
          </TruncatedLink>
        </li>
      ))}
    </ul>
  );
}

interface NotificationStatusProps {
  status: any;
  actualStatus: any;
  actualStatusID: string;
  type: string;
  instance?: string;
  isStatic?: boolean;
  disableContextMenu?: boolean;
}

export function NotificationStatus({
  status,
  actualStatus,
  actualStatusID,
  type,
  instance,
  isStatic,
  disableContextMenu,
}: NotificationStatusProps) {
  return (
    <TruncatedLink
      className={`status-link status-type-${type}`}
      to={
        instance
          ? `/${instance}/s/${actualStatusID}`
          : `/s/${actualStatusID}`
      }
      onContextMenu={
        !disableContextMenu
          ? (e: MouseEvent) => {
              const post = (e.target as HTMLElement).querySelector('.status');
              if (post) {
                if (e.metaKey) return;
                e.preventDefault();
                post.dispatchEvent(
                  new MouseEvent('contextmenu', {
                    clientX: e.clientX,
                    clientY: e.clientY,
                  }),
                );
              }
            }
          : undefined
      }
    >
      {isStatic ? (
        <Status
          status={actualStatus}
          size="s"
          readOnly
          allowContextMenu
          allowFilters
        />
      ) : (
        <Status
          statusID={actualStatusID}
          size="s"
          readOnly
          allowContextMenu
          allowFilters
        />
      )}
    </TruncatedLink>
  );
}
