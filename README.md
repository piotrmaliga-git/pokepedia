# Poképedia

Poképedia is a website for Pokemon geeks, built with Vue 3. It is a single-page
site fully translated into English and Polish, with light and dark themes, and optional e-mail/password sign-in
through Firebase.

Spelling note: the site writes "Pokemon" without an accent and uses "Pokédex" and "Poképedia" with accents.

## What the site does today

- **Home page** with a hero, and sections for About, Pokedex, Games & Apps, Trading Card Game, News, Contact and FAQ.
- **Pokedex**: the full National Pokedex (about 1025 species) loaded from [PokeAPI](https://pokeapi.co), 12 per
  page by default (a "Pokemon per page" select offers 12, 24 or 48 and the choice is remembered in
  `localStorage`) with accessible pagination, searchable by name or number, filterable by type and sortable by number or name
  (ascending or descending). Selecting a card opens an accessible
  **details dialog** (artwork, types, height, weight, abilities, base stats, genus and a description), also loaded
  live from PokeAPI. Loading, error and retry states are built in and responses are cached in memory. It needs an
  internet connection.
- **Games & Apps** overview (main-series games, mobile apps, spin-offs) with selectable YouTube trailers, and a **Trading Card Game** primer with featured Base Set cards loaded from TCGdex. Card names and images are in English; browsing the cards needs an internet connection.
- **News**: original static articles in English and Polish, with featured cards and a grid; select a card to read it in a dialog.
- **Contact form** that sends an e-mail through Web3Forms.
- **Accounts** (optional): sign in, sign up (with verification e-mail), forgot password and opt-in SMS two-factor authentication. Signed-in users see an avatar and sign-out control; the avatar opens their account details. Not needed to use the site.
- **My Pokédex**: a floating Pokédex button on the main page opens a right-side panel for viewing and removing saved Pokemon. Signed-out users see a sign-in prompt. The matching back-to-top button appears after scrolling more than 500 px.
- **Dark mode** (class strategy, remembered by the browser).
- **English and Polish UI**: every static text, label, message and document title is translated with vue-i18n
  (Polish plural forms included). The header language menu switches instantly, updates `<html lang>` and is
  remembered in `localStorage`. Data from PokeAPI (Pokemon names, genus, descriptions, abilities) stays in English.
- A friendly 404 page.

## Quick start

Requirements: Node.js 24.12 or later in the Node 24 series, or Node.js 26+, and npm.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env.local` instead of `cp`.

Fill in `.env.local` only for the features you want to try. The app starts without any Firebase or Web3Forms
values:

- Without the Firebase variables, the sign-in, sign-up and forgot-password pages show an "Authentication is not
  configured" notice and cannot submit. Firebase is never initialised.
- Without the Web3Forms access key, the contact form shows a "not configured" error on submit.

`.env.local` is gitignored. All `VITE_*` variables and variables starting with `WEB3FORMS_ACCESS_KEY` end up
in the client bundle, so use public values only.

### Environment variables

| Variable                            | Needed for | Description                                                       |
| ----------------------------------- | ---------- | ----------------------------------------------------------------- |
| `VITE_BASE_URL`                     | app        | Router base path (`/`). Committed in `.env`.                      |
| `VITE_DEFAULT_LOCALE`               | app        | Default locale (`en`). Committed in `.env`.                       |
| `VITE_FALLBACK_LOCALE`              | app        | Fallback locale (`pl`). Committed in `.env`.                      |
| `VITE_SUPPORTED_LOCALES`            | app        | Comma-separated supported locales (`en,pl`). Committed in `.env`. |
| `VITE_FIREBASE_API_KEY`             | sign-in    | Firebase web API key                                              |
| `VITE_FIREBASE_AUTH_DOMAIN`         | sign-in    | e.g. `your-project.firebaseapp.com`                               |
| `VITE_FIREBASE_PROJECT_ID`          | sign-in    | Firebase project id                                               |
| `VITE_FIREBASE_STORAGE_BUCKET`      | sign-in    | Storage bucket                                                    |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | sign-in    | Messaging sender id                                               |
| `VITE_FIREBASE_APP_ID`              | sign-in    | Firebase app id                                                   |
| `VITE_FIREBASE_MEASUREMENT_ID`      | optional   | Enables Google Analytics only when set (and supported)            |
| `WEB3FORMS_ACCESS_KEY`              | contact    | Public Web3Forms form access key                                  |

On Vercel, define the same variables under Project Settings > Environment Variables.

## Scripts

| Script                         | What it does                                                           |
| ------------------------------ | ---------------------------------------------------------------------- |
| `npm run dev`                  | Start the Vite dev server                                              |
| `npm run build`                | Production build (also writes a gitignored `stats.html` bundle report) |
| `npm run preview`              | Preview the production build                                           |
| `npm run check-types`          | Type-check with `vue-tsc --noEmit`                                     |
| `npm run check-lint`           | ESLint without modifying files                                         |
| `npm run lint`                 | ESLint with `--fix`                                                    |
| `npm run check-format`         | Prettier check of `./src`                                              |
| `npm run format`               | Prettier write for `./src`                                             |
| `npm run check-test`           | Run the unit tests once (`vitest run`)                                 |
| `npm run check-tests-coverage` | Unit tests with v8 coverage (`coverage/`)                              |

## Testing

Unit tests are colocated: each `*.test.ts` sits next to the component or module it tests (for example
`src/components/Faq/Faq.test.ts` beside `Faq.vue`). They run with Vitest and happy-dom, and the shared setup
lives in `vitest.setup.ts` at the repository root (it registers the i18n plugin for every mounted component and resets the locale before each test). `src/App.test.ts` tests the root `App.vue` shell, so it sits next to it. Tests are type-checked by `vue-tsc` and excluded from coverage. Firebase and contact submissions are mocked, so the
tests need no network and no environment variables. They cover the auth and contact services, the forms, the
route guard, i18n (including `<html lang>`), the Pokedex filtering and details, the scroll-reveal directive, the
FAQ accordion, section titles, footer social links, the skip link, and checks that the page sections contain
no placeholder text.

## Project structure

The app uses a **layered (type-based) folder structure**. It suits a small-to-medium single-page app like this one
better than a feature-sliced layout, which adds overhead that only pays off in much larger codebases. Every layer is
a flat list: one unit per folder, with its test next to it, and no nested component folders.

```text
src/
  main.ts            app entry: creates the app, installs the router and i18n
  App.vue            root shell (skip link, router view, notification stack, floating controls) + App.test.ts
  assets/            images only
  styles/            global CSS (main.css: focus, buttons, motion rules)
  pages/             one folder per route: Home, MyPokedex, SignIn, SignUp, ForgotPassword, NotFound
  components/        one folder per component, flat (e.g. Navbar/, NavbarLinks/, Pokedex/, PokemonList/, Modal/)
  composables/       one folder per composable: useAuth/, useNotifications/, useSavedPokemon/, useSignOut/
  services/          one folder per external integration: auth/, contact/, firebase/, pokeapi/, savedPokemon/, tcgdex/
  directives/        one folder per directive: reveal/ (v-reveal scroll reveal)
  router/            routes, per-route document titles and the auth guard
  common/            code shared by every layer (no Vue components here)
    constants/       fixed values: Pokemon types/colours, page sizes, news articles, games, legal notices, UI values
    references/      external URLs: APIs (PokeAPI, TCGdex), YouTube, footer and social links
    translations/    vue-i18n setup (i18n.ts), locale switching (translation.ts), Vuelidate messages, locales/en|pl.json
    types/           all TypeScript types and interfaces, including component props (components.ts)
    utils/           pure helpers: Pokemon filtering/sorting, pagination, dates, focus trap, redirects, strings
```

Rules of thumb:

- **Pages** are route-level views only; they compose components. Forms such as `SignInForm` are components.
- **Components** never declare `interface`/`type` themselves: props and other shapes live in `common/types`.
  Reusable logic goes to `common/utils` and fixed values to `common/constants` or `common/references`.
- **Services** are the only place that talks to the network or Firebase.
- **Composables** are Vue's name for reusable functions that hold reactive state and lifecycle logic
  (`useAuth()`, `useSavedPokemon()`). They are the Vue 3 equivalent of React hooks: components call them
  instead of copying the same `ref`/`watch` code.
- Imports use the single `@/` alias (`@/common/utils/pokemon`, `@/components/Modal/Modal.vue`).

## Design notes

- **Poké Ball palette.** Colours are defined in `tailwind.config.js` under `pokeball`: red
  (`pokeball-red`, plus `-dark`, `-deep` and `-light` variants), white, a dark "band" grey and a button grey.
  The plain red is for decoration only. White text uses `pokeball-red-dark` (contrast about 5.6:1), and
  `pokeball-red-light` is the red accent on dark backgrounds. The ball emblem is an inline SVG in
  `components/Pokeball/Pokeball.vue`. The default `mono` variant uses `currentColor`, so each call site sets its
  colour; the `color` variant draws the classic two-colour ball (red top, white bottom, dark band and button ring)
  from the palette.
- **Section title.** Every section heading uses `components/SectionTitle`, which renders just the `h2` (optionally
  centred). Each section has exactly one `h2`; cards and sub-items use `h3`. The old CSS-drawn `.ball-dot` was
  removed because it rendered lopsided at small sizes.
- **Divider.** `components/PokeballDivider/PokeballDivider.vue` is a zero-height marker placed exactly on the border between
  two sections (under the hero and at the top of the footer). A thin red line and the ball are centred on that
  border and the marker has `z-10`. The earlier version was clipped because the ball was taller than its
  container and the following `relative` `main` painted over it. A zero-height marker needs no extra spacing, and
  the two-colour ball sits on a white disc with a dark ring, so it reads on light and dark surfaces.
- **Section rhythm.** Sections use `py-12 lg:py-20`, `max-w-screen-2xl px-4 lg:px-6 xl:px-8` (text sections use
  `max-w-screen-md`), and alternate between `theme-light` and white backgrounds (dark: `theme-dark` and a
  translucent `gray-800`) so neighbours are distinguishable. Cards use `.card`; buttons use `.btn-primary` and
  `.btn-light`.
- **FAQ animation.** Answers open and close with a CSS grid-row transition (`0fr` to `1fr`) plus opacity, and the
  chevron rotates. Collapsed answers get `visibility: hidden`, so they leave the tab order and the accessibility
  tree once the transition ends. The transition classes are all `motion-safe:`, so nothing animates with
  `prefers-reduced-motion: reduce`. Semantics: the button has `aria-expanded` and `aria-controls`, and the answer
  is a `region` labelled by its button.
- **Social links.** The footer lists Facebook, Instagram, X (Twitter), GitHub and Dribbble
  in a `<ul aria-label="Social media">`. These point to the platforms' **home pages**, not to
  Poképedia accounts, and their screen-reader labels say only the platform name plus "opens in a new tab". Each
  link is a 44px touch target, and the list wraps on narrow screens.
- **Motion is subtle and optional.** Sections fade in once as they scroll into view (`v-reveal`, about 0.5 s),
  cards and buttons lift slightly on hover, and the emblem wobbles on hover. With `prefers-reduced-motion: reduce`
  there are no transitions or animations and smooth scrolling is off. If `IntersectionObserver` is missing, content
  is simply shown.
- **Accessibility.** A "Skip to main content" link is the first focusable element and moves focus to
  `<main id="main-content" tabindex="-1">` (home, 404 and auth pages each have one `main` and one `h1`). Header
  navigation, `main` and footer are landmarks. The focus ring is Poké Ball red on light surfaces and a lighter red
  on dark ones (3:1 or better). Sign-in/up links in the navbar are real links (no button inside a link), the
  language menu (flag and language name) uses buttons: arrow keys, Home and End move between languages, Escape
  and Tab close it, and the current language is marked with `aria-current` and a check icon; decorative icons
  are `aria-hidden`, and `<html lang>` follows the active locale from the first render. Dark mode uses Tailwind's
  `class` strategy. This is a best-effort review, not a claim of WCAG conformance.
- **SEO basics.** `index.html` has a title, description, robots, theme-color and Open Graph / Twitter text tags.
  See "SEO" under known limitations for what needs a domain.
- Tailwind with the Flowbite plugin; Flowbite's JavaScript is used for modals.

## Tech stack

Vue 3.5, Vue Router 4.6, vue-i18n 11, Vite 7, TypeScript 5.9, Tailwind CSS 3.4 + Flowbite 1.8, Vuelidate 2,
Firebase 13 (Auth, Firestore, Analytics), Web3Forms, VueUse, Vitest 5 + Vue Test Utils + happy-dom.

## Firebase console setup (manual)

1. Create a Firebase project, register a web app and copy its config (Project settings > Your apps) into `.env.local`.
2. Authentication > Sign-in method: enable **Email/Password**.
3. Authentication > Settings > Authorized domains: make sure `localhost` and the production domain are listed.
4. Authentication > Templates: review the **Email address verification** and **Password reset** templates.
5. Create a Cloud Firestore database in the same project. Deploy the checked-in rules before enabling saved
   Pokemon: install the Firebase CLI, sign in with `firebase login`, then run
   `firebase deploy --only firestore:rules --project YOUR_PROJECT_ID` from the repository root. Review the
   rules before deployment; this command replaces the project's deployed Firestore rules.

If Google or Facebook sign-in was previously enabled, removing the buttons does not disable those providers in
Firebase. Before disabling them, plan how existing social-only users will regain access to their accounts and
saved Pokemon; creating a separate account does not automatically transfer their collection.

### SMS multi-factor authentication

The app offers optional SMS MFA enrollment in the account panel and a phone challenge during sign-in. The
following operator checklist is not confirmation that any project is configured or that integration has been
verified:

- Review Firebase Authentication with Identity Platform requirements and enable the appropriate multi-factor
  and SMS settings in the intended Firebase project. Confirm that the account's email is verified and that
  the SMS region policy permits the relevant destination.
- Check authorized domains and reCAPTCHA requirements for each deployment, and review billing and possible
  SMS charges. Review Google's processing of phone numbers for abuse prevention and the project's privacy
  notices and applicable consent requirements.
- The interface explains that phone numbers are shared with Google/Firebase for abuse prevention,
  that SMS charges may apply, and that losing phone access can prevent sign-in. It requires affirmative
  consent before **each** SMS send, including resends. This interface is not a persistent consent audit record.
- No factor removal, replacement or account recovery flow is provided by this change. Plan for loss of a phone
  before enrolling. Removing challenge support during rollback does not remove enrolled factors and may prevent
  enrolled users from signing in through the app; coordinate account access before rollback.

Once the prerequisites are independently configured, an authorized operator
should use suitable test accounts and phone numbers to check enrollment after email verification and enrolled-user
sign-in, including consent on every send, invalid and expired codes, and lost-phone messaging. Check keyboard and
screen-reader access to reCAPTCHA and its challenge in a real browser, including within the account panel.
Do not record phone numbers or verification codes in test evidence. Automated mocks do not verify real Firebase,
SMS delivery or reCAPTCHA accessibility.

Signed-in users can save or remove Pokemon from cards in the Pokedex and manage their collection in
the main page's right-side Pokédex panel. The application subscribes to
`users/{uid}/savedPokemon/{pokemonId}` and stores an empty document per saved species. The rules restrict reads
and writes to the authenticated owner, validate document IDs and reject extra fields; all other paths are denied.
The client clears the list on sign-out or account changes. Saving needs a configured Firebase web app, enabled
authentication, Firestore and deployed rules; this repository does not configure or deploy those services.
Browser Firebase configuration values are public, not credentials: access control is enforced by the rules.
If loading or updating fails, check connectivity, Firestore availability and the deployed rules.

To exercise the rules locally without a live Firebase project, install the Firebase CLI and a Java runtime
supported by your CLI version, then run `firebase emulators:exec --project demo-pokepedia --only auth,firestore "npx vitest run src/services/firebase/firestore.rules.test.ts"`.
The emulator test checks owner access, cross-user and signed-out denial, invalid documents and unrelated paths.
It is skipped in ordinary unit runs when the emulator host environment variables are absent.

How sign-up behaves: it creates the user, sets the display name to "First Last", sends a verification e-mail and
signs the user in. On full success the user is redirected home after 3 seconds. If only the name or the
verification e-mail fails, the account still exists: the form is replaced by an "account created" state with a
"Continue to home" link, a warning per failed step and, when needed, a "Resend verification email" button.
"Remember me" chooses local or session persistence. Signed-in users are redirected away from `/signin`,
`/signup` and `/forgotpassword`. Public pages render without waiting for Firebase; only guest-only and protected routes wait
for the initial auth state.

## Contact form (Web3Forms)

1. Create a form and access key at [Web3Forms](https://web3forms.com/) using the destination email address.
2. Set `WEB3FORMS_ACCESS_KEY` in `.env.local` and in the Vercel environment, then redeploy.
3. Submit the contact form and verify that the message arrives at the configured address.

The browser sends the visitor's email, subject and message directly to Web3Forms. The visitor's email is used
as the reply-to address. Web3Forms treats the access key as public; it is included in the client bundle.
`npm run dev` supports the contact form locally. Review spam protections, data retention and privacy
requirements before launch.

## Deployment and CI

The site is deployed on Vercel (`vercel.json` rewrites all paths to `index.html` for the SPA router).
GitHub Actions run on push and pull request to `master` on Ubuntu (Node 24, `npm ci`, no secrets needed):

- `build_check.yml` – `npm run build`
- `unit_tests.yml` – `npm run check-tests-coverage`
- `quality_check.yml` – `npm run check-format`, `npm run check-lint`, `npm run check-types`, and a separate
  `npm audit --audit-level=low` job that fails on known dependency vulnerabilities, including development dependencies

## Git hooks and commit messages

Husky installs the hooks on `npm ci` / `npm install` (`prepare` script):

- `pre-commit` runs `npm run check-format`, `npm run check-lint`, `npm run check-types` and `npm run check-test`.
- `commit-msg` runs commitlint with `@commitlint/config-conventional` (`commitlint.config.js`). Allowed types:
  `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `revert`; the header may be
  up to 200 characters, for example `feat: add type filter to the Pokedex`.

## Known limitations and roadmap

**Content**

- The Pokedex depends on PokeAPI: when it is offline, rate-limited or slow, the list and the details dialog show
  an error state with a **Retry** button. Names are humanized from PokeAPI slugs, so some differ from the official
  spelling (for example "Mr Mime"). The type filter and badges need 18 extra type requests on load; if they fail,
  search and pagination keep working. List artwork comes from `raw.githubusercontent.com` (PokeAPI sprites).
  Icons are Iconify icons fetched at runtime from the Iconify API, so they need a connection too.
- The Privacy Policy and Terms & Conditions have **not been published**. The footer and sign-up modals say so
  and point to the contact form. Real texts are needed before a public launch.
- PokeAPI descriptions and other API-provided data remain in English. `Trans.routeMiddleware` (locale in the URL)
  is unused.
- `components/Toast/Toast.vue` is unused and has a fixed id, so it cannot be shown twice.

**Authentication**

- Verified e-mail is required for SMS MFA enrollment but not ordinary sign-in; there is no profile page, change-password flow or protected page yet.
- Firebase App Check is not configured, and the provider setup above is manual.
- Open question: should partial sign-up success also redirect home automatically?
- Sign-up still asks users to tick "I accept the Terms and Conditions" even though no terms exist yet.

**Quality and tooling**

- No end-to-end tests: Playwright is not scaffolded. Accessibility and responsive checks were done by hand with
  headless Chrome, not automated. Coverage has no thresholds.
- `build` and `check-build` are duplicates, and `build` does not type-check.
- ESLint `vue/multi-word-component-names` is disabled project-wide (`Home`, `Navbar`, `Image`, …).

**SEO**

- The site is a client-rendered single-page app. Search engines and link previews that do not run JavaScript see
  only the static `index.html` title and description. There is no server-side rendering or prerendering.
- There is **no canonical URL, no `sitemap.xml` and no absolute `og:image`**, because no production domain is
  recorded anywhere in the repository. Add them once the domain is known (`og:image` also needs a real
  1200×630 image; only a 500-byte favicon exists today). `public/robots.txt` allows all crawlers and lists no
  sitemap.
- Each route sets `document.title`. All routes share the one `index.html` description.

**Dependencies**

- `npm audit --audit-level=low` checks all dependencies, including development dependencies.
- Scoped overrides upgrade `js-beautify`'s `glob` and `editorconfig` dependencies to address advisories; review
  their compatibility and remove the overrides when upstream supports patched versions.
