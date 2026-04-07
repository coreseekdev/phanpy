import {
  clear,
  createStore,
  del,
  delMany,
  get,
  getMany,
  keys,
  set,
} from 'idb-keyval';

interface DBInstance {
  set: (key: IDBValidKey, val: unknown) => Promise<void>;
  get: <T = unknown>(key: IDBValidKey) => Promise<T | undefined>;
  getMany: <T = unknown>(keys: IDBValidKey[]) => Promise<(T | undefined)[]>;
  del: (key: IDBValidKey) => Promise<void>;
  delMany: (keys: IDBValidKey[]) => Promise<void>;
  clear: () => Promise<void>;
  keys: () => Promise<IDBValidKey[]>;
}

function initDB(dbName: string, storeName: string): DBInstance {
  const store = createStore(dbName, storeName);
  return {
    set: (key, val) => set(key, val, store),
    get: <T = unknown>(key: IDBValidKey) => get<T>(key, store),
    getMany: <T = unknown>(keys: IDBValidKey[]) => getMany<T>(keys, store),
    del: (key) => del(key, store),
    delMany: (keys) => delMany(keys, store),
    clear: () => clear(store),
    keys: () => keys(store),
  };
}

export default {
  drafts: initDB('drafts-db', 'drafts-store'),
  catchup: initDB('catchup-db', 'catchup-store'),
  yearInPosts: initDB('year-in-posts-db', 'year-in-posts-store'),
};
