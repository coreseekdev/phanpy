import { deepEqual } from 'fast-equals';
import { proxy, subscribe } from 'valtio';
import type { Op } from 'valtio/vanilla';
import { subscribeKey } from 'valtio/utils';

import type { Status } from 'masto';

import { api } from './api';
import isMastodonLinkMaybe from './isMastodonLinkMaybe';
import pmem from './pmem';
import rateLimit from './ratelimit';
import store from './store';
import unfurlMastodonLink from './unfurl-link';

import type {
  AppState,
  StatusQuote,
  PrevLocation,
} from '../types/mastodon';

// ---------------------------------------------------------------------------
// Extended Status type for internal app properties
// ---------------------------------------------------------------------------

/**
 * Status with internal app-specific properties not present in the masto type.
 * These are attached at runtime (e.g. _pinned from bookmark/pinned lookups).
 */
interface AppStatus extends Status {
  _pinned?: boolean;
  _filtered?: boolean;
}

// ---------------------------------------------------------------------------
// Restore prevLocation from sessionStorage for page reload persistence
// ---------------------------------------------------------------------------

function restorePrevLocation(): PrevLocation | null {
  const saved = store.session.getJSON<PrevLocation>('prevLocation');
  if (saved && saved.pathname) {
    return saved;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Valtio proxy — global application state
// ---------------------------------------------------------------------------

const states = proxy<AppState>({
  appVersion: {},
  // history: [],
  prevLocation: restorePrevLocation(),
  currentLocation: null,
  statuses: {},
  statusThreadNumber: {},
  home: [],
  // specialHome: [],
  homeNew: [],
  homeLast: null, // Last item in 'home' list
  homeLastFetchTime: null,
  notifications: [],
  notificationsLast: null, // Last read notification
  notificationsNew: [],
  notificationsShowNew: false,
  notificationsLastFetchTime: null,
  reloadStatusPage: 0,
  reloadGenericAccounts: {
    id: null,
    counter: 0,
  },
  reloadScheduledPosts: 0,
  spoilers: {},
  spoilersMedia: {},
  revealedQuotes: {},
  scrollPositions: {},
  unfurledLinks: {},
  statusQuotes: {},
  statusFollowedTags: {},
  statusReply: {},
  accounts: {},
  routeNotification: null,
  composerState: {},
  // Modals
  showCompose: false,
  showSettings: false,
  showAccount: false,
  showAccounts: false,
  showDrafts: false,
  showMediaModal: false,
  showShortcutsSettings: false,
  showKeyboardShortcutsHelp: false,
  showGenericAccounts: false,
  showMediaAlt: false,
  showEmbedModal: false,
  showReportModal: false,
  showQrCodeModal: false,
  showQrScannerModal: false,
  showOpenLink: false,
  showImportExportAccounts: false,
  showSearchCommand: false,
  // Shortcuts
  shortcuts: [],
  // Settings
  settings: {
    autoRefresh: false,
    shortcutsViewMode: null,
    shortcutsColumnsMode: false,
    boostsCarousel: true,
    contentTranslation: true,
    contentTranslationTargetLanguage: null,
    contentTranslationHideLanguages: [],
    contentTranslationAutoInline: false,
    shortcutSettingsCloudImportExport: false,
    mediaAltGenerator: false,
    composerGIFPicker: false,
    cloakMode: false,
  },
});

export default states;

// ---------------------------------------------------------------------------
// initStates — load account-scoped persisted values into the proxy
// ---------------------------------------------------------------------------

export function initStates(): void {
  // init all account based states
  // all keys that uses store.account.get() should be initialized here
  states.notificationsLast = store.account.get('notificationsLast') || null;
  states.shortcuts = store.account.get('shortcuts') ?? [];
  states.settings.autoRefresh =
    store.account.get('settings-autoRefresh') ?? false;
  states.settings.shortcutsViewMode =
    store.account.get('settings-shortcutsViewMode') ?? null;
  if (store.account.get('settings-shortcutsColumnsMode')) {
    states.settings.shortcutsColumnsMode = true;
  }
  states.settings.boostsCarousel =
    store.account.get('settings-boostsCarousel') ?? true;
  states.settings.contentTranslation =
    store.account.get('settings-contentTranslation') ?? true;
  states.settings.contentTranslationTargetLanguage =
    store.account.get('settings-contentTranslationTargetLanguage') || null;
  states.settings.contentTranslationHideLanguages =
    store.account.get('settings-contentTranslationHideLanguages') || [];
  states.settings.contentTranslationAutoInline =
    store.account.get('settings-contentTranslationAutoInline') ?? false;
  states.settings.shortcutSettingsCloudImportExport =
    store.account.get('settings-shortcutSettingsCloudImportExport') ?? false;
  states.settings.mediaAltGenerator =
    store.account.get('settings-mediaAltGenerator') ?? false;
  states.settings.composerGIFPicker =
    store.account.get('settings-composerGIFPicker') ?? false;
  states.settings.cloakMode = store.account.get('settings-cloakMode') ?? false;
}

// ---------------------------------------------------------------------------
// Subscriptions — persist state changes back to storage
// ---------------------------------------------------------------------------

subscribeKey(states, 'notificationsLast', (v) => {
  console.log('CHANGE', v);
  store.account.set('notificationsLast', states.notificationsLast);
});

subscribe(states, (changes) => {
  console.debug('STATES change', changes);
  for (const change of changes) {
    // Only 'set' ops have [action, path, value, prevValue]
    if (change[0] !== 'set') continue;
    const [, path, value] = change;
    if (path.join('.') === 'settings.autoRefresh') {
      store.account.set('settings-autoRefresh', !!value);
    }
    if (path.join('.') === 'settings.boostsCarousel') {
      store.account.set('settings-boostsCarousel', !!value);
    }
    if (path.join('.') === 'settings.shortcutsViewMode') {
      store.account.set('settings-shortcutsViewMode', value);
    }
    if (path.join('.') === 'settings.contentTranslation') {
      store.account.set('settings-contentTranslation', !!value);
    }
    if (path.join('.') === 'settings.contentTranslationAutoInline') {
      store.account.set('settings-contentTranslationAutoInline', !!value);
    }
    if (path.join('.') === 'settings.shortcutSettingsCloudImportExport') {
      store.account.set('settings-shortcutSettingsCloudImportExport', !!value);
    }
    if (path.join('.') === 'settings.contentTranslationTargetLanguage') {
      console.log('SET', value);
      store.account.set('settings-contentTranslationTargetLanguage', value);
    }
    if (/^settings\.contentTranslationHideLanguages/i.test(path.join('.'))) {
      store.account.set(
        'settings-contentTranslationHideLanguages',
        states.settings.contentTranslationHideLanguages,
      );
    }
    if (path.join('.') === 'settings.mediaAltGenerator') {
      store.account.set('settings-mediaAltGenerator', !!value);
    }
    if (path.join('.') === 'settings.composerGIFPicker') {
      store.account.set('settings-composerGIFPicker', !!value);
    }
    if (path?.[0] === 'shortcuts') {
      store.account.set('shortcuts', states.shortcuts);
    }
    if (path.join('.') === 'settings.cloakMode') {
      store.account.set('settings-cloakMode', !!value);
    }
  }
});

// ---------------------------------------------------------------------------
// hideAllModals — close every open modal
// ---------------------------------------------------------------------------

export function hideAllModals(): void {
  states.showCompose = false;
  states.showSettings = false;
  states.showAccount = false;
  states.showAccounts = false;
  states.showDrafts = false;
  states.showMediaModal = false;
  states.showShortcutsSettings = false;
  states.showKeyboardShortcutsHelp = false;
  states.showGenericAccounts = false;
  states.showMediaAlt = false;
  states.showEmbedModal = false;
  states.showReportModal = false;
  states.showQrCodeModal = false;
  states.showQrScannerModal = false;
  states.showImportExportAccounts = false;
}

// ---------------------------------------------------------------------------
// statusKey — generate a cache key for a status + instance pair
// ---------------------------------------------------------------------------

export function statusKey(
  id: string | undefined | null,
  instance?: string,
): string | undefined {
  if (!id) return undefined;
  return instance ? `${instance}/${id}` : id;
}

// ---------------------------------------------------------------------------
// getStatus — retrieve a cached status
// ---------------------------------------------------------------------------

export function getStatus(
  statusID: string,
  instance?: string,
): AppStatus | undefined {
  if (instance) {
    const key = statusKey(statusID, instance);
    return states.statuses[key];
  }
  return states.statuses[statusID];
}

// ---------------------------------------------------------------------------
// saveStatusInternal — low-level write into the proxy
// ---------------------------------------------------------------------------

function saveStatusInternal(
  status: AppStatus,
  instance: string | undefined,
  oldStatus: AppStatus | undefined,
): void {
  let key = statusKey(status.id, instance);
  if (oldStatus?._pinned) status._pinned = oldStatus._pinned;
  // if (oldStatus?._filtered) status._filtered = oldStatus._filtered;
  states.statuses[key!] = status;
  if (status.reblog?.id) {
    const srKey = statusKey(status.reblog.id, instance);
    states.statuses[srKey!] = status.reblog as AppStatus;
    // Re-assign key to the actual status
    key = srKey;
  }
  const theQuote = status.reblog?.quote || status.quote;
  if (theQuote && 'id' in theQuote && theQuote.id) {
    const { id } = theQuote;
    const sKey = statusKey(id, instance);
    states.statuses[sKey!] = theQuote as unknown as AppStatus;
    const selfURL = `/${instance}/s/${id}`;
    states.statusQuotes[key!] = [
      {
        id,
        instance,
        url: selfURL,
        native: true,
      },
    ];
  }
  // Mastodon native quotes
  if (theQuote?.state) {
    const { quotedStatus, state } = theQuote;
    if (quotedStatus && 'id' in quotedStatus && quotedStatus.id) {
      const { id, account } = quotedStatus;
      const selfURL = `/${instance}/s/${id}`;
      const sKey = statusKey(id, instance);
      states.statuses[sKey!] = quotedStatus as unknown as AppStatus;
      states.statusQuotes[key!] = [
        {
          id: id as string,
          instance,
          url: selfURL,
          state,
          account,
          native: true,
        },
      ];
    } else {
      // Possibly "revoked"
      states.statusQuotes[key!] = [
        {
          // There's not much info here
          state,
          native: true,
        },
      ];
    }
  }
}

// ---------------------------------------------------------------------------
// Batched save via queueMicrotask
// ---------------------------------------------------------------------------

interface PendingSave {
  status: AppStatus;
  instance: string | undefined;
  oldStatus: AppStatus | undefined;
}

const pendingStatusSaves: PendingSave[] = [];
let saveStatusFlushScheduled = false;

function flushPendingStatusSaves(): void {
  saveStatusFlushScheduled = false;
  const saves = pendingStatusSaves.splice(0);
  for (const { status, instance, oldStatus } of saves) {
    saveStatusInternal(status, instance, oldStatus);
  }
}

function queueSaveStatus(
  status: AppStatus,
  instance: string | undefined,
  oldStatus: AppStatus | undefined,
): void {
  pendingStatusSaves.push({ status, instance, oldStatus });
  if (saveStatusFlushScheduled) return;
  saveStatusFlushScheduled = true;
  queueMicrotask(flushPendingStatusSaves);
}

// ---------------------------------------------------------------------------
// saveStatus — public entry point for persisting a status
// ---------------------------------------------------------------------------

interface SaveStatusOptions {
  override?: boolean;
  skipThreading?: boolean;
  skipUnfurling?: boolean;
  sync?: boolean;
}

export function saveStatus(
  status: AppStatus,
  instance?: string | SaveStatusOptions,
  opts?: SaveStatusOptions,
): void {
  if (typeof instance === 'object') {
    opts = instance;
    instance = undefined;
  }
  const {
    override = true,
    skipThreading = false,
    skipUnfurling = false,
    sync = false,
  } = opts || {};
  if (!status) return;
  const oldStatus = getStatus(status.id, instance);
  if (!override && oldStatus) return;
  if (deepEqual(status, oldStatus)) return;

  if (sync) {
    saveStatusInternal(status, instance, oldStatus);
  } else {
    queueSaveStatus(status, instance, oldStatus);
  }

  // THREAD TRAVERSER
  if (!skipThreading) {
    setTimeout(() => {
      threadifyStatus(status.reblog || status, instance);
    }, 100);
  }

  // UNFURLER
  if (!skipUnfurling) {
    setTimeout(() => {
      unfurlStatus(status.reblog || status, instance);
    }, 100);
  }
}

// ---------------------------------------------------------------------------
// threadifyStatus — traverse the in-reply-to chain (rate-limited)
// ---------------------------------------------------------------------------

function _threadifyStatus(
  status: AppStatus,
  propInstance?: string,
): Promise<void> {
  const { masto, instance } = api({ instance: propInstance });
  // Return all statuses in the thread, via inReplyToId, if inReplyToAccountId === account.id
  let fetchIndex = 0;
  async function traverse(
    s: AppStatus,
    index = 0,
  ): Promise<AppStatus[]> {
    const { inReplyToId, inReplyToAccountId } = s;
    if (!inReplyToId || inReplyToAccountId !== s.account.id) {
      return [s];
    }
    if (inReplyToId && inReplyToAccountId !== s.account.id) {
      throw 'Not a thread';
      // Possibly thread of replies by multiple people?
    }
    const key = statusKey(inReplyToId, instance);
    let prevStatus: AppStatus | undefined = states.statuses[key!];
    if (!prevStatus) {
      if (fetchIndex++ > 3) throw 'Too many fetches for thread'; // Some people revive old threads
      await new Promise((r) => setTimeout(r, 500 * fetchIndex)); // Be nice to rate limits
      // prevStatus = await masto.v1.statuses.$.select(inReplyToId).fetch();
      prevStatus = (await fetchStatus(inReplyToId, masto)) as AppStatus;
      saveStatus(prevStatus, instance, { skipThreading: true });
    }
    // Prepend so that first status in thread will be index 0
    return [...(await traverse(prevStatus, ++index)), s];
  }
  return traverse(status)
    .then((threadStatuses) => {
      if (threadStatuses.length > 1) {
        console.debug('THREAD', threadStatuses);
        threadStatuses.forEach((s, index) => {
          const key = statusKey(s.id, instance);
          states.statusThreadNumber[key!] = index + 1;
        });
      }
    })
    .catch((e) => {
      console.error(e, status);
    });
}

export const threadifyStatus: (
  status: AppStatus,
  propInstance?: string,
) => void = rateLimit(_threadifyStatus, 100);

// ---------------------------------------------------------------------------
// unfurlStatus — extract and unfurl links in status content
// ---------------------------------------------------------------------------

const fauxDiv = document.createElement('div');

export function unfurlStatus(
  status: AppStatus,
  instance?: string,
): void {
  const { instance: currentInstance } = api();
  const content = status?.content;
  const hasLink = /<a/i.test(content);
  if (hasLink) {
    const sKey = statusKey(status?.id, instance);
    fauxDiv.innerHTML = content;
    const links = fauxDiv.querySelectorAll(
      'a[href]:not(.u-url):not(.mention):not(.hashtag)',
    );
    [...links]
      .filter((a) => {
        const url = a.href;
        const isPostItself = url === status.url || url === status.uri;
        return !isPostItself && isMastodonLinkMaybe(url);
      })
      .forEach((a, i) => {
        unfurlMastodonLink(currentInstance, a.href).then((result) => {
          if (!result) return;
          if (!sKey) return;
          if (result?.id === status.id) {
            // Unfurled post is the post itself???
            // Scenario:
            // 1. Post with [URL]
            // 2. Unfurl [URL], API returns the same post that contains [URL]
            // 3. Recursive quote posts
            // Note: Mastodon search doesn't return posts that contains [URL], it's actually used to *resolve* the URL
            // But some non-Mastodon servers, their search API will eventually search posts that contains [URL] and return them
            return;
          }
          if (!Array.isArray(states.statusQuotes[sKey])) {
            states.statusQuotes[sKey] = [];
          }
          if (!states.statusQuotes[sKey][i]) {
            states.statusQuotes[sKey].splice(i, 0, result as StatusQuote);
          }
        });
      });
  }
}

// ---------------------------------------------------------------------------
// fetchStatus — memoised status fetch
// ---------------------------------------------------------------------------

const fetchStatus = pmem(
  (statusID: string, masto: ReturnType<typeof api>['masto']) => {
    return masto.v1.statuses.$select(statusID).fetch();
  },
);
