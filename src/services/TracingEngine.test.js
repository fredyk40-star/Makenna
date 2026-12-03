import { describe, expect, it } from 'vitest';
import tracingEngine from './TracingEngine';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

describe('TracingEngine', () => {
  it('provides real, in-bounds strokes for every uppercase and lowercase letter', () => {
    for (const letter of LETTERS) {
      for (const caseType of ['uppercase', 'lowercase']) {
        const path = tracingEngine.getLetterPath(letter, caseType);
        expect(path.strokes.length).toBeGreaterThan(0);

        for (const stroke of path.strokes) {
          expect(stroke.points.length).toBeGreaterThan(1);
          for (const point of stroke.points) {
            expect(point.x).toBeGreaterThanOrEqual(0);
            expect(point.x).toBeLessThanOrEqual(100);
            expect(point.y).toBeGreaterThanOrEqual(0);
            expect(point.y).toBeLessThanOrEqual(100);
          }
          expect(['up', 'down', 'left', 'right']).toContain(stroke.direction);
        }
      }
    }
  });

  it('accepts a faithful trace and rejects a random scribble', () => {
    const path = tracingEngine.getLetterPath('A', 'uppercase');
    const strokes = path.strokes.map(stroke => (
      stroke.points.filter((_, index) => index % 2 === 0)
    ));
    const faithful = strokes.flat();
    const result = tracingEngine.validateTrace(faithful, 'A', 'uppercase', {
      tolerance: 13,
      strokes,
    });

    expect(result.valid).toBe(true);
    expect(result.score).toBeGreaterThan(0.6);
    expect(result.completion).toBeGreaterThan(0.55);

    const scribble = [
      { x: 5, y: 5 }, { x: 95, y: 95 }, { x: 5, y: 95 }, { x: 95, y: 5 },
      { x: 10, y: 10 }, { x: 90, y: 90 }, { x: 20, y: 20 }, { x: 80, y: 80 },
    ];
    expect(tracingEngine.validateTrace(scribble, 'A', 'uppercase', { tolerance: 13 }).valid).toBe(false);
  });

  it('accepts all guided traces but rejects reversed or out-of-order strokes', () => {
    for (const letter of LETTERS) {
      for (const caseType of ['uppercase', 'lowercase']) {
        const displayLetter = caseType === 'uppercase' ? letter : letter.toLowerCase();
        const path = tracingEngine.getLetterPath(displayLetter, caseType);
        const strokes = path.strokes.map(stroke => stroke.points);
        const faithful = tracingEngine.validateTrace(strokes.flat(), displayLetter, caseType, {
          strokes,
        });
        const reversed = strokes.map(stroke => [...stroke].reverse());
        const reverseResult = tracingEngine.validateTrace(
          reversed.flat(),
          displayLetter,
          caseType,
          { strokes: reversed },
        );

        expect(faithful.valid).toBe(true);
        expect(reverseResult.valid).toBe(false);
        expect(reverseResult.directionCorrect).toBe(false);

        if (strokes.length > 1) {
          const outOfOrder = [...strokes].reverse();
          const orderResult = tracingEngine.validateTrace(
            outOfOrder.flat(),
            displayLetter,
            caseType,
            { strokes: outOfOrder },
          );
          expect(orderResult.valid).toBe(false);
          expect(orderResult.orderCorrect).toBe(false);
        }
      }
    }
  });

  it('gives different letters different guides', () => {
    const shapeOf = letter => tracingEngine.getLetterPath(letter, 'uppercase').strokes
      .map(stroke => stroke.points.map(point => `${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(';'))
      .join('|');

    expect(shapeOf('A')).not.toBe(shapeOf('B'));
    expect(shapeOf('O')).not.toBe(shapeOf('X'));
  });

  it('uses tighter tolerance for harder difficulty', () => {
    const easy = tracingEngine.getDifficultySettings('easy');
    const hard = tracingEngine.getDifficultySettings('hard');
    expect(hard.tolerance).toBeLessThan(easy.tolerance);
  });

  it('reports live progress while a trace is incomplete', () => {
    const path = tracingEngine.getLetterPath('I', 'uppercase');
    const partial = path.strokes[0].points.slice(0, 4);
    const progress = tracingEngine.getTraceProgress(partial, 'I', 'uppercase', 13);
    expect(progress).toBeGreaterThan(0);
    expect(progress).toBeLessThan(1);
  });
});
