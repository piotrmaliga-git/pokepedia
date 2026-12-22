import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import i18n from '@/i18n';
import Tr from '@/i18n/translation';

const setBrowserLanguage = (language: string) => {
  vi.spyOn(window.navigator, 'language', 'get').mockReturnValue(language);
};

describe('translation helpers', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_DEFAULT_LOCALE', 'en');
    vi.stubEnv('VITE_SUPPORTED_LOCALES', 'en,pl');
    localStorage.clear();
    i18n.global.locale.value = 'en';
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  describe('isLocaleSupported', () => {
    it('accepts configured locales only', () => {
      expect(Tr.isLocaleSupported('en')).toBe(true);
      expect(Tr.isLocaleSupported('pl')).toBe(true);
      expect(Tr.isLocaleSupported('de')).toBe(false);
      expect(Tr.isLocaleSupported('en-US')).toBe(false);
    });
  });

  describe('getUserLocale', () => {
    it('returns the browser language and its region-less variant', () => {
      setBrowserLanguage('pl-PL');

      expect(Tr.getUserLocale()).toEqual({ locale: 'pl-PL', localeNoRegion: 'pl' });
    });

    it('falls back to the default locale when the browser has no language', () => {
      setBrowserLanguage('');

      expect(Tr.getUserLocale()).toEqual({ locale: 'en', localeNoRegion: 'en' });
    });
  });

  describe('guessDefaultLocale', () => {
    it('prefers a persisted supported locale', () => {
      localStorage.setItem('user-locale', 'pl');
      setBrowserLanguage('en-US');

      expect(Tr.guessDefaultLocale()).toBe('pl');
    });

    it('ignores a persisted unsupported locale', () => {
      localStorage.setItem('user-locale', 'de');
      setBrowserLanguage('pl');

      expect(Tr.guessDefaultLocale()).toBe('pl');
    });

    it('uses the exact browser locale when supported', () => {
      setBrowserLanguage('pl');

      expect(Tr.guessDefaultLocale()).toBe('pl');
    });

    it('uses the browser locale without region when supported', () => {
      setBrowserLanguage('pl-PL');

      expect(Tr.guessDefaultLocale()).toBe('pl');
    });

    it('falls back to the default locale for unsupported languages', () => {
      setBrowserLanguage('de-DE');

      expect(Tr.guessDefaultLocale()).toBe('en');
    });
  });

  describe('currentLocale', () => {
    it('sets <html lang> from the initial locale, not only on manual switch', () => {
      Tr.currentLocale = 'pl';

      expect(i18n.global.locale.value).toBe('pl');
      expect(document.documentElement.getAttribute('lang')).toBe('pl');
    });
  });

  describe('switchLanguage', () => {
    it('updates the i18n locale, the html lang attribute and localStorage', async () => {
      await Tr.switchLanguage('pl');

      expect(i18n.global.locale.value).toBe('pl');
      expect(document.querySelector('html')?.getAttribute('lang')).toBe('pl');
      expect(localStorage.getItem('user-locale')).toBe('pl');
    });
  });
});
