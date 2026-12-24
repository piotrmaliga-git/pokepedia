import { config } from '@vue/test-utils';
import { beforeEach } from 'vitest';

import i18n from '@/common/translations/i18n';

config.global.plugins = [...(config.global.plugins ?? []), i18n];

beforeEach(() => {
  i18n.global.locale.value = 'en';
});
if (typeof globalThis.localStorage?.clear !== 'function') {
  const store = new Map<string, string>();

  const storage: Storage = {
    get length() {
      return store.size;
    },
    clear: () => store.clear(),
    getItem: key => (store.has(key) ? (store.get(key) as string) : null),
    key: index => Array.from(store.keys())[index] ?? null,
    removeItem: key => {
      store.delete(key);
    },
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };

  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  Object.defineProperty(window, 'localStorage', { value: storage, configurable: true });
}
