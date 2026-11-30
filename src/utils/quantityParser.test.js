import { describe, expect, it } from 'vitest';
import { parseQuantity, scaleQuantityText } from './quantityParser.js';

describe('parseQuantity', () => {
  it.each([
    ['1', 1],
    ['2 cups', 2],
    ['3', 3],
    ['1.5 tbsp', 1.5],
    ['1 / 2 cup', 0.5],
    ['3/4 cup', 0.75],
    ['1 1/2 cups', 1.5],
    ['1 1 / 2 cups', 1.5],
    ['½ cup', 0.5],
    ['¼ cup', 0.25],
    ['¾ cup', 0.75],
    ['1 ½ cups', 1.5],
    ['1½ cups', 1.5],
    ['⅐ cup', 1 / 7],
  ])('parses %s as %s', (text, amount) => {
    expect(parseQuantity(text).amount).toBeCloseTo(amount);
  });

  it('preserves the original unit suffix', () => {
    expect(parseQuantity('1 1/2 Cups').suffix).toBe(' Cups');
  });

  it.each(['', 'to taste', '1/0 cup', '1 1/0 cups', '-1 cup'])(
    'returns null for unsupported quantity %s',
    (text) => {
      expect(parseQuantity(text)).toBeNull();
    }
  );
});

describe('scaleQuantityText', () => {
  it('scales parsed quantities while preserving their suffix', () => {
    expect(scaleQuantityText('1 1/2 cups', 2)).toBe('3 cups');
    expect(scaleQuantityText('½ cup', 2)).toBe('1 cup');
    expect(scaleQuantityText('1 cup', 0.5)).toBe('1/2 cup');
  });

  it('makes known unit words singular or plural to match the new amount', () => {
    expect(scaleQuantityText('1 cup', 2)).toBe('2 cups');
    expect(scaleQuantityText('2 cups', 0.5)).toBe('1 cup');
    expect(scaleQuantityText('1 clove', 3)).toBe('3 cloves');
    expect(scaleQuantityText('1 can (15 oz), drained', 2)).toBe('2 cans (15 oz), drained');
    expect(scaleQuantityText('1 Cup', 2)).toBe('2 Cups');
    expect(scaleQuantityText('1 tbsp', 2)).toBe('2 tbsp');
    expect(scaleQuantityText('1 medium', 2)).toBe('2 medium');
  });

  it('leaves unparseable or tightly joined unit text unchanged', () => {
    expect(scaleQuantityText('to taste', 2)).toBe('to taste');
    expect(scaleQuantityText('1cup', 2)).toBe('1cup');
  });
});
