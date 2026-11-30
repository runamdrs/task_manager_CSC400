import { useCallback, useEffect, useMemo } from 'react';
import { LanguageContext } from './languageContext.js';
import { LOCALES, translate } from './translations.js';

// Provides `{ language, t }` to every component through LanguageContext.
// App.jsx owns the language state and wraps the whole app in this provider;
// components read it with useTranslation().
//
// The context object lives in languageContext.js rather than here so this
// file exports only a component (keeps React Fast Refresh working).

export function LanguageProvider({ language, children }) {
  const t = useCallback(
    (key, values) => translate(language, key, values),
    [language]
  );
  // Memoized so consumers re-render only when the language actually changes.
  const context = useMemo(() => ({ language, t }), [language, t]);

  // Keeps <html lang> in sync for screen readers and browser spell-checking.
  useEffect(() => {
    document.documentElement.lang = LOCALES[language] ?? LOCALES.en;
  }, [language]);

  return (
    <LanguageContext.Provider value={context}>
      {children}
    </LanguageContext.Provider>
  );
}
