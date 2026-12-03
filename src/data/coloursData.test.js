import { describe, expect, it } from 'vitest';
import {
  COLOURS_DATA,
  getColourQuizOptions,
  getColourTextColor,
} from './coloursData';

describe('Colours Adventure content', () => {
  it('provides at least 200 named colours with distinct IDs and swatches', () => {
    expect(COLOURS_DATA.length).toBeGreaterThanOrEqual(200);
    expect(new Set(COLOURS_DATA.map(({ id }) => id)).size).toBe(COLOURS_DATA.length);
    expect(new Set(COLOURS_DATA.map(({ hex }) => hex)).size).toBe(COLOURS_DATA.length);
  });

  it('keeps quiz distractors distinct and uses readable text on light and dark swatches', () => {
    const target = COLOURS_DATA.find(({ id }) => id === 'white');
    const options = getColourQuizOptions(target);
    expect(options).toHaveLength(4);
    expect(options.some(({ id }) => id === target.id)).toBe(true);
    expect(new Set(options.map(({ id }) => id)).size).toBe(4);
    expect(getColourTextColor('#F9FAFB')).toBe('#111827');
    expect(getColourTextColor('#1F2937')).toBe('#FFFFFF');
  });
});
