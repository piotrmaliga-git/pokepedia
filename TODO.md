# Full-stack Poképedia to-do list

The app supports Firebase email/password authentication, a "My Pokédex" view,
and saving Pokemon IDs to Firestore. Pokemon details still come from PokeAPI;
only each user's saved IDs are stored in Firestore. Firebase configuration,
deployment and live verification are still needed.

## Copilot: repository work

- [ ] Implement proper architecture in the `src` folder.

## Your attention: service setup, decisions and live verification

- [ ] Create or select a Firebase project, register a web app and create a
      Firestore database in the chosen region.
- [ ] Enable Email/Password in Firebase Authentication. Review the email
      verification and password-reset templates and authorize localhost and the
      production domain.
- [ ] Decide whether email verification should be required before saving
      Pokemon. The current app sends a verification email but does not enforce
      verification in the Firestore rules.
- [ ] If Google or Facebook sign-in was previously enabled, plan access for
      existing social-only users before disabling those providers.
- [ ] Add the Firebase web app configuration to `.env.local` for local use and
      to the Vercel project's environment variables, then redeploy. See
      `.env.example` and the README; never put service-account keys or other
      secrets in `VITE_*` variables.
- [ ] Review and approve deployment of the checked-in Firestore rules to the
      selected project. Copilot can help deploy them with authorized access.
- [ ] After setup, verify account creation, email/password sign-in, sign-out,
      verification and password reset on the deployed site.
- [ ] Verify saving and removing Pokemon and persistence after signing out
      and in. With two test accounts, verify that neither account can read or
      change the other's saved Pokemon and that signed-out access is denied.
      Copilot can help with authorized testing.
- [ ] Configure the contact form's EmailJS template to send messages to
      `piotr.maliga.work@gmail.com`, and verify delivery.
- [ ] Provide and publish the privacy policy and terms.
- [ ] Review Firebase and EmailJS requirements, TCGdex usage terms, and service usage
      limits and costs.
