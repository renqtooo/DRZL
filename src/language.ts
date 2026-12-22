import { english } from './english';

export type Language = 'it' | 'en';
export const languageNames: Record<Language, string> = { it: 'Italiano', en: 'English' };

let currentLanguage: Language = 'it';

export function getLanguage() {
  return currentLanguage;
}

export function setLanguage(language: Language) {
  currentLanguage = language;
}

export function languageForDevice(tag?: string): Language {
  return tag?.toLowerCase().split(/[-_]/)[0] === 'it' ? 'it' : 'en';
}

export function formatLocale() {
  return currentLanguage === 'it' ? 'it-IT' : 'en-GB';
}

export function t(italian: string, ...values: (string | number)[]) {
  const message = currentLanguage === 'en' && Object.hasOwn(english, italian) ? english[italian]! : italian;
  return values.length ? message.replace(/\{(\d+)\}/g, (token, index) => String(values[Number(index)] ?? token)) : message;
}
