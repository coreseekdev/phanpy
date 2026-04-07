/**
 * Supplementary TypeScript type definitions for Phanpy's internal patterns.
 *
 * These types cover app-specific structures (stored accounts, state shape,
 * shortcut configs, etc.) that are NOT provided by the `masto` package.
 * Re-export or import Mastodon entity types from `masto` wherever possible.
 */

import type {
  Account,
  Status,
  AccountCredentials,
} from 'masto';

// ---------------------------------------------------------------------------
// StoredAccount  – persisted in localStorage via store-utils.js
// ---------------------------------------------------------------------------

export interface StoredAccount {
  info: Account | AccountCredentials;
  instanceURL: string;
  accessToken: string;
  vapidKey?: string;
  createdAt: number;
  updatedAt?: number;
  lastAccessedAt?: number;
}

// ---------------------------------------------------------------------------
// StatusQuote  – quote metadata stored in states.statusQuotes
// ---------------------------------------------------------------------------

export interface StatusQuote {
  id?: string;
  instance?: string;
  url?: string;
  native?: boolean;
  state?: string;
  account?: Account;
}

// ---------------------------------------------------------------------------
// ShortcutItem  – shortcut configuration stored in states.shortcuts
// ---------------------------------------------------------------------------

export type ShortcutType =
  | 'following'
  | 'mentions'
  | 'notifications'
  | 'list'
  | 'public'
  | 'trending'
  | 'search'
  | 'hashtag'
  | 'bookmarks'
  | 'favourites'
  | 'profile'
  | 'account-statuses';

export interface ShortcutItem {
  type: ShortcutType;
  // list
  id?: string;
  // public / trending / hashtag / search
  instance?: string;
  // public
  local?: string;
  // search
  query?: string;
  // hashtag
  hashtag?: string;
  media?: string;
}

// ---------------------------------------------------------------------------
// Settings  – the settings sub-object within AppState
// ---------------------------------------------------------------------------

export interface Settings {
  autoRefresh: boolean;
  shortcutsViewMode: string | null;
  shortcutsColumnsMode: boolean;
  boostsCarousel: boolean;
  contentTranslation: boolean;
  contentTranslationTargetLanguage: string | null;
  contentTranslationHideLanguages: string[];
  contentTranslationAutoInline: boolean;
  shortcutSettingsCloudImportExport: boolean;
  mediaAltGenerator: boolean;
  composerGIFPicker: boolean;
  cloakMode: boolean;
}

// ---------------------------------------------------------------------------
// Modal state types  – non-trivial modal payloads
// ---------------------------------------------------------------------------

export interface ShowAccountPayload {
  account: string;
  instance?: string;
}

export interface MediaModalPayload {
  mediaAttachments: Array<{
    type: string;
    url: string;
    description?: string;
    [key: string]: unknown;
  }>;
  index?: number;
  lang?: string;
  [key: string]: unknown;
}

export interface MediaAltPayload {
  alt: string;
  lang?: string;
}

export interface EmbedModalPayload {
  html: string;
  url?: string;
  width?: number;
  height?: number;
  [key: string]: unknown;
}

export interface ReportModalPayload {
  account: Account;
  post?: Status;
  [key: string]: unknown;
}

export interface GenericAccountsPayload {
  id: string;
  heading?: string;
  fetchAccounts: (args?: Record<string, unknown>) => Promise<Account[]>;
  instance?: string;
  blankCopy?: string;
  [key: string]: unknown;
}

export interface QrCodeModalPayload {
  text: string;
  arena?: string;
  backgroundMask?: string;
  caption?: string;
  [key: string]: unknown;
}

export interface ShowOpenLinkPayload {
  url: string;
  linkText: string;
}

// ---------------------------------------------------------------------------
// ComposerState
// ---------------------------------------------------------------------------

export interface ComposerState {
  minimized?: boolean;
  publishing?: boolean;
  publishingError?: boolean;
}

// ---------------------------------------------------------------------------
// RouteNotification
// ---------------------------------------------------------------------------

export interface RouteNotification {
  id: string;
  accessToken: string;
}

// ---------------------------------------------------------------------------
// Location state
// ---------------------------------------------------------------------------

export interface PrevLocation {
  pathname: string;
  [key: string]: unknown;
}

// ---------------------------------------------------------------------------
// ReloadGenericAccounts
// ---------------------------------------------------------------------------

export interface ReloadGenericAccounts {
  id: string | null;
  counter: number;
}

// ---------------------------------------------------------------------------
// AppState  – the full Valtio proxy state shape (from states.js)
// ---------------------------------------------------------------------------

export interface AppState {
  // Version / build info
  appVersion: Record<string, unknown>;

  // Navigation
  prevLocation: PrevLocation | null;
  currentLocation: unknown;

  // Status maps
  statuses: Record<string, Status>;
  statusThreadNumber: Record<string, number>;
  statusQuotes: Record<string, StatusQuote[]>;
  statusFollowedTags: Record<string, unknown>;
  statusReply: Record<string, unknown>;

  // Account map
  accounts: Record<string, Account>;

  // Timelines
  home: Status[];
  homeNew: Status[];
  homeLast: Status | null;
  homeLastFetchTime: number | null;

  notifications: unknown[];
  notificationsLast: unknown;
  notificationsNew: unknown[];
  notificationsShowNew: boolean;
  notificationsLastFetchTime: number | null;

  // Reload counters
  reloadStatusPage: number;
  reloadGenericAccounts: ReloadGenericAccounts;
  reloadScheduledPosts: number;

  // Content reveal maps
  spoilers: Record<string, boolean>;
  spoilersMedia: Record<string, boolean>;
  revealedQuotes: Record<string, boolean>;
  scrollPositions: Record<string, unknown>;
  unfurledLinks: Record<string, unknown>;

  // Routing
  routeNotification: RouteNotification | null;

  // Composer
  composerState: ComposerState;

  // --- Modals (simple booleans) ---
  showCompose: boolean;
  showSettings: boolean;
  showDrafts: boolean;
  showShortcutsSettings: boolean;
  showKeyboardShortcutsHelp: boolean;
  showAccounts: boolean;
  showQrScannerModal: boolean;
  showImportExportAccounts: boolean;
  showSearchCommand: boolean;

  // --- Modals (with payload) ---
  showAccount: false | string | ShowAccountPayload;
  showMediaModal: false | MediaModalPayload;
  showGenericAccounts: false | GenericAccountsPayload;
  showMediaAlt: false | MediaAltPayload;
  showEmbedModal: false | EmbedModalPayload;
  showReportModal: false | ReportModalPayload;
  showQrCodeModal: false | QrCodeModalPayload;
  showOpenLink: false | ShowOpenLinkPayload;

  // Shortcuts
  shortcuts: ShortcutItem[];

  // Settings
  settings: Settings;
}
