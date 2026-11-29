import { useTranslation } from '../i18n/useTranslation.js';
import { FONT_OPTIONS } from '../services/preferencesStorage.js';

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
  default: 'Default',
  inter: 'Inter',
  roboto: 'Roboto',
  'open-sans': 'Open Sans',
  merriweather: 'Merriweather',
  poppins: 'Poppins',
};

const THEME_OPTIONS = [
  { value: 'light', label: 'Light mode' },
  { value: 'dark', label: 'Dark mode' },
];

function CalendarIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </svg>
  );
}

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
          <label className="settings-row-label" htmlFor="language-preference">
            {t('Language')}
          </label>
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
          <label className="settings-row-label" htmlFor="font-preference">
            {t('Font')}
          </label>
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
          <div className="settings-row-copy">
            <p id="theme-label" className="settings-row-label">
              {t('Appearance')}
            </p>
            <p id="theme-description" className="settings-row-description">
              {t('Choose light or dark mode for SmartPrep.')}
            </p>
          </div>
          <div
            className="settings-segmented"
            role="radiogroup"
            aria-labelledby="theme-label"
            aria-describedby="theme-description"
          >
            {THEME_OPTIONS.map(({ value, label }) => (
              <label key={value} className="settings-segment">
                <input
                  type="radio"
                  name="theme"
                  value={value}
                  checked={theme === value}
                  onChange={() => onThemeChange(value)}
                />
                <span>{t(label)}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="settings-row">
          <div className="settings-row-copy">
            <p id="first-day-label" className="settings-row-label">
              {t('First day of the week')}
            </p>
            <p id="first-day-description" className="settings-row-description">
              {t('Used across your meal planner and weekly summaries.')}
            </p>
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
