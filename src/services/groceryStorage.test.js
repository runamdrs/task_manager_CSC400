import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CUSTOM_GROCERIES_STORAGE_KEY,
  loadCustomGroceries,
  saveCustomGroceries,
} from './groceryStorage.js';

// Minimal in-memory stand-in for the browser's localStorage.
function createStorage() {
  const data = new Map();
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  };
}

describe('custom grocery storage', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', createStorage());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts empty and round-trips saved items', () => {
    expect(loadCustomGroceries()).toEqual([]);
    const items = [{ id: 'c1', name: 'Milk', quantity: '1 gal', createdAt: '2026-11-01T00:00:00.000Z' }];
    saveCustomGroceries(items);
    expect(loadCustomGroceries()).toEqual(items);
  });

  it('ignores corrupt data and malformed entries', () => {
    localStorage.setItem(CUSTOM_GROCERIES_STORAGE_KEY, 'not json');
    expect(loadCustomGroceries()).toEqual([]);

    localStorage.setItem(
      CUSTOM_GROCERIES_STORAGE_KEY,
      JSON.stringify([{ id: 'c1', name: 'Eggs', quantity: '' }, { id: 'c2', name: '  ' }, null])
    );
    expect(loadCustomGroceries()).toEqual([{ id: 'c1', name: 'Eggs', quantity: '' }]);
  });
});
