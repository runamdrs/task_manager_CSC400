import { useContext } from 'react';
import { LanguageContext } from './languageContext.js';

/**
 * Returns `{ language, t }`. `t(key, values)` translates English UI text into
 * the current language, e.g. t('Edit {name}', { name: item.name }).
 */
export function useTranslation() {
  return useContext(LanguageContext);
}
