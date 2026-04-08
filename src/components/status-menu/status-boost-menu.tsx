import { Trans, useLingui } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import haptics from '../../utils/haptics';
import showCompose from '../../utils/show-compose';
import showToast from '../../utils/show-toast';
import shortenNumber from '../../utils/shorten-number';
import { supportsNativeQuote } from '../../utils/quote-utils';

import Icon from '../icon';
import MenuConfirm from '../menu-confirm';

const { DEV } = import.meta.env;

interface StatusBoostMenuProps {
  status: any;
  canBoost: boolean;
  canQuote: boolean;
  quoteDisabled: boolean;
  quoteText: string;
  quoteMetaText: string;
  reblogged: boolean;
  reblogsCount: number;
  quotesCount: number;
  username: string;
  acct: string;
  menuFooter: any;
  confirmBoostStatus: () => Promise<boolean>;
}

export function StatusBoostMenuItem({
  status,
  canBoost,
  canQuote,
  quoteDisabled,
  quoteText,
  quoteMetaText,
  reblogged,
  reblogsCount,
  quotesCount,
  username,
  acct,
  menuFooter,
  confirmBoostStatus,
}: StatusBoostMenuProps) {
  const { t } = useLingui();
  const quoteMenuItems = (
    <>
      {supportsNativeQuote() && (
        <MenuItem
          disabled={quoteDisabled}
          onClick={() => {
            showCompose({
              quoteStatus: status,
            });
          }}
        >
          <Icon icon="quote" />
          {quoteMetaText ? (
            <small>
              {quoteText}
              <br />
              {quoteMetaText}
            </small>
          ) : (
            <span>{quoteText}</span>
          )}
        </MenuItem>
      )}
      {(DEV || !supportsNativeQuote()) && (
        <MenuItem
          onClick={() => {
            showCompose({
              draftStatus: {
                status: `\n${status.url}`,
              },
            });
          }}
        >
          <Icon icon="quote" />
          <span>
            <Trans>Quote with link</Trans>
          </span>
          {supportsNativeQuote() && DEV && (
            <small class="tag collapsed">DEV</small>
          )}
        </MenuItem>
      )}
    </>
  );

  return (
    <MenuConfirm
      subMenu
      confirmLabel={
        <>
          <Icon icon="rocket" />
          <span>{reblogged ? 'Unboost' : 'Boost'}</span>
        </>
      }
      className={`menu-reblog ${reblogged ? 'checked' : ''}`}
      menuExtras={quoteMenuItems}
      menuFooter={menuFooter}
      disabled={!canBoost}
      onClick={async () => {
        haptics.trigger('light');
        try {
          const done = await confirmBoostStatus();
          if (done) {
            showToast(
              reblogged
                ? t`Unboosted @${username || acct}'s post`
                : t`Boosted @${username || acct}'s post`,
            );
          }
        } catch (e) {}
      }}
    >
      {canQuote ? (
        <span class="icon">
          <Icon icon="rocket" />
          <Icon icon="quote" />
        </span>
      ) : (
        <Icon icon="rocket" />
      )}
      <span>
        {reblogsCount > 0 || quotesCount > 0
          ? `${reblogsCount > 0 ? shortenNumber(reblogsCount) : ''}${
              reblogsCount > 0 && quotesCount > 0 ? '+' : ''
            }${quotesCount > 0 ? shortenNumber(quotesCount) : ''}`
          : reblogged
            ? 'Unboost'
            : canQuote
              ? 'Boost/Quote…'
              : 'Boost…'}
      </span>
    </MenuConfirm>
  );
}
