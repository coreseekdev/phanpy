import { forwardRef } from 'preact/compat';
import { useEffect, useState } from 'preact/hooks';

import shortenNumber from '../utils/shorten-number';

import Icon from './icon';

interface StatusButtonProps {
  checked?: boolean;
  count?: number;
  extraCount?: number;
  class?: string;
  title?: string | [string, string];
  alt?: string | [string, string];
  size?: string;
  icon: string;
  iconSize?: string;
  onClick?: (e: any) => void;
}

const StatusButton = forwardRef<any, StatusButtonProps>((props, ref) => {
  let {
    checked,
    count,
    extraCount,
    class: className,
    title,
    alt,
    size,
    icon,
    iconSize = 'l',
    onClick,
    ...otherProps
  } = props;
  if (typeof title === 'string') {
    title = [title, title];
  }
  if (typeof alt === 'string') {
    alt = [alt, alt];
  }

  const [buttonTitle, setButtonTitle] = useState((title as any)?.[0] || '');
  const [iconAlt, setIconAlt] = useState((alt as any)?.[0] || '');

  useEffect(() => {
    if (checked) {
      setButtonTitle((title as any)?.[1] || '');
      setIconAlt((alt as any)?.[1] || '');
    } else {
      setButtonTitle((title as any)?.[0] || '');
      setIconAlt((alt as any)?.[0] || '');
    }
  }, [checked, title, alt]);

  return (
    <button
      ref={ref}
      type="button"
      title={buttonTitle}
      class={`plain ${size ? 'small' : ''} ${className} ${
        checked ? 'checked' : ''
      }`}
      onClick={(e) => {
        if (!onClick) return;
        e.preventDefault();
        e.stopPropagation();
        onClick(e);
      }}
      {...otherProps}
    >
      <Icon icon={icon} size={iconSize} alt={iconAlt} />
      {(!!count || !!extraCount) && (
        <>
          {' '}
          {!!count && <small title={String(count)}>{shortenNumber(count)}</small>}
          {!!count && !!extraCount && <small>+</small>}
          {!!extraCount && (
            <small title={String(extraCount)}>{shortenNumber(extraCount)}</small>
          )}
        </>
      )}
    </button>
  );
});

export default StatusButton;
