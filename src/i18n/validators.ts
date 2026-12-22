import {
  createI18nMessage,
  email as baseEmail,
  minLength as baseMinLength,
  required as baseRequired,
  sameAs as baseSameAs,
} from '@vuelidate/validators';

import i18n from '@/i18n';

const withI18nMessage = createI18nMessage({ t: i18n.global.t.bind(i18n.global) });

export const required = withI18nMessage(baseRequired);
export const email = withI18nMessage(baseEmail);
export const minLength = withI18nMessage(baseMinLength, { withArguments: true });
export const sameAs = withI18nMessage(baseSameAs, { withArguments: true });
