import { resolve } from 'node:path';

import { loadEnv, type Plugin } from 'vite';

const firebaseEnvNames = [
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_PROJECT_ID',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
] as const;

export const createFirebaseEnvPlugin = (): Plugin => ({
  name: 'pokepedia-explicit-firebase-env',
  config(config, { mode }) {
    if (process.env.VITEST && process.env.POKEPEDIA_VITE_ENV_INTEGRATION_TEST !== '1') {
      return;
    }

    const root = resolve(config.root ?? process.cwd());
    const env =
      config.envDir === false
        ? Object.fromEntries(firebaseEnvNames.map(name => [name, process.env[name]]))
        : loadEnv(mode, resolve(root, config.envDir ?? '.'), [...firebaseEnvNames]);

    return {
      define: Object.fromEntries(
        firebaseEnvNames.map(name => [`import.meta.env.${name}`, JSON.stringify(env[name] ?? '')])
      ),
    };
  },
});
