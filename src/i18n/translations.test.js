import { describe, expect, it } from 'vitest';
import { GROCERY_CATEGORIES } from '../utils/ingredientCategories.js';
import { translate } from './translations.js';

describe('translations', () => {
  it('provides Spanish and German interface text', () => {
    expect(translate('es', 'Settings')).toBe('Configuración');
    expect(translate('de', 'Settings')).toBe('Einstellungen');
    expect(translate('es', 'Font')).toBe('Fuente');
    expect(translate('de', 'Font')).toBe('Schriftart');
    expect(translate('es', 'Choose file')).toBe('Elegir archivo');
    expect(translate('de', 'Choose file')).toBe('Datei auswählen');
    expect(translate('es', 'No file selected')).toBe('Ningún archivo seleccionado');
    expect(translate('de', 'No file selected')).toBe('Keine Datei ausgewählt');
  });

  it('keeps English as the default and falls back for untranslated text', () => {
    expect(translate('en', 'Meal Planner')).toBe('Meal Planner');
    expect(translate('es', 'A user-created recipe')).toBe('A user-created recipe');
  });

  it('interpolates dynamic labels without changing custom content', () => {
    expect(translate('es', '“{name}” will be removed from your weekly plan.', {
      name: 'Mi receta',
    })).toBe('“Mi receta” se quitará de tu plan semanal.');
  });

  it('translates every grocery aisle category', () => {
    GROCERY_CATEGORIES.forEach((category) => {
      expect(translate('es', category)).not.toBe(category);
      expect(translate('de', category)).not.toBe(category);
    });
    expect(translate('es', 'Produce')).toBe('Frutas y verduras');
    expect(translate('de', 'Dairy & Eggs')).toBe('Milchprodukte & Eier');
  });

  it('interpolates the grocery category summary label', () => {
    expect(translate('es', '{category}, {purchased} of {total} purchased', {
      category: 'Frutas y verduras',
      purchased: 2,
      total: 5,
    })).toBe('Frutas y verduras, 2 de 5 comprados');
  });

  it('translates the recipe-selection flow in every supported language', () => {
    expect(translate('es', 'Select recipe')).toBe('Elegir receta');
    expect(translate('de', 'Select recipe')).toBe('Rezept auswählen');
    expect(translate('es', 'Cancel selection')).toBe('Cancelar selección');
    expect(translate('de', 'Cancel selection')).toBe('Auswahl abbrechen');
  });
});
