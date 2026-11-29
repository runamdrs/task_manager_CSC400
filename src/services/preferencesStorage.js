// Persists app-wide user preferences.

const PREFERENCES_STORAGE_KEY = 'smartprep-preferences';

export const FIRST_DAY_OPTIONS = ['sunday', 'monday'];
export const FONT_OPTIONS = [
  'default',
  'inter',
  'roboto',
  'open-sans',
  'merriweather',
  'poppins',
];

export const DEFAULT_PREFERENCES = {
  firstDayOfWeek: 'sunday',
  fontFamily: 'default',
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
      : DEFAULT_PREFERENCES.fontFamily;
    return { ...DEFAULT_PREFERENCES, firstDayOfWeek, fontFamily };
  } catch {
    return { ...DEFAULT_PREFERENCES };
  }
}

export function savePreferences(preferences) {
  localStorage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(preferences));
}
