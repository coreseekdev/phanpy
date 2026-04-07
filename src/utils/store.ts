import Cookies from 'js-cookie';

import { getCurrentAccountNS } from './store-utils';

const cookies = Cookies.withAttributes({ sameSite: 'strict', secure: true });

const canSetSecureCookie: boolean =
  navigator.cookieEnabled &&
  (() => {
    try {
      const key = '__phanpy_can_set_secure_cookie__';
      const value = '1';
      cookies.set(key, value);
      const result = cookies.get(key) === value;
      cookies.remove(key);
      return result;
    } catch (e) {
      return false;
    }
  })();

interface StorageOperations {
  get: (key: string) => string | null;
  getJSON: <T = unknown>(key: string) => T | null;
  set: (key: string, value: string) => void | null;
  setJSON: (key: string, value: unknown) => void | null;
  del: (key: string) => void | null;
}

interface CookieOperations {
  get: (key: string) => string | undefined;
  set: (key: string, value: string) => string | undefined;
  del: (key: string) => void;
}

interface AccountStorageOperations {
  get: <T = unknown>(key: string) => T | null;
  set: (key: string, value: unknown) => void | null;
  del: (key: string) => void | null;
}

const local: StorageOperations = {
  get: (key) => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  getJSON: <T = unknown>(key) => {
    try {
      return JSON.parse(local.get(key) as string) as T;
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  set: (key, value) => {
    try {
      return localStorage.setItem(key, value);
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  setJSON: (key, value) => {
    try {
      return local.set(key, JSON.stringify(value));
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  del: (key) => {
    try {
      return localStorage.removeItem(key);
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
};

const session: StorageOperations = {
  get: (key) => {
    try {
      return sessionStorage.getItem(key);
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  getJSON: <T = unknown>(key) => {
    try {
      return JSON.parse(session.get(key) as string) as T;
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  set: (key, value) => {
    try {
      return sessionStorage.setItem(key, value);
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  setJSON: (key, value) => {
    try {
      return session.set(key, JSON.stringify(value));
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  del: (key) => {
    try {
      return sessionStorage.removeItem(key);
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
};

// Session secure cookie
const cookie: CookieOperations = {
  get: (key) => cookies.get(key),
  set: (key, value) => cookies.set(key, value),
  del: (key) => cookies.remove(key),
};

// Cookie with sessionStorage fallback
const sessionCookie: CookieOperations = {
  get: (key) => {
    if (canSetSecureCookie) {
      return cookie.get(key);
    } else {
      return session.get(key);
    }
  },
  set: (key, value) => {
    if (canSetSecureCookie) {
      return cookie.set(key, value);
    } else {
      return session.set(key, value);
    }
  },
  del: (key) => {
    if (canSetSecureCookie) {
      return cookie.del(key);
    } else {
      return session.del(key);
    }
  },
};

// Store with account namespace (id@domain.tld) <- uses id, not username
const account: AccountStorageOperations = {
  get: <T = unknown>(key) => {
    try {
      return (local.getJSON(key) as Record<string, T>)[getCurrentAccountNS()];
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  set: (key, value) => {
    try {
      const data = (local.getJSON(key) as Record<string, unknown>) || {};
      data[getCurrentAccountNS()] = value;
      return local.setJSON(key, data);
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
  del: (key) => {
    try {
      const data = (local.getJSON(key) as Record<string, unknown>) || {};
      delete data[getCurrentAccountNS()];
      return local.setJSON(key, data);
    } catch (e) {
      console.warn(e);
      return null;
    }
  },
};

export default { local, session, sessionCookie, cookie, account };
