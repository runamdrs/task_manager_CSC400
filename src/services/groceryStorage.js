// Persists grocery purchase status and the user's own custom items. Items that
// come from planned meals are derived from meals and recipes (see
// src/selectors/grocery.js), so they are never stored and cannot become
// orphaned or duplicated.
//
// Provisional: the record format still needs to be confirmed with the Grocery
// List owner. See SMARTPREP_FUTURE_FEATURES.md.

const PURCHASES_STORAGE_KEY = 'smartprep-grocery-purchases';

// Key format: `<Monday YYYY-MM-DD>|<item key>`, where the item key is the
// normalized ingredient name or `custom:<id>`. Checkmarks are therefore per
// week: buying an item this week does not mark it bought next week.
export function getPurchaseKey(weekStart, itemKey) {
  return `${weekStart}|${itemKey}`;
}

// Invalid records are dropped one by one on load, so a single bad entry does
// not wipe every checkmark.
function isValidRecord(record) {
  return Boolean(
    record &&
    typeof record === 'object' &&
    record.totals &&
    typeof record.totals === 'object' &&
    Object.values(record.totals).every((amount) => amount === null || Number.isFinite(amount)) &&
    typeof record.purchasedAt === 'string'
  );
}

/**
 * Returns `{ [purchaseKey]: { totals, quantity, purchasedAt } }`. `totals` is
 * the requirement that was covered when the item was marked purchased.
 */
export function loadGroceryPurchases() {
  try {
    const stored = JSON.parse(localStorage.getItem(PURCHASES_STORAGE_KEY) ?? '{}');
    if (!stored || typeof stored !== 'object' || Array.isArray(stored)) return {};
    return Object.fromEntries(
      Object.entries(stored).filter(([, record]) => isValidRecord(record))
    );
  } catch {
    return {};
  }
}

export function saveGroceryPurchases(purchases) {
  localStorage.setItem(PURCHASES_STORAGE_KEY, JSON.stringify(purchases));
}

// Items the user adds to the grocery list themselves. Unlike meal-derived
// items these are stored, and they stay on every week's list until deleted.
export const CUSTOM_GROCERIES_STORAGE_KEY = 'smartprep-custom-groceries';

function isValidCustomItem(item) {
  return Boolean(
    item &&
    typeof item === 'object' &&
    typeof item.id === 'string' &&
    item.id &&
    typeof item.name === 'string' &&
    item.name.trim() &&
    typeof item.quantity === 'string'
  );
}

/** Returns `[{ id, name, quantity, createdAt }]`, skipping malformed entries. */
export function loadCustomGroceries() {
  try {
    const stored = JSON.parse(localStorage.getItem(CUSTOM_GROCERIES_STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter(isValidCustomItem) : [];
  } catch {
    return [];
  }
}

export function saveCustomGroceries(items) {
  localStorage.setItem(CUSTOM_GROCERIES_STORAGE_KEY, JSON.stringify(items));
}

// The `custom:` prefix keeps a custom item's key from colliding with a
// meal-derived ingredient of the same name.
export function getCustomItemKey(id) {
  return `custom:${id}`;
}
