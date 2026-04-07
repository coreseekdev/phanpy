# TypeScript Migration Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Migrate Phanpy from JavaScript to TypeScript incrementally, enabling full type safety across the codebase.

**Architecture:** Gradual file-by-file migration using `allowJs: true` so JS and TS coexist. Start with foundational utility files (no UI dependency), then state/API layer, then components and pages. Each phase produces a working, buildable app.

**Tech Stack:** TypeScript 5.x, Preact, Valtio, Vite, Mastodon API client (masto — ships TS types)

---

## Phase 1: Project Configuration

### Task 1: Add TypeScript and type definitions

**Files:**
- Modify: `package.json`
- Create: `tsconfig.json`
- Create: `src/vite-env.d.ts`

- [ ] **Step 1: Install TypeScript and type dependencies**

```bash
cd /home/nzinfo/src.mastodon/phanpy
npm install -D typescript @types/js-cookie
```

Note: `masto`, `valtio`, and `preact` already ship their own TypeScript types — no `@types/` packages needed for those.

- [ ] **Step 2: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "jsxImportSource": "preact",
    "strict": true,
    "noEmit": true,
    "allowJs": true,
    "esModuleInterop": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "baseUrl": ".",
    "paths": {
      "~/*": ["src/*"]
    }
  },
  "include": ["src/**/*.{js,jsx,ts,tsx}", "vite-env.d.ts"],
  "exclude": ["node_modules", "dist"]
}
```

Key decisions:
- `allowJs: true` — JS and TS files coexist during migration
- `jsxImportSource: "preact"` — tells TSX to use Preact
- `strict: true` — full strict mode from day one
- `noEmit: true` — Vite handles bundling, TS only type-checks

- [ ] **Step 3: Create src/vite-env.d.ts**

```typescript
/// <reference types="vite/client" />

declare const __BUILD_TIME__: string;
declare const __COMMIT_HASH__: string;
declare const __COMMIT_TIME__: string;
declare const __FAKE_COMMIT_HASH__: boolean;
declare const __BENCHMARK__: {
  start: (label: string) => void;
  end: (label: string) => void;
};
declare const __IDLE__: boolean;
```

- [ ] **Step 4: Verify the project still builds**

```bash
npm run build
```

Expected: Build succeeds — no TS files yet, nothing changes in output.

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json tsconfig.json src/vite-env.d.ts
git commit -m "chore: add TypeScript configuration and type definitions"
```

---

## Phase 2: Core Utility Types

### Task 2: Create Mastodon API type definitions

**Files:**
- Create: `src/types/mastodon.d.ts`

This file defines the shape of Mastodon API objects used throughout the app. The `masto` package ships its own types, but we need additional type aliases for common patterns.

- [ ] **Step 1: Create the type definitions file**

```typescript
// Re-export types from masto package where possible
// The masto package ships its own TypeScript types
// These are supplementary types used in our app logic

export interface MastodonAccount {
  id: string;
  username: string;
  acct: string;
  display_name: string;
  locked: boolean;
  bot: boolean;
  created_at: string;
  note: string;
  url: string;
  avatar: string;
  avatar_static: string;
  header: string;
  header_static: string;
  followers_count: number;
  following_count: number;
  statuses_count: number;
  last_status_at: string;
  emojis: Array<{
    shortcode: string;
    url: string;
    static_url: string;
  }>;
  fields: Array<{
    name: string;
    value: string;
    verified_at: string | null;
  }>;
}

export interface MastodonStatus {
  id: string;
  uri: string;
  created_at: string;
  account: MastodonAccount;
  content: string;
  visibility: 'public' | 'unlisted' | 'private' | 'direct';
  sensitive: boolean;
  spoiler_text: string;
  media_attachments: MastodonMediaAttachment[];
  application: {
    name: string;
    website: string | null;
  } | null;
  mentions: Array<{
    id: string;
    username: string;
    url: string;
    acct: string;
  }>;
  tags: Array<{
    name: string;
    url: string;
  }>;
  emojis: Array<{
    shortcode: string;
    url: string;
    static_url: string;
  }>;
  reblogs_count: number;
  favourites_count: number;
  replies_count: number;
  url: string | null;
  in_reply_to_id: string | null;
  in_reply_to_account_id: string | null;
  reblog: MastodonStatus | null;
  poll: MastodonPoll | null;
  card: MastodonCard | null;
  language: string | null;
  text: string | null;
  edited_at: string | null;
  favourited: boolean;
  reblogged: boolean;
  muted: boolean;
  bookmarked: boolean;
  pinned: boolean;
  // Quote support (varies by server)
  quote?: MastodonStatus & {
    quotedStatus?: MastodonStatus;
    state?: string;
  };
  // Internal app fields
  _pinned?: boolean;
  _filtered?: boolean;
}

export interface MastodonMediaAttachment {
  id: string;
  type: 'unknown' | 'image' | 'gifv' | 'video' | 'audio';
  url: string;
  preview_url: string;
  remote_url: string | null;
  meta: Record<string, unknown>;
  description: string | null;
  blurhash: string | null;
}

export interface MastodonPoll {
  id: string;
  expires_at: string | null;
  expired: boolean;
  multiple: boolean;
  votes_count: number;
  voters_count: number | null;
  options: Array<{
    title: string;
    votes_count: number | null;
  }>;
  emojis: Array<{
    shortcode: string;
    url: string;
    static_url: string;
  }>;
  voted: boolean;
  own_votes: number[];
}

export interface MastodonCard {
  url: string;
  title: string;
  description: string;
  type: 'link' | 'photo' | 'video' | 'rich';
  image: string | null;
  author_name: string;
  author_url: string;
  provider_name: string;
  provider_url: string;
  html: string;
  width: number;
  height: number;
}

export interface MastodonInstanceInfo {
  uri: string;
  title: string;
  description: string;
  email: string;
  version: string;
  urls?: {
    streaming_api?: string;
  };
  domain?: string;
  configuration?: {
    urls?: {
      streaming?: string;
    };
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export interface MastodonNodeInfo {
  software?: {
    name?: string;
    version?: string;
  };
  [key: string]: unknown;
}

// Account stored in local storage
export interface StoredAccount {
  info: MastodonAccount;
  instanceURL: string;
  accessToken: string;
  vapidKey: string | undefined;
  createdAt: number;
}

// Quote metadata stored in states
export interface StatusQuote {
  id?: string;
  instance?: string;
  url?: string;
  native: boolean;
  state?: string;
  account?: MastodonAccount;
}

// Shortcut item
export interface ShortcutItem {
  type: string;
  [key: string]: unknown;
}
```

- [ ] **Step 2: Verify type-checking works**

```bash
npx tsc --noEmit
```

Expected: May have errors in existing JS files, but the new .d.ts file itself should be clean.

- [ ] **Step 3: Commit**

```bash
git add src/types/mastodon.d.ts
git commit -m "feat(types): add Mastodon API type definitions"
```

---

## Phase 3: Utility Files Migration (Foundation Layer)

### Task 3: Migrate src/utils/mem.js → mem.ts

**Files:**
- Create: `src/utils/mem.ts`
- Delete: `src/utils/mem.js`

- [ ] **Step 1: Create mem.ts**

```typescript
import mm from 'micro-memoize';

const mem = () =>
  mm((fn: (...args: unknown[]) => unknown) => fn, {
    maxSize: 30,
    isEqual: deepEqual,
  });

function deepEqual(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export default mem;
```

Note: Check the actual implementation carefully before writing. The `micro-memoize` package may need different generic typing.

- [ ] **Step 2: Verify build succeeds**

```bash
npm run build
```

- [ ] **Step 3: Remove old file**

```bash
rm src/utils/mem.js
```

- [ ] **Step 4: Verify build still succeeds**

```bash
npm run build
```

- [ ] **Step 5: Commit**

```bash
git add src/utils/mem.ts src/utils/mem.js
git commit -m "refactor: migrate mem.js to TypeScript"
```

---

### Task 4: Migrate src/utils/pmem.js → pmem.ts

**Files:**
- Create: `src/utils/pmem.ts`
- Delete: `src/utils/pmem.js`

- [ ] **Step 1: Create pmem.ts**

Read the current `src/utils/pmem.js` first and convert with proper generic types for async memoization.

- [ ] **Step 2: Verify build, remove old file, commit**

```bash
npm run build && rm src/utils/pmem.js
git add src/utils/pmem.ts src/utils/pmem.js
git commit -m "refactor: migrate pmem.js to TypeScript"
```

---

### Task 5: Migrate src/utils/ratelimit.js → ratelimit.ts

**Files:**
- Create: `src/utils/ratelimit.ts`
- Delete: `src/utils/ratelimit.js`

- [ ] **Step 1: Create ratelimit.ts**

Read the current implementation and add proper types for the rate-limiting decorator.

- [ ] **Step 2: Verify build, remove old file, commit**

```bash
npm run build && rm src/utils/ratelimit.js
git add src/utils/ratelimit.ts src/utils/ratelimit.js
git commit -m "refactor: migrate ratelimit.js to TypeScript"
```

---

### Task 6: Migrate src/utils/store.js → store.ts

**Files:**
- Create: `src/utils/store.ts`
- Delete: `src/utils/store.js`

This is the storage abstraction layer. It wraps localStorage, sessionStorage, and cookies.

- [ ] **Step 1: Create store.ts with typed interfaces**

```typescript
import Cookies from 'js-cookie';
import { getCurrentAccountNS } from './store-utils';

const cookies = Cookies.withAttributes({ sameSite: 'strict', secure: true });

// ... typed storage interfaces
```

- [ ] **Step 2: Verify build, remove old file, commit**

```bash
npm run build && rm src/utils/store.js
git add src/utils/store.ts src/utils/store.js
git commit -m "refactor: migrate store.js to TypeScript"
```

---

### Task 7: Migrate src/utils/protocol.js → protocol.ts

**Files:**
- Create: `src/utils/protocol.ts`
- Delete: `src/utils/protocol.js`

- [ ] **Step 1: Create protocol.ts**

Read current implementation and add types for protocol detection/storage functions.

- [ ] **Step 2: Verify build, remove old file, commit**

```bash
npm run build && rm src/utils/protocol.js
git add src/utils/protocol.ts src/utils/protocol.js
git commit -m "refactor: migrate protocol.js to TypeScript"
```

---

### Task 8: Migrate src/utils/store-utils.js → store-utils.ts

**Files:**
- Create: `src/utils/store-utils.ts`
- Delete: `src/utils/store-utils.js`

This file depends on `store.ts` (already migrated) and manages account storage/retrieval.

- [ ] **Step 1: Create store-utils.ts with proper types for StoredAccount**

Use the `StoredAccount` type from `src/types/mastodon.d.ts`.

- [ ] **Step 2: Verify build, remove old file, commit**

```bash
npm run build && rm src/utils/store-utils.js
git add src/utils/store-utils.ts src/utils/store-utils.js
git commit -m "refactor: migrate store-utils.js to TypeScript"
```

---

## Phase 4: API and State Layer

### Task 9: Migrate src/utils/api.js → api.ts

**Files:**
- Create: `src/utils/api.ts`
- Delete: `src/utils/api.js`

This is the largest utility file — the Mastodon API client wrapper. It depends on store, store-utils, and protocol (all migrated in Phase 3).

- [ ] **Step 1: Create api.ts with typed API interface**

Key types to define:
- `ApiClient` — the client object with `masto`, `instance`, `accessToken`, `streaming`
- `ApiResult` — return type of the `api()` function
- Type the `initClient`, `initInstance`, `initAccount`, `initPreferences` functions

- [ ] **Step 2: Verify build, remove old file, commit**

```bash
npm run build && rm src/utils/api.js
git add src/utils/api.ts src/utils/api.js
git commit -m "refactor: migrate api.js to TypeScript"
```

---

### Task 10: Migrate src/utils/states.js → states.ts

**Files:**
- Create: `src/utils/states.ts`
- Delete: `src/utils/states.js`

The Valtio state proxy — the most important file for type safety. This defines the global state shape.

- [ ] **Step 1: Create states.ts with typed state interface**

Define a `AppState` interface that describes every field in the proxy object:

```typescript
interface Settings {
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

interface AppState {
  appVersion: Record<string, unknown>;
  prevLocation: { pathname: string; [key: string]: unknown } | null;
  currentLocation: unknown;
  statuses: Record<string, MastodonStatus>;
  statusThreadNumber: Record<string, number>;
  home: MastodonStatus[];
  homeNew: MastodonStatus[];
  homeLast: MastodonStatus | null;
  homeLastFetchTime: number | null;
  notifications: unknown[];
  notificationsLast: string | null;
  notificationsNew: unknown[];
  notificationsShowNew: boolean;
  notificationsLastFetchTime: number | null;
  reloadStatusPage: number;
  reloadGenericAccounts: { id: string | null; counter: number };
  reloadScheduledPosts: number;
  spoilers: Record<string, boolean>;
  spoilersMedia: Record<string, boolean>;
  revealedQuotes: Record<string, boolean>;
  scrollPositions: Record<string, number>;
  unfurledLinks: Record<string, unknown>;
  statusQuotes: Record<string, StatusQuote[]>;
  statusFollowedTags: Record<string, unknown>;
  statusReply: Record<string, unknown>;
  accounts: Record<string, unknown>;
  routeNotification: unknown;
  composerState: Record<string, unknown>;
  showCompose: boolean;
  showSettings: boolean;
  showAccount: boolean;
  showAccounts: boolean;
  showDrafts: boolean;
  showMediaModal: boolean;
  showShortcutsSettings: boolean;
  showKeyboardShortcutsHelp: boolean;
  showGenericAccounts: boolean;
  showMediaAlt: boolean;
  showEmbedModal: boolean;
  showReportModal: boolean;
  showQrCodeModal: boolean;
  showQrScannerModal: boolean;
  showImportExportAccounts: boolean;
  showSearchCommand: boolean;
  shortcuts: ShortcutItem[];
  settings: Settings;
}
```

- [ ] **Step 2: Verify build, remove old file, commit**

```bash
npm run build && rm src/utils/states.js
git add src/utils/states.ts src/utils/states.js
git commit -m "refactor: migrate states.js to TypeScript with typed state interface"
```

---

## Phase 5: Remaining Utility Files

### Task 11-20: Migrate remaining src/utils/*.js files

Each utility file follows the same pattern:

1. Read the current `.js` file
2. Create `.ts` version with proper types
3. Verify build succeeds
4. Remove old `.js` file
5. Commit

**Priority order (by dependency and importance):**

| Task | File | Notes |
|------|------|-------|
| 11 | `auth.js` | OAuth/PKCE flow |
| 12 | `auth-popup.js` | Auth popup handling |
| 13 | `oauth-pkce.js` | PKCE implementation |
| 14 | `date-time-format.js` | Date formatting |
| 15 | `nice-date-time.js` | Human-readable dates |
| 16 | `toast-alert.js` | Toast notifications |
| 17 | `enhance-content.js` | Content processing |
| 18 | `handle-content-links.js` | Link handling in content |
| 19 | `unfurl-link.js` | Link unfurling |
| 20 | `isMastodonLinkMaybe.js` | Link detection |

**Commit after each 3-5 files** to keep commits meaningful:

```bash
git add -A src/utils/
git commit -m "refactor: migrate utils batch N to TypeScript"
```

---

## Phase 6: Component Migration

### Task 21+: Migrate src/components/*.jsx → *.tsx

Migrate 68 component files. Group into batches by dependency:

**Batch 1 — Leaf components (no internal dependencies):**
- `avatar.jsx`, `loader.jsx`, `icon.jsx`, `name-text.jsx`

**Batch 2 — Content components:**
- `status.jsx`, `status-content.jsx`, `media.jsx`, `media-modal.jsx`

**Batch 3 — Composite components:**
- `compose.jsx`, `compose-textarea.jsx`, `nav-menu.jsx`

**Batch 4 — All remaining components**

**Commit after each batch.**

---

## Phase 7: Page Migration

### Task 25+: Migrate src/pages/*.jsx → *.tsx

Migrate 26 page files. These are mostly routing targets with lazy loading.

**Commit after each batch of 5-8 pages.**

---

## Phase 8: Entry Points and Cleanup

### Task 30: Migrate entry files

**Files:**
- `src/main.jsx` → `src/main.tsx`
- `src/app.jsx` → `src/app.tsx`
- `src/compose.jsx` → `src/compose.tsx`
- `src/locales.js` → `src/locales.ts`
- `src/polyfills.js` → `src/polyfills.ts`

- [ ] **Step 1: Migrate main.jsx → main.tsx**
- [ ] **Step 2: Migrate app.jsx → app.tsx**
- [ ] **Step 3: Update vite.config.js input paths if needed**
- [ ] **Step 4: Verify full build and dev server**

```bash
npm run build
npm run dev
```

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "refactor: migrate entry points to TypeScript"
```

---

### Task 31: Enable stricter checks and finalize

- [ ] **Step 1: Run full type check**

```bash
npx tsc --noEmit
```

Fix any remaining errors.

- [ ] **Step 2: Update vite.config.js → vite.config.ts (optional)**

Vite supports TS config files natively.

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "chore: complete TypeScript migration"
```

---

## Migration Rules

1. **Always verify build** after each file migration (`npm run build`)
2. **Commit after each logical group** — never leave the repo in a broken state
3. **Use the `masto` package types** where possible instead of custom definitions
4. **Don't over-type** — let TypeScript infer where the type is obvious
5. **Use `unknown` over `any`** when type is truly unknown during migration
6. **Import from `preact`** not `react` in TSX files (matches existing pattern)
7. **Preserve existing behavior** — this is a type migration, not a refactor
