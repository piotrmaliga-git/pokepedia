# Align Firebase environment variable names

## Why

The documented Firebase settings and the Firebase service currently use `VITE_FIREBASE_*` names, while the agreed deployment interface is six unprefixed `FIREBASE_*` variables. Aligning the docs, typings, service, error messages, and Vite exposure will make local and Vercel configuration consistent without broadening which environment values enter the client bundle.

## What Changes

- Replace the six Firebase configuration names with the agreed unprefixed names in the setup documentation, example placeholders, `ImportMetaEnv` typings, Firebase service, and related service and translated configuration errors.
- Keep Vite exposure limited to those six names in addition to the existing `VITE_` and `WEB3FORMS_ACCESS_KEY` behavior.
- Remove the Analytics-only environment setting and startup code; retain Firebase Auth and Firestore behavior.
- Add focused Firebase regression coverage and real Vite integration coverage using isolated fixture environment files and process variables. Tests and project checks must run in an isolated copy or equivalent safe environment directory that cannot read actual repository `.env*` files. `.env.example` may be read as a placeholder example. Never print secret values.

## Capabilities

### Modified

- `firebase-environment-configuration`: document, type, consume, and narrowly expose the six agreed Firebase settings while retaining missing-configuration handling and Firebase Auth and Firestore behavior.

## Impact

- Documentation: `README.md` (Quick start, environment variables, Firebase setup, scripts, and testing), `.env.example`.
- Vite configuration and application types: `vite.config.ts`, `env.d.ts`.
- Firebase setup and user-facing errors: `src/services/firebase/firebase.ts`, `src/services/auth/auth.ts`, `src/common/translations/locales/en.json`, `src/common/translations/locales/pl.json`.
- Focused tests: `src/services/firebase/firebase.test.ts` and a Vite configuration integration test.
- No application features, credentials, actual `.env*` values, dependency-manifest or lockfile changes, branches, or commits are in scope. `npm ci` may be run only if needed to perform the requested checks, without changing either manifest.

## Source documents

- `README.md` — Quick start and environment variables; Firebase console setup; scripts and testing.
- `vite.config.ts` — current `envPrefix` behavior and Vitest configuration.
- `src/services/firebase/firebase.ts` — Firebase config, configured check, missing-config error, and lazy Auth and Firestore initialization.
- `env.d.ts` — current `ImportMetaEnv` definitions.
- `.env.example` — placeholder values only.
- `src/services/firebase/firebase.test.ts` — current missing-config and configured-service regression coverage.
- `src/services/auth/auth.ts` — service-level not-configured message.
- `src/common/translations/locales/en.json` and `src/common/translations/locales/pl.json` — translated authentication configuration errors.

The repository does not contain `docs/implementation-plan.md` or separate business/technical documents. No requirements are inferred from those absent sources.
