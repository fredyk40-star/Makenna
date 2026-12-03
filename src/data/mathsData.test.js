import { describe, expect, it } from 'vitest';
import {
  ADDITION_PROBLEMS,
  COMPARISON_PROBLEMS,
  COUNTING_ITEMS,
  COUNTING_PROBLEMS,
  SUBTRACTION_PROBLEMS,
  generateAdditionProblem,
  generateCompareProblem,
  generateCountingProblem,
  generateSubtractionProblem,
} from './mathsData';

const expectValidNumericOptions = (problem, answer, maximum) => {
  expect(problem.options).toContain(answer);
  expect(new Set(problem.options).size).toBe(problem.options.length);
  expect(problem.options.every((option) => option >= 0 && option <= maximum)).toBe(true);
};

describe('generated Early Maths practice', () => {
  it('provides at least 500 valid generated questions for every topic', () => {
    expect(ADDITION_PROBLEMS.length).toBeGreaterThanOrEqual(500);
    expect(SUBTRACTION_PROBLEMS.length).toBeGreaterThanOrEqual(500);
    expect(COUNTING_PROBLEMS.length).toBeGreaterThanOrEqual(500);
    expect(COMPARISON_PROBLEMS.length).toBeGreaterThanOrEqual(500);

    expect(new Set(ADDITION_PROBLEMS.map(({ id }) => id)).size).toBe(ADDITION_PROBLEMS.length);
    expect(new Set(SUBTRACTION_PROBLEMS.map(({ id }) => id)).size).toBe(SUBTRACTION_PROBLEMS.length);
    expect(new Set(COUNTING_PROBLEMS.map(({ id }) => id)).size).toBe(COUNTING_PROBLEMS.length);
    expect(new Set(COMPARISON_PROBLEMS.map(({ id }) => id)).size).toBe(COMPARISON_PROBLEMS.length);
  });

  it('keeps arithmetic answers and distractors in range, including small subtraction ranges', () => {
    const addition = generateAdditionProblem(20);
    expect(addition.a + addition.b).toBe(addition.answer);
    expectValidNumericOptions(addition, addition.answer, 20);

    const subtraction = generateSubtractionProblem(2);
    expect(subtraction.a - subtraction.b).toBe(subtraction.answer);
    expectValidNumericOptions(subtraction, subtraction.answer, 2);
  });

  it('creates comparisons with the correct sign and counting prompts with a target', () => {
    const comparison = generateCompareProblem(20);
    expect(comparison.correct).toBe(
      comparison.a > comparison.b ? '>' : comparison.a < comparison.b ? '<' : '='
    );
    expect(comparison.options).toEqual(['>', '<', '=']);

    const counting = generateCountingProblem();
    expect(COUNTING_ITEMS).toHaveLength(30);
    expect(counting.prompt).toContain(String(counting.targetCount));
    expect(counting.prompt).toContain(counting.itemType.label);
  });
});
