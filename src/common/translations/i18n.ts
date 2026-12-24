import { createI18n } from 'vue-i18n';

import en from '@/common/translations/locales/en.json';
import pl from '@/common/translations/locales/pl.json';

export const polishPluralRule = (choice: number, choicesLength: number): number => {
  const count = Math.abs(choice);
  const lastDigit = count % 10;
  const lastTwoDigits = count % 100;
  let index = 2;

  if (count === 1) {
    index = 0;
  } else if (lastDigit >= 2 && lastDigit <= 4 && (lastTwoDigits < 12 || lastTwoDigits > 14)) {
    index = 1;
  }

  return Math.min(index, choicesLength - 1);
};

export default createI18n({
  locale: import.meta.env.VITE_DEFAULT_LOCALE || 'en',
  fallbackLocale: import.meta.env.VITE_FALLBACK_LOCALE || 'en',
  legacy: false,
  globalInjection: true,
  messages: { en, pl },
  pluralRules: { pl: polishPluralRule },
});
