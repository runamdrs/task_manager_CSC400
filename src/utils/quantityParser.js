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
const QUANTITY_PATTERN = new RegExp(
  `^((?:\\d+\\s*)?(?:\\d+\\s*\\/\\s*\\d+|[${UNICODE_FRACTIONS}])|\\d+\\s*\\/\\s*\\d+|\\d+(?:\\.\\d+)?)(.*)$`
);
const MIXED_QUANTITY_PATTERN = new RegExp(
  `^(\\d+)\\s*(\\d+\\s*\\/\\s*\\d+|[${UNICODE_FRACTIONS}])$`
);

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
 */
export function parseQuantity(text) {
  if (typeof text !== 'string') return null;

  const match = text.match(QUANTITY_PATTERN);
  if (!match) return null;

  const amount = parseNumericAmount(match[1].trim());
  if (amount === null || !Number.isFinite(amount)) return null;

  return { amount, suffix: match[2] };
}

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

export function scaleQuantityText(text, factor) {
  if (typeof text !== 'string' || !Number.isFinite(factor) || factor <= 0 || factor === 1) {
    return text;
  }

  const parsed = parseQuantity(text);
  if (!parsed || (parsed.suffix && !/^\s/.test(parsed.suffix))) return text;

  return `${formatScaledAmount(parsed.amount * factor)}${parsed.suffix}`;
}
