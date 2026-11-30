// The React context behind useTranslation(). The default value (English,
// `t` returns the key unchanged) applies to components rendered outside a
// LanguageProvider, such as in unit tests.
import { createContext } from 'react';

export const LanguageContext = createContext({
  language: 'en',
  t: (key) => key,
});
