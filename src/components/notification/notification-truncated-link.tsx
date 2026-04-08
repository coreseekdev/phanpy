import { useLingui } from '@lingui/react/macro';
import { forwardRef } from 'preact/compat';

import Link from '../link';
import useTruncated from '../../utils/useTruncated';

export const TruncatedLink = forwardRef<
  HTMLAnchorElement,
  Record<string, unknown>
>((props, ref) => {
  const { t } = useLingui();
  const truncatedRef = useTruncated();

  return (
    <Link
      {...props}
      data-read-more={t`Read more →`}
      ref={(node) => {
        // @ts-ignore - forwardRef typing
        if (typeof ref === 'function') ref(node);
        // @ts-ignore - useTruncated typing
        if (typeof truncatedRef === 'function') truncatedRef(node);
      }}
    />
  );
});
