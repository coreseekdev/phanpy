import { useEffect, useState } from 'preact/hooks';

import { api } from '../utils/api';
import { getCurrentAccountID } from '../utils/store-utils';

interface UseAccountLookupOptions {
  info: any;
  instance: string;
  authenticated: boolean;
}

export function useAccountLookup({
  info,
  instance,
  authenticated,
}: UseAccountLookupOptions) {
  const [currentInfo, setCurrentInfo] = useState<any>(null);
  const [isSelf, setIsSelf] = useState(false);
  const [accountID, setAccountID] = useState<string | null>(null);

  const {
    masto: currentMasto,
    instance: currentInstance,
    authenticated: currentAuthenticated,
  } = api();

  useEffect(() => {
    if (info) {
      const currentAccount = getCurrentAccountID();
      let currentID: string | undefined;
      const sameInstance = instance === currentInstance;

      (async () => {
        if (sameInstance && authenticated) {
          currentID = info.id;
        } else if (!sameInstance && currentAuthenticated) {
          // Grab this account from my logged-in instance
          const acctHasInstance = info.acct.includes('@');
          try {
            const results = await currentMasto.v2.search.list({
              q: acctHasInstance ? info.acct : `${info.username}@${instance}`,
              type: 'accounts',
              limit: 1,
              resolve: true,
            });
            console.log('🥏 Fetched account from logged-in instance', results);
            if (results.accounts.length) {
              currentID = results.accounts[0].id;
              setCurrentInfo(results.accounts[0]);
            }
          } catch (e) {
            console.error(e);
          }
        }

        if (!currentID) return;

        if (currentAccount === currentID) {
          // It's myself!
          setIsSelf(true);
          setAccountID(currentID);
          return;
        }

        setAccountID(currentID);
      })();
    }
  }, [info, authenticated]);

  return {
    currentInfo,
    isSelf,
    accountID,
  };
}
