import { describe, expect, it } from 'vitest';
import { SHAPES_DATA, getShapeQuestionVariantCount, getShapeQuizOptions } from './shapesData';
import { SHAPES_ARCADE_GAMES } from './arcadeGamesData';

describe('Shapes Adventure content', () => {
  it('includes 20 unique 2D and 3D shapes with over 500 possible lesson quiz variants', () => {
    expect(SHAPES_DATA).toHaveLength(20);
    expect(new Set(SHAPES_DATA.map(({ id }) => id)).size).toBe(20);
    expect(SHAPES_DATA.filter(({ dimension }) => dimension === 3)).toHaveLength(6);
    expect(getShapeQuestionVariantCount()).toBeGreaterThanOrEqual(500);
  });

  it('keeps the correct shape in a stable-sized set of distinct quiz options', () => {
    const target = SHAPES_DATA.find(({ id }) => id === 'hexagon');
    const options = getShapeQuizOptions(target);
    expect(options).toHaveLength(3);
    expect(options).toContain(target.name);
    expect(new Set(options).size).toBe(3);
  });

  it('provides the new sides and solid-shape games in the active arcade collection', () => {
    const ids = SHAPES_ARCADE_GAMES.map(({ id }) => id);
    expect(ids).toContain('shape-sides');
    expect(ids).toContain('solid-shape-match');
    expect(ids).toContain('colour-shade-match');
  });
});
