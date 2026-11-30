// Persists app-wide user preferences, edited on the Settings page and applied
// in App.jsx (theme via data-theme, font via data-font-family, first day via
// utils/dates.js). Language is stored separately in languageStorage.js.
//
// Stored as one JSON object: { firstDayOfWeek, fontFamily, theme }. Each value
// is validated on its own, so one bad field does not reset the others.

const PREFERENCES_STORAGE_KEY = 'smartprep-preferences';

export const FIRST_DAY_OPTIONS = ['sunday', 'monday'];
// 'default' is Open Sans. The old separate 'open-sans' choice is read as
// 'default', so anyone who picked it keeps the same font.
export const FONT_OPTIONS = [
  'default',
  'inter',
  'roboto',
  'merriweather',
  'poppins',
];
export const THEME_OPTIONS = ['light', 'dark'];

export const DEFAULT_PREFERENCES = {
  firstDayOfWeek: 'sunday',
  fontFamily: 'default',
  theme: 'light',
};

/** Returns saved preferences, falling back to defaults for missing or invalid values. */
export function loadPreferences() {
  try {
    const stored = JSON.parse(localStorage.getItem(PREFERENCES_STORAGE_KEY) ?? '{}');
    const firstDayOfWeek = FIRST_DAY_OPTIONS.includes(stored?.firstDayOfWeek)
      ? stored.firstDayOfWeek
      : DEFAULT_PREFERENCES.firstDayOfWeek;
    const fontFamily = FONT_OPTIONS.includes(stored?.fontFamily)
      ? stored.fontFamily
      : DEFAULT_PREFERENCES.fontFamily; // includes the legacy 'open-sans'
    const theme = THEME_OPTIONS.includes(stored?.theme)
      ? stored.theme
      : DEFAULT_PREFERENCES.theme;
    return { ...DEFAULT_PREFERENCES, firstDayOfWeek, fontFamily, theme };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(preferences) {
  localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
}
