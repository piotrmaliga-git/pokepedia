import i18n from './i18n';
import { LOCALE_STORAGE_KEY } from '@/common/constants/locales';
import type { UserLocale } from '@/common/types/translation';

const Trans = {
  get defaultLocale(): string {
    return (import.meta.env.VITE_DEFAULT_LOCALE as string | undefined) || 'en';
  },

  get supportedLocales(): string[] {
    return ((import.meta.env.VITE_SUPPORTED_LOCALES as string | undefined) || 'en,pl').split(',');
  },

  set currentLocale(newLocale: string) {
    i18n.global.locale.value = newLocale as typeof i18n.global.locale.value;
    document.documentElement.setAttribute('lang', newLocale);
  },

  async switchLanguage(newLocale: string): Promise<void> {
    Trans.currentLocale = newLocale;
    localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
  },

  isLocaleSupported(locale: string): boolean {
    return Trans.supportedLocales.includes(locale);
  },

  getUserLocale(): UserLocale {
    const locale = window.navigator.language || Trans.defaultLocale;

    return {
      locale: locale,
      localeNoRegion: locale.split('-')[0],
    };
  },

  getPersistedLocale(): string | null {
    const persistedLocale = localStorage.getItem(LOCALE_STORAGE_KEY);

    if (persistedLocale && Trans.isLocaleSupported(persistedLocale)) {
      return persistedLocale;
    } else {
      return null;
    }
  },

  guessDefaultLocale(): string {
    const userPersistedLocale = Trans.getPersistedLocale();
    if (userPersistedLocale) {
      return userPersistedLocale;
    }

    const userPreferredLocale = Trans.getUserLocale();

    if (Trans.isLocaleSupported(userPreferredLocale.locale)) {
      return userPreferredLocale.locale;
    }

    if (Trans.isLocaleSupported(userPreferredLocale.localeNoRegion)) {
      return userPreferredLocale.localeNoRegion;
    }

    return Trans.defaultLocale;
  },

  async routeMiddleware(to: any, _from: any, next: any): Promise<void> {
    const paramLocale = to.params.locale;

    if (!Trans.isLocaleSupported(paramLocale)) {
      return next(Trans.guessDefaultLocale());
    }

    await Trans.switchLanguage(paramLocale);

    return next();
  },
};

export default Trans;
