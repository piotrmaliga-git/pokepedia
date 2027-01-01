import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { createServer, type ViteDevServer } from 'vite';
import { build } from 'vite';
import { afterEach, describe, expect, it } from 'vitest';

import { createFirebaseEnvPlugin } from '../../../vite.firebase-env';

const firebaseFixture = {
  FIREBASE_API_KEY: 'fixture-firebase-api-key',
  FIREBASE_AUTH_DOMAIN: 'fixture-firebase-auth-domain',
  FIREBASE_PROJECT_ID: 'fixture-firebase-project-id',
  FIREBASE_STORAGE_BUCKET: 'fixture-firebase-storage-bucket',
  FIREBASE_MESSAGING_SENDER_ID: 'fixture-firebase-sender-id',
  FIREBASE_APP_ID: 'fixture-firebase-app-id',
};

const environmentKeys = [
  ...Object.keys(firebaseFixture),
  'FIREBASE_API_KEY_SUFFIX',
  'FIREBASE_UNRELATED_SETTING',
  'POKEPEDIA_PRIVATE_SENTINEL',
  'POKEPEDIA_VITE_ENV_INTEGRATION_TEST',
  'VITE_FIXTURE_PUBLIC',
  'WEB3FORMS_ACCESS_KEY',
] as const;

const previousEnvironment = new Map<string, string | undefined>();
let fixtureRoot: string | undefined;

afterEach(async () => {
  for (const [key, value] of previousEnvironment) {
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
  previousEnvironment.clear();

  if (fixtureRoot) {
    await rm(fixtureRoot, { recursive: true, force: true });
    fixtureRoot = undefined;
  }
});

describe('Vite Firebase environment exposure', () => {
  it('exposes exact Firebase mappings and existing public values in regular Vite mode test', async () => {
    const root = await mkdtemp(join(tmpdir(), 'pokepedia-vite-env-'));
    fixtureRoot = root;

    const processValues: Record<string, string> = {
      FIREBASE_API_KEY: 'process-firebase-api-key',
      FIREBASE_API_KEY_SUFFIX: 'hidden-similar-prefix-value',
      FIREBASE_UNRELATED_SETTING: 'hidden-other-firebase-value',
      POKEPEDIA_PRIVATE_SENTINEL: 'hidden-arbitrary-process-value',
    };

    for (const key of environmentKeys) {
      previousEnvironment.set(key, process.env[key]);
      delete process.env[key];
    }
    for (const [key, value] of Object.entries(processValues)) {
      process.env[key] = value;
    }
    process.env.POKEPEDIA_VITE_ENV_INTEGRATION_TEST = '1';

    const fixtureLines = [
      ...Object.entries(firebaseFixture).map(([key, value]) => `${key}=${value}`),
      'VITE_FIXTURE_PUBLIC=fixture-vite-public-value',
      'WEB3FORMS_ACCESS_KEY=fixture-web3forms-public-value',
    ];
    await writeFile(join(root, '.env.test'), fixtureLines.join('\n'), 'utf8');
    await writeFile(
      join(root, '.env.production'),
      [
        ...Object.entries(firebaseFixture).map(([key, value]) => `${key}=production-${value}`),
        'VITE_FIXTURE_PUBLIC=production-vite-public-value',
        'WEB3FORMS_ACCESS_KEY=production-web3forms-public-value',
      ].join('\n'),
      'utf8'
    );
    await writeFile(
      join(root, 'index.html'),
      '<!doctype html><html><body><script type="module" src="/client.ts"></script></body></html>',
      'utf8'
    );
    await writeFile(
      join(root, 'client.ts'),
      `globalThis.clientEnvironment = {
  apiKey: import.meta.env.FIREBASE_API_KEY,
  authDomain: import.meta.env.FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.FIREBASE_APP_ID,
  similarPrefix: import.meta.env.FIREBASE_API_KEY_SUFFIX,
  unrelatedFirebase: import.meta.env.FIREBASE_UNRELATED_SETTING,
  processSentinel: import.meta.env.POKEPEDIA_PRIVATE_SENTINEL,
  vitePublic: import.meta.env.VITE_FIXTURE_PUBLIC,
  web3formsPublic: import.meta.env.WEB3FORMS_ACCESS_KEY,
};`,
      'utf8'
    );

    let server: ViteDevServer | undefined;
    try {
      server = await createServer({
        configFile: false,
        root,
        envDir: root,
        envPrefix: ['VITE_', 'WEB3FORMS_ACCESS_KEY'],
        plugins: [createFirebaseEnvPlugin()],
        mode: 'test',
        optimizeDeps: { noDiscovery: true, include: [] },
        server: { middlewareMode: true },
        appType: 'custom',
        logLevel: 'silent',
      });

      const transformed = await server.transformRequest('/client.ts');
      expect(transformed).not.toBeNull();
      const clientCode = transformed?.code ?? '';

      const expectedMappings = {
        FIREBASE_API_KEY: processValues.FIREBASE_API_KEY,
        FIREBASE_AUTH_DOMAIN: firebaseFixture.FIREBASE_AUTH_DOMAIN,
        FIREBASE_PROJECT_ID: firebaseFixture.FIREBASE_PROJECT_ID,
        FIREBASE_STORAGE_BUCKET: firebaseFixture.FIREBASE_STORAGE_BUCKET,
        FIREBASE_MESSAGING_SENDER_ID: firebaseFixture.FIREBASE_MESSAGING_SENDER_ID,
        FIREBASE_APP_ID: firebaseFixture.FIREBASE_APP_ID,
      };
      for (const [property, value] of Object.entries(expectedMappings)) {
        expect(clientCode).toContain(`${JSON.stringify(property)}: ${JSON.stringify(value)}`);
      }

      expect(clientCode).toContain(JSON.stringify('fixture-vite-public-value'));
      expect(clientCode).toContain(JSON.stringify('fixture-web3forms-public-value'));
      expect(clientCode).not.toContain('hidden-similar-prefix-value');
      expect(clientCode).not.toContain('hidden-other-firebase-value');
      expect(clientCode).not.toContain('hidden-arbitrary-process-value');

      for (const buildMode of ['test', 'production'] as const) {
        const buildResult = await build({
          configFile: false,
          root,
          envDir: root,
          envPrefix: ['VITE_', 'WEB3FORMS_ACCESS_KEY'],
          plugins: [createFirebaseEnvPlugin()],
          mode: buildMode,
          logLevel: 'silent',
          build: {
            write: false,
            minify: false,
            rollupOptions: { input: join(fixtureRoot, 'index.html') },
          },
        });
        const buildOutputs = (Array.isArray(buildResult) ? buildResult : [buildResult]).flatMap(
          result => ('output' in result ? result.output : [])
        );
        const buildCode = buildOutputs
          .filter(output => output.type === 'chunk')
          .map(output => output.code)
          .join('\n');
        const prefix = buildMode === 'production' ? 'production-' : '';
        const buildMappings = {
          apiKey: processValues.FIREBASE_API_KEY,
          authDomain: `${prefix}fixture-firebase-auth-domain`,
          projectId: `${prefix}fixture-firebase-project-id`,
          storageBucket: `${prefix}fixture-firebase-storage-bucket`,
          messagingSenderId: `${prefix}fixture-firebase-sender-id`,
          appId: `${prefix}fixture-firebase-app-id`,
        };
        for (const [property, value] of Object.entries(buildMappings)) {
          expect(buildCode).toMatch(
            new RegExp(
              `\\b${property}\\s*:\\s*(["'])${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\1`
            )
          );
        }
        expect(buildCode).toContain(
          `${buildMode === 'production' ? 'production-' : 'fixture-'}vite-public-value`
        );
        expect(buildCode).toContain(
          `${buildMode === 'production' ? 'production-' : 'fixture-'}web3forms-public-value`
        );
        expect(buildCode).not.toContain('hidden-similar-prefix-value');
        expect(buildCode).not.toContain('hidden-other-firebase-value');
        expect(buildCode).not.toContain('hidden-arbitrary-process-value');
      }
    } finally {
      await server?.close();
    }
  });
});
