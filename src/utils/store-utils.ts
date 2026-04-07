import mem from './mem';
import store from './store';

import type { StoredAccount } from '../types/mastodon';
import type { Memoized } from 'micro-memoize';

export function getAccounts(): StoredAccount[] {
  return store.local.getJSON<StoredAccount[]>('accounts') || [];
}

export function saveAccounts(accounts: StoredAccount[]): void {
  store.local.setJSON('accounts', accounts);
}

const MINS_5 = 5 * 60 * 1000;
export function getAccount(id?: string | null): StoredAccount | null {
  const accounts = getAccounts();
  const account = id ? accounts.find((a) => a.info.id === id) : accounts[0];
  if (!account) return null;
  const now = Date.now();
  // Only update if more than 5 mins
  if (now - account.lastAccessedAt! > MINS_5) {
    account.lastAccessedAt = now;
    saveAccounts(accounts);
  }
  return account;
}

export function getAccountByAccessToken(accessToken: string): StoredAccount | undefined {
  const accounts = getAccounts();
  return accounts.find((a) => a.accessToken === accessToken);
}

export function getAccountByInstance(instance: string): StoredAccount | undefined {
  const accounts = getAccounts();
  return accounts.find((a) => a.instanceURL === instance);
}

export function hasAccountInInstance(instance: string): boolean {
  const accounts = getAccounts();
  return accounts.some((a) => a.instanceURL === instance);
}

const standaloneMQ: MediaQueryList | null =
  typeof window !== 'undefined'
    ? window.matchMedia('(display-mode: standalone)')
    : null;

export function getCurrentAccountID(): string | null {
  try {
    const id = store.session.get('currentAccount');
    if (id) return id;
  } catch (e) {}
  if (standaloneMQ?.matches) {
    try {
      const id = store.local.get('currentAccount');
      if (id) return id;
    } catch (e) {}
  }
  return null;
}

// Memoized version of getCurrentAccountID for performance
export const getCurrentAccID = mem(getCurrentAccountID, {
  expires: 60 * 1000, // 1 minute
}) as Memoized<typeof getCurrentAccountID, { expires: number }>;

export function setCurrentAccountID(id: string | null): void {
  getCurrentAccID.cache.clear();
  try {
    store.session.set('currentAccount', id ?? '');
  } catch (e) {}
  if (standaloneMQ?.matches) {
    try {
      store.local.set('currentAccount', id ?? '');
    } catch (e) {}
  }
}

export function getCurrentAccount(): StoredAccount | null {
  if (!window.__IGNORE_GET_ACCOUNT_ERROR__) {
    // Track down getCurrentAccount() calls before account-based states are initialized
    console.error('getCurrentAccount() called before states are initialized');
    if (import.meta.env.DEV) console.trace();
  }
  const currentAccount = getCurrentAccountID();
  let account = getAccount(currentAccount);
  if (!account) {
    // Fallback to the first account if currentAccount is not found
    account = getAccount();
  }
  return account;
}

// Memoized version of getCurrentAccount for performance
export const getCurrentAcc = mem(getCurrentAccount, {
  expires: 60 * 1000, // 1 minute
}) as Memoized<typeof getCurrentAccount, { expires: number }>;

export function getCurrentAccountNS(): string {
  const account = getCurrentAccount()!;
  const {
    instanceURL,
    info: { id },
  } = account;
  return `${id}@${instanceURL}`;
}

export function saveAccount(account: StoredAccount): void {
  const accounts = getAccounts();
  const acc = accounts.find((a) => a.info.id === account.info.id);
  if (acc) {
    acc.info = account.info;
    acc.instanceURL = account.instanceURL;
    acc.accessToken = account.accessToken;
    acc.vapidKey = account.vapidKey;
    acc.updatedAt = Date.now();
  } else {
    accounts.push(account);
  }
  saveAccounts(accounts);
}

export function updateAccount(accountInfo: StoredAccount['info']): void {
  // Only update if displayName or avatar or avatar_static is different
  const accounts = getAccounts();
  const acc = accounts.find((a) => a.info.id === accountInfo.id);
  if (acc) {
    if (
      acc.info.displayName !== accountInfo.displayName ||
      acc.info.avatar !== accountInfo.avatar ||
      acc.info.avatar_static !== accountInfo.avatar_static
    ) {
      acc.info = {
        ...acc.info,
        ...accountInfo,
      };
      saveAccounts(accounts);
    }
  }
}

let currentInstance: Record<string, unknown> | null = null;
export function getCurrentInstance(): Record<string, unknown> {
  if (currentInstance) return currentInstance;
  try {
    const account = getCurrentAccount()!;
    const instances = store.local.getJSON<Record<string, Record<string, unknown>>>('instances');
    const instance = account.instanceURL.toLowerCase();
    return (currentInstance = instances![instance]);
  } catch (e) {
    console.error(e);
    // alert(`Failed to load instance configuration. Please try again.\n\n${e}`);
    // Temporary fix for corrupted data
    // store.local.del('instances');
    // location.reload();
    return {};
  }
}

let currentNodeInfo: Record<string, unknown> | null = null;
export function getCurrentNodeInfo(): Record<string, unknown> {
  if (currentNodeInfo) return currentNodeInfo;
  try {
    const account = getCurrentAccount()!;
    const nodeInfos = store.local.getJSON<Record<string, Record<string, unknown>>>('nodeInfos') || {};
    const instanceURL = account.instanceURL.toLowerCase();
    return (currentNodeInfo = nodeInfos[instanceURL] || {});
  } catch (e) {
    console.error(e);
    return {};
  }
}

// Massage these instance configurations to match the Mastodon API
// - Pleroma
function getInstanceConfiguration(instance: Record<string, unknown>): Record<string, unknown> {
  const { configuration, maxMediaAttachments, maxTootChars, pollLimits } =
    instance as {
      configuration?: Record<string, unknown>;
      maxMediaAttachments?: number;
      maxTootChars?: number;
      pollLimits?: {
        maxOptionChars: number;
        maxExpiration: number;
        maxOptions: number;
        minExpiration: number;
      };
    };

  const statuses: Record<string, unknown> = (configuration?.statuses as Record<string, unknown>) || {};
  if (maxMediaAttachments) {
    statuses.maxMediaAttachments ??= maxMediaAttachments;
  }

  if (maxTootChars) {
    statuses.maxCharacters ??= maxTootChars;
  }

  const polls: Record<string, unknown> = (configuration?.polls as Record<string, unknown>) || {};
  if (pollLimits) {
    polls.maxCharactersPerOption ??= pollLimits.maxOptionChars;
    polls.maxExpiration ??= pollLimits.maxExpiration;
    polls.maxOptions ??= pollLimits.maxOptions;
    polls.minExpiration ??= pollLimits.minExpiration;
  }

  return {
    ...configuration,
    statuses,
    polls,
  };
}

export function getCurrentInstanceConfiguration(): Record<string, unknown> {
  const instance = getCurrentInstance();
  return getInstanceConfiguration(instance);
}

export function getAPIVersions(): Record<string, unknown> {
  const instance = getCurrentInstance();
  return (instance as { apiVersions?: Record<string, unknown> })?.apiVersions || {};
}

export function getVapidKey(instance?: Record<string, unknown>): string | undefined {
  // Vapid key has moved from account to instance config
  const config = instance
    ? getInstanceConfiguration(instance)
    : getCurrentInstanceConfiguration();
  const vapidKey = (config?.vapid as Record<string, string>)?.publicKey || (config?.vapid as Record<string, string>)?.public_key;
  return vapidKey || getCurrentAccount()?.vapidKey;
}

export function isMediaFirstInstance(): boolean {
  const instance = getCurrentInstance();
  return /pixelfed/i.test((instance as { version?: string })?.version || '');
}

const CREDENTIAL_APPLICATIONS_KEY = 'credentialApplications';

export function storeCredentialApplication(instanceURL: string, credentialApplication: unknown): void {
  const stored = store.local.getJSON<Record<string, unknown>>(CREDENTIAL_APPLICATIONS_KEY) || {};
  stored[instanceURL] = credentialApplication;
  store.local.setJSON(CREDENTIAL_APPLICATIONS_KEY, stored);
}

export function getCredentialApplication(instanceURL: string): unknown {
  const stored = store.local.getJSON<Record<string, unknown>>(CREDENTIAL_APPLICATIONS_KEY) || {};
  return stored[instanceURL] || null;
}
