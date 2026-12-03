import { describe, expect, it } from 'vitest';
import { ReadingEngine } from './ReadingEngine';

describe('ReadingEngine sight words', () => {
  const engine = new ReadingEngine();

  it('provides 120 unique words in three distinct 40-word levels', () => {
    const words = engine.getAllSightWords();
    expect(words).toHaveLength(120);
    expect(new Set(words.map(({ word }) => word.toLowerCase())).size).toBe(120);
    expect([1, 2, 3].map((level) => engine.getSightWords(level).length)).toEqual([40, 40, 40]);
  });
});
