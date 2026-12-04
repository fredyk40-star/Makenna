import { describe, expect, it } from 'vitest';
import { AlphabetTutorService } from './AlphabetTutorService';

describe('AlphabetTutorService', () => {
  it('uses the active letter and word activity in a local answer', () => {
    const result = AlphabetTutorService.answer({
      letterId: 'a',
      query: 'How many words have I heard?',
      progress: {
        examples: {
          a: {
            apple: { viewed: true, heardCount: 1, pronunciationAttempts: 2 },
            ant: { viewed: true, heardCount: 1, pronunciationAttempts: 0 },
          },
        },
      },
      fullName: 'Ama Mensah',
    });

    expect(result.text).toContain('Ama');
    expect(result.text).toContain('2 of 20');
    expect(result.unit.source).toBe('alphabet:a');
    expect(result.localOnly).toBe(true);
  });

  it('explains letter case and vowel or consonant guidance locally', () => {
    expect(AlphabetTutorService.answer({
      letterId: 'b',
      query: 'What is the big letter?',
    }).text).toContain('B is the capital letter');
    expect(AlphabetTutorService.answer({
      letterId: 'e',
      query: 'Is this a vowel?',
    }).text).toContain('E is a vowel');
    expect(AlphabetTutorService.answer({
      letterId: 'b',
      query: 'Is this a consonant?',
    }).text).toContain('B is a consonant');
  });

  it('gives a letter-specific hint without using the online tutor', () => {
    const result = AlphabetTutorService.answer({
      letterId: 'a',
      query: 'Give me a hint.',
      task: 'hint',
    });

    expect(result.localOnly).toBe(true);
    expect(result.text).toContain('capital A and small a');
    expect(result.text).toContain('Apple');
  });

  it('returns no context for an invalid letter', () => {
    expect(AlphabetTutorService.answer({ letterId: 'unknown' })).toBeNull();
  });
});
