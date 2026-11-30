import { useTranslation } from '../i18n/useTranslation.js';
import { FONT_OPTIONS } from '../services/preferencesStorage.js';

// Settings page: language, font, light/dark theme and first day of the week.
// Controlled by App.jsx, which owns the values, saves them (languageStorage.js
// and preferencesStorage.js) and passes back any save error to show here.
//
// Option labels are English and passed through t() when rendered. The values
// must match FIRST_DAY_OPTIONS/THEME_OPTIONS in preferencesStorage.js and
// SUPPORTED_LANGUAGES in i18n/translations.js: an unknown language is refused
// on save, and an unknown preference is reset to its default on the next load.

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'de', label: 'German' },
];

const FIRST_DAY_OPTIONS = [
  { value: 'monday', label: 'Monday' },
  { value: 'sunday', label: 'Sunday' },
];

const FONT_LABELS = {
  default: 'Default (Open Sans)',
  inter: 'Inter',
  roboto: 'Roboto',
  merriweather: 'Merriweather',
  poppins: 'Poppins',
};

const THEME_OPTIONS = [
  { value: 'light', label: 'Light mode' },
  { value: 'dark', label: 'Dark mode' },
];

// Shared outline-style SVG wrapper for the small icons below.
function Icon({ children, size = 20 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function CalendarIcon(props) {
  return (
    <Icon {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </Icon>
  );
}

function GlobeIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
    </Icon>
  );
}

function TypeIcon(props) {
  return (
    <Icon {...props}>
      <path d="M4 7V5h16v2M9 19h6M12 5v14" />
    </Icon>
  );
}

function PaletteIcon(props) {
  return (
    <Icon {...props}>
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.7-.8 1.7-1.7 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.8-1.7 1.7-1.7H16a5 5 0 0 0 5-5c0-4-4-7.2-9-7.2Z" />
      <circle cx="7.5" cy="11" r="1" />
      <circle cx="10" cy="7.5" r="1" />
      <circle cx="14.5" cy="7.5" r="1" />
    </Icon>
  );
}

function SunIcon(props) {
  return (
    <Icon {...props}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </Icon>
  );
}

function MoonIcon(props) {
  return (
    <Icon {...props}>
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
    </Icon>
  );
}

const THEME_ICONS = {
  light: SunIcon,
  dark: MoonIcon,
};

function SettingsPage({
  language,
  languageError,
  onLanguageChange,
  fontFamily,
  onFontFamilyChange,
  theme,
  onThemeChange,
  preferenceError,
  firstDayOfWeek,
  onFirstDayOfWeekChange,
}) {
  const { t } = useTranslation();

  return (
    <div className="app settings-page">
      <header className="settings-header">
        <h1 className="settings-title">{t('Settings')}</h1>
        <p className="settings-subtitle">
          {t('Choose your language, theme, and calendar preferences.')}
        </p>
      </header>

      <section className="settings-card" aria-labelledby="settings-preferences-heading">
        <div className="settings-card-header">
          <span className="settings-card-icon">
            <CalendarIcon />
          </span>
          <div>
            <h2 id="settings-preferences-heading" className="settings-card-title">
              {t('Preferences')}
            </h2>
            <p className="settings-card-subtitle">
              {t('Customize your language, appearance, and calendar preferences.')}
            </p>
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row-main">
            <span className="settings-row-icon"><GlobeIcon /></span>
            <div className="settings-row-copy">
              <label className="settings-row-label" htmlFor="language-preference">
                {t('Language')}
              </label>
              <p className="settings-row-description">
                {t('Choose the language used throughout SmartPrep.')}
              </p>
            </div>
          </div>
          <select
            id="language-preference"
            className="settings-select"
            value={language}
            onChange={(event) => onLanguageChange(event.target.value)}
          >
            {LANGUAGE_OPTIONS.map(({ value, label }) => (
              <option key={value} value={value}>{t(label)}</option>
            ))}
          </select>
        </div>

        <div className="settings-row">
          <div className="settings-row-main">
            <span className="settings-row-icon"><TypeIcon /></span>
            <div className="settings-row-copy">
              <label className="settings-row-label" htmlFor="font-preference">
                {t('Font')}
              </label>
              <p className="settings-row-description">
                {t('Pick the typeface used across the app.')}
              </p>
            </div>
          </div>
          <select
            id="font-preference"
            className="settings-select"
            value={fontFamily}
            onChange={(event) => onFontFamilyChange(event.target.value)}
          >
            {FONT_OPTIONS.map((value) => (
              <option key={value} value={value}>{t(FONT_LABELS[value])}</option>
            ))}
          </select>
        </div>

        <div className="settings-row">
          <div className="settings-row-main">
            <span className="settings-row-icon"><PaletteIcon /></span>
            <div className="settings-row-copy">
              <p id="theme-label" className="settings-row-label">
                {t('Appearance')}
              </p>
              <p id="theme-description" className="settings-row-description">
                {t('Choose light or dark mode for SmartPrep.')}
              </p>
            </div>
          </div>
          {/* Real radio inputs styled as a segmented toggle, so keyboard and
              screen-reader behavior come for free. */}
          <div
            className="settings-segmented"
            role="radiogroup"
            aria-labelledby="theme-label"
            aria-describedby="theme-description"
          >
            {THEME_OPTIONS.map(({ value, label }) => {
              const ThemeIcon = THEME_ICONS[value];
              return (
                <label key={value} className="settings-segment">
                  <input
                    type="radio"
                    name="theme"
                    value={value}
                    checked={theme === value}
                    onChange={() => onThemeChange(value)}
                  />
                  <span>
                    <ThemeIcon size={16} />
                    {t(label)}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row-main">
            <span className="settings-row-icon"><CalendarIcon /></span>
            <div className="settings-row-copy">
              <p id="first-day-label" className="settings-row-label">
                {t('First day of the week')}
              </p>
              <p id="first-day-description" className="settings-row-description">
                {t('Used across your meal planner and weekly summaries.')}
              </p>
            </div>
          </div>
          <div
            className="settings-segmented"
            role="radiogroup"
            aria-labelledby="first-day-label"
            aria-describedby="first-day-description"
          >
            {FIRST_DAY_OPTIONS.map(({ value, label }) => (
              <label key={value} className="settings-segment">
                <input
                  type="radio"
                  name="first-day-of-week"
                  value={value}
                  checked={firstDayOfWeek === value}
                  onChange={() => onFirstDayOfWeekChange(value)}
                />
                <span>{t(label)}</span>
              </label>
            ))}
          </div>
        </div>
        {languageError && (
          <p className="mp-error" role="alert">
            {t('Language preference could not be saved: {error}', { error: languageError })}
          </p>
        )}
        {preferenceError && (
          <p className="mp-error" role="alert">
            {t('Preference could not be saved: {error}', { error: preferenceError })}
          </p>
        )}
      </section>
    </div>
  );
}

export default SettingsPage;
