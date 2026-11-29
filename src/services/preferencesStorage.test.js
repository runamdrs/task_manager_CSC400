import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadPreferences, savePreferences } from './preferencesStorage.js';

// Minimal in-memory stand-in for the browser's localStorage.
function createStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

describe('preferencesStorage', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('defaults to a Sunday start for a new user', () => {
    expect(loadPreferences()).toEqual({
      firstDayOfWeek: 'sunday',
      fontFamily: 'default',
    });
  });

  it('round-trips the saved first day of the week', () => {
    savePreferences({ firstDayOfWeek: 'monday' });
    expect(loadPreferences().firstDayOfWeek).toBe('monday');
  });

  it.each(['default', 'inter', 'roboto', 'open-sans', 'merriweather', 'poppins'])(
    'round-trips the %s font preference',
    (fontFamily) => {
      savePreferences({ firstDayOfWeek: 'monday', fontFamily });
      expect(loadPreferences()).toEqual({ firstDayOfWeek: 'monday', fontFamily });
    }
  );

  it('falls back to defaults for invalid or corrupted data', () => {
    localStorage.setItem(
      'smartprep-preferences',
      JSON.stringify({ firstDayOfWeek: 'friday', fontFamily: 'comic-sans' })
    );
    expect(loadPreferences()).toEqual({
      firstDayOfWeek: 'sunday',
      fontFamily: 'default',
    });

    localStorage.setItem('smartprep-preferences', '{not json');
    expect(loadPreferences()).toEqual({
      firstDayOfWeek: 'sunday',
      fontFamily: 'default',
    });
  });
});
