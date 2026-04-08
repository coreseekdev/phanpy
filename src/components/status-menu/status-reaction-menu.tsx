import { Trans } from '@lingui/react/macro';
import { MenuItem } from '@szhsin/react-menu';

import states from '../../utils/states';

import Icon from '../icon';

interface StatusReactionMenuProps {
  fetchBoostedLikedByAccounts: (firstLoad: boolean) => Promise<any>;
  instance: string;
  postID: string;
  setShowQuotes: (show: boolean) => void;
  setShowQuoteChain: (show: boolean) => void;
  hasQuote: boolean;
  hasQuoteChain: boolean;
}

export function StatusReactionMenuItem({
  fetchBoostedLikedByAccounts,
  instance,
  postID,
  setShowQuotes,
  setShowQuoteChain,
  hasQuote,
  hasQuoteChain,
}: StatusReactionMenuProps) {
  return (
    <>
      <MenuItem
        onClick={() => {
          states.showGenericAccounts = {
            heading: 'Boosted/Liked by…',
            fetchAccounts: fetchBoostedLikedByAccounts,
            instance,
            showReactions: true,
            postID,
          };
        }}
      >
        <Icon icon="react" />
        <span>
          <Trans>Boosted/Liked by…</Trans>
        </span>
      </MenuItem>
      {hasQuote && (
        <MenuItem
          onClick={() => {
            setShowQuotes(true);
          }}
        >
          <Icon icon="quote" />
          <span>
            <Trans>View Quotes</Trans>
          </span>
        </MenuItem>
      )}
      {hasQuoteChain && (
        <MenuItem
          onClick={() => {
            setShowQuoteChain(true);
          }}
        >
          <Icon icon="quote" />
          <span>
            <Trans>Unwrap quote chain</Trans>
          </span>
        </MenuItem>
      )}
    </>
  );
}
