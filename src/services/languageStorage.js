// Persists the chosen UI language code ('en', 'es' or 'de') as a plain string,
// not JSON. Separate from preferencesStorage.js, with its own save error on
// the Settings page. Used by App.jsx to feed the LanguageProvider.
import { SUPPORTED_LANGUAGES } from '../i18n/translations.js';

const LANGUAGE_STORAGE_KEY = 'smartprep-language';

// Falls back to English for missing or unknown values, and when localStorage
// itself is unavailable (e.g. blocked by browser privacy settings).
export function loadLanguage() {
  try {
    const language = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    return SUPPORTED_LANGUAGES.includes(language) ? language : 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguage(language) {
  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new Error('Unsupported language preference.');
  }
  localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
}
