import Icon from '../icon';
import NOTIFICATION_ICONS from './notification-icons';

interface NotificationIconProps {
  type: string;
}

export function NotificationIcon({ type }: NotificationIconProps) {
  if (type === 'favourite+reblog') {
    return (
      <>
        <Icon icon="rocket" size="xl" alt={type} className="reblog-icon" />
        <Icon icon="heart" size="xl" alt={type} className="favourite-icon" />
      </>
    );
  }

  if (type === 'mention+quote') {
    return (
      <>
        <Icon icon="comment" size="xl" alt={type} className="mention-icon" />
        <Icon icon="quote" size="xl" alt={type} className="quote-icon" />
      </>
    );
  }

  return (
    <Icon
      icon={NOTIFICATION_ICONS[type] || 'notification'}
      size="xl"
      alt={type}
    />
  );
}
