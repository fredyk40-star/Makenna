import { describe, expect, it } from 'vitest';
import { ALPHABET_DATA } from './alphabetData';

describe('Alphabet Adventure word examples', () => {
  it('provides 20 complete, unique examples for every letter', () => {
    expect(ALPHABET_DATA).toHaveLength(26);

    ALPHABET_DATA.forEach((letter) => {
      expect(letter.words, letter.id).toHaveLength(20);
      expect(new Set(letter.words.map(word => word.word.toLowerCase())).size).toBe(20);
      letter.words.forEach((word) => {
        expect(word.word).toBeTruthy();
        expect(word.image).toBeTruthy();
        expect(word.description).toBeTruthy();
        expect(word.sentence).toBeTruthy();
        expect(['beginning', 'middle', 'end']).toContain(word.letterPosition);
      });
    });
  });

  it('labels examples where Q or X appears after the first letter', () => {
    ['q', 'x'].forEach((letterId) => {
      const letter = ALPHABET_DATA.find(item => item.id === letterId);
      expect(letter.words.some(word => word.letterPosition !== 'beginning')).toBe(true);
    });
  });
});
