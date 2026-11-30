// Parses the number at the start of a free-text ingredient quantity ("1 1/2
// cups", "½ cup", "2.5 tbsp") and scales it for a different serving count.
// Used by recipe scaling (RecipeDetail, recipeMeal), grocery quantity
// consolidation (ingredientQuantities) and the calorie estimator.

// Single-character fractions that recipes pasted from the web often contain.
const UNICODE_FRACTION_VALUES = new Map([
  ['½', 1 / 2],
  ['⅓', 1 / 3],
  ['⅔', 2 / 3],
  ['¼', 1 / 4],
  ['¾', 3 / 4],
  ['⅕', 1 / 5],
  ['⅖', 2 / 5],
  ['⅗', 3 / 5],
  ['⅘', 4 / 5],
  ['⅙', 1 / 6],
  ['⅚', 5 / 6],
  ['⅛', 1 / 8],
  ['⅜', 3 / 8],
  ['⅝', 5 / 8],
  ['⅞', 7 / 8],
  ['⅑', 1 / 9],
  ['⅒', 1 / 10],
  ['⅐', 1 / 7],
]);
const UNICODE_FRACTIONS = [...UNICODE_FRACTION_VALUES.keys()].join('');
// Group 1 is the leading number, tried in this order: an optional whole number
// followed by a fraction ("1 1/2", "1½", "3/4", "½"), or a plain integer or
// decimal ("2", "1.5"). Group 2 is everything after it (the unit suffix), kept
// verbatim. No minus sign is accepted, so "-1 cup" does not parse.
const QUANTITY_PATTERN = new RegExp(
  `^((?:\\d+\\s*)?(?:\\d+\\s*\\/\\s*\\d+|[${UNICODE_FRACTIONS}])|\\d+\\s*\\/\\s*\\d+|\\d+(?:\\.\\d+)?)(.*)$`
);
// Splits a mixed number ("1 1/2", "1½") into its whole part and fraction part.
const MIXED_QUANTITY_PATTERN = new RegExp(
  `^(\\d+)\\s*(\\d+\\s*\\/\\s*\\d+|[${UNICODE_FRACTIONS}])$`
);

// Kitchen-friendly fractions that scaled amounts snap to, so 0.333 shows as
// "1/3" instead of a long decimal.
const SCALE_FRACTIONS = [
  { value: 1 / 8, label: '1/8' },
  { value: 1 / 6, label: '1/6' },
  { value: 1 / 4, label: '1/4' },
  { value: 1 / 3, label: '1/3' },
  { value: 3 / 8, label: '3/8' },
  { value: 1 / 2, label: '1/2' },
  { value: 5 / 8, label: '5/8' },
  { value: 2 / 3, label: '2/3' },
  { value: 3 / 4, label: '3/4' },
  { value: 7 / 8, label: '7/8' },
];

function parseFraction(text) {
  const unicodeFraction = UNICODE_FRACTION_VALUES.get(text);
  if (unicodeFraction !== undefined) return unicodeFraction;

  const parts = text.replace(/\s/g, '').split('/');
  if (parts.length !== 2) return null;

  const numerator = Number(parts[0]);
  const denominator = Number(parts[1]);
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return null;
  }

  return numerator / denominator;
}

function parseNumericAmount(text) {
  const mixed = text.match(MIXED_QUANTITY_PATTERN);
  if (mixed) {
    const fraction = parseFraction(mixed[2]);
    return fraction === null ? null : Number(mixed[1]) + fraction;
  }

  if (text.includes('/')) return parseFraction(text);

  const unicodeFraction = UNICODE_FRACTION_VALUES.get(text);
  if (unicodeFraction !== undefined) return unicodeFraction;

  const amount = Number(text);
  return Number.isFinite(amount) ? amount : null;
}

/**
 * Parses a leading ingredient quantity while preserving its exact unit suffix.
 * Returns `{ amount, suffix }` (e.g. "2 cups" -> { amount: 2, suffix: ' cups' }),
 * or null when the text does not start with a usable number.
 */
export function parseQuantity(text) {
  if (typeof text !== 'string') return null;

  const match = text.match(QUANTITY_PATTERN);
  if (!match) return null;

  const amount = parseNumericAmount(match[1].trim());
  if (amount === null || !Number.isFinite(amount)) return null;

  return { amount, suffix: match[2] };
}

// Shows the amount as a whole number plus a common fraction when it is within
// 0.02 of one; otherwise falls back to at most two decimals.
function formatScaledAmount(amount) {
  const whole = Math.floor(amount);
  const fraction = amount - whole;
  const nearestFraction = SCALE_FRACTIONS.find(
    ({ value }) => Math.abs(fraction - value) < 0.02
  );

  if (!nearestFraction) return Number(amount.toFixed(2)).toString();
  if (whole === 0) return nearestFraction.label;
  return `${whole} ${nearestFraction.label}`;
}

// Unit words whose singular/plural form should follow the scaled amount.
// Abbreviations (tbsp, g, oz, lb) read the same either way and aren't listed.
const UNIT_PLURALS = new Map([
  ['cup', 'cups'],
  ['clove', 'cloves'],
  ['can', 'cans'],
  ['slice', 'slices'],
  ['tablespoon', 'tablespoons'],
  ['teaspoon', 'teaspoons'],
  ['pound', 'pounds'],
  ['ounce', 'ounces'],
  ['gram', 'grams'],
  ['kilogram', 'kilograms'],
  ['liter', 'liters'],
  ['litre', 'litres'],
  ['quart', 'quarts'],
  ['pint', 'pints'],
  ['piece', 'pieces'],
  ['pinch', 'pinches'],
  ['dash', 'dashes'],
  ['bunch', 'bunches'],
  ['sprig', 'sprigs'],
  ['stalk', 'stalks'],
  ['head', 'heads'],
  ['stick', 'sticks'],
  ['jar', 'jars'],
  ['bag', 'bags'],
  ['bottle', 'bottles'],
  ['package', 'packages'],
  ['handful', 'handfuls'],
]);
const UNIT_SINGULARS = new Map([...UNIT_PLURALS].map(([one, many]) => [many, one]));

/**
 * Switches the unit word at the start of `suffix` (" cup, chopped") to its
 * singular or plural form to match `amount`. More than 1 is plural, so
 * "1/2 cup" stays singular and "1 1/2 cups" is plural.
 */
export function matchUnitToAmount(suffix, amount) {
  return suffix.replace(/^(\s+)([A-Za-z]+)/, (match, space, word) => {
    const lower = word.toLowerCase();
    const replacement = amount > 1 ? UNIT_PLURALS.get(lower) : UNIT_SINGULARS.get(lower);
    if (!replacement) return match;
    // Keep a leading capital ("Cup" -> "Cups").
    const cased = word[0] === word[0].toUpperCase()
      ? replacement[0].toUpperCase() + replacement.slice(1)
      : replacement;
    return `${space}${cased}`;
  });
}

/**
 * Multiplies the leading amount of a quantity text by `factor`, keeping the
 * rest of the text as written except that a known unit word is made singular
 * or plural to match ("1 cup" x2 gives "2 cups"). Text that cannot be scaled
 * safely is returned unchanged.
 */
export function scaleQuantityText(text, factor) {
  if (typeof text !== 'string' || !Number.isFinite(factor) || factor <= 0 || factor === 1) {
    return text;
  }

  const parsed = parseQuantity(text);
  // Only scale when a space separates the number from the rest. Joined text
  // such as "1cup" or a range like "2-3 cups" is left as the user wrote it.
  if (!parsed || (parsed.suffix && !/^\s/.test(parsed.suffix))) return text;

  const scaled = parsed.amount * factor;
  return `${formatScaledAmount(scaled)}${matchUnitToAmount(parsed.suffix, scaled)}`;
}
