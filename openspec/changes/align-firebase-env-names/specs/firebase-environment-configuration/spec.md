# Firebase environment configuration

## Purpose

Specify the public environment-variable interface and Firebase configuration behavior for local development and Vercel deployment.

## ADDED Requirements

### Requirement: Use the six approved Firebase names

The application and documentation MUST use these exact, unprefixed Firebase names:

- `FIREBASE_API_KEY`
- `FIREBASE_AUTH_DOMAIN`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_STORAGE_BUCKET`
- `FIREBASE_MESSAGING_SENDER_ID`
- `FIREBASE_APP_ID`

#### Scenario: Configure the six Firebase values locally or on Vercel

- **WHEN** a developer follows the Quick start and Firebase setup instructions
- **THEN** the example and instructions identify the six exact unprefixed names
- **AND** the same names are specified for local `.env.local` and Vercel
- **AND** `.env.example` and documentation use placeholders, not real values
- **AND** the former `VITE_FIREBASE_*` names are not presented as supported configuration

### Requirement: Use the approved names throughout Firebase setup

The Firebase typings, service, and user-facing configuration errors MUST use the six approved names. The existing required-field check MUST remain unchanged.

#### Scenario: Review Firebase setup references

- **WHEN** Firebase configuration is documented, typed, consumed, or reported as missing
- **THEN** the six approved names are used
- **AND** the existing configured check still requires API key, auth domain, project ID, and app ID

### Requirement: Expose only the approved Firebase values to the client

Vite MUST expose the six approved Firebase values explicitly and narrowly. It MUST NOT expose all process environment values or broaden exposure to every `FIREBASE_`-prefixed value. Existing `VITE_` and `WEB3FORMS_ACCESS_KEY` exposure MUST remain functional and unchanged.

#### Scenario: Resolve and expose a mode-specific local fixture

- **WHEN** Vite runs against an isolated fixture environment directory containing mode-specific values for the six approved names
- **THEN** the corresponding values are available to the client using the selected mode
- **AND** the test does not read repository `.env*` files (except that `.env.example` may be read as a placeholder example)

#### Scenario: Process environment values take precedence

- **WHEN** an approved Firebase value is present both in the isolated mode fixture and in the process environment
- **THEN** Vite exposes the process environment value for that key

#### Scenario: Reject incidental environment exposure

- **WHEN** an unrelated `FIREBASE_` variable and an arbitrary process-environment sentinel are present
- **THEN** neither value is exposed to the client
- **AND** the six approved Firebase values remain exposed

#### Scenario: Preserve existing public environment behavior

- **WHEN** `VITE_` and `WEB3FORMS_ACCESS_KEY` values are provided
- **THEN** they remain available to the client as before

### Requirement: Preserve Firebase initialization and missing-configuration behavior

Firebase MUST remain uninitialized when a value required by the existing check is missing. Importing the service MUST remain safe, and accessors MUST use the existing not-configured error path.

#### Scenario: Required Firebase configuration is missing

- **WHEN** any value required by the existing configured check is absent
- **THEN** importing the service does not initialize Firebase
- **AND** `isFirebaseConfigured` is false
- **AND** Firebase accessors throw the not-configured error before initialization
- **AND** the user-facing service and translated errors refer to the unprefixed configuration names rather than the old `VITE_FIREBASE_*` names

#### Scenario: Firebase configuration is present

- **WHEN** the values required by the existing configured check are available under the approved names
- **THEN** Firebase initializes lazily and only once when accessed
- **AND** the existing authentication and Firestore access behavior remains intact

### Requirement: Preserve optional Analytics compatibility

`VITE_FIREBASE_MEASUREMENT_ID` MUST remain optional, outside the six-name rename, and unchanged for backwards compatibility. Analytics MUST continue to start only when this measurement ID is set and Analytics is supported.

#### Scenario: Measurement ID is absent

- **WHEN** the six Firebase settings are configured but `VITE_FIREBASE_MEASUREMENT_ID` is absent
- **THEN** Firebase authentication and Firestore remain usable
- **AND** Analytics is not started

#### Scenario: Measurement ID is set and Analytics is supported

- **WHEN** the six Firebase settings and `VITE_FIREBASE_MEASUREMENT_ID` are set and Analytics is supported
- **THEN** the existing Analytics startup behavior is retained

### Requirement: Verify the rename and exposure boundaries

Focused tests MUST cover configured and missing Firebase behavior and real Vite integration boundaries. Tests and all project checks MUST run in an isolated copy or equivalent safe environment that cannot read actual repository `.env*` files. `.env.example` may be read as a placeholder example. Never print secret values.

#### Scenario: Run the focused and project checks

- **WHEN** the implementation is validated
- **THEN** the Firebase tests and Vite integration test run
- **AND** the relevant unit tests, formatting check, lint check, type check, and production build run using configured scripts where available
- **AND** if `node_modules` is absent or a check proves dependencies are missing, `npm ci` may be used only as needed without changing dependency manifests or the lockfile
