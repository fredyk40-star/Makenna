import { describe, expect, it } from 'vitest';
import { ANIMAL_SAFARI_ANIMALS, ANIMAL_SAFARI_GROUPS } from './animalSafariData';

describe('Animal Safari catalog', () => {
  it('contains 1,000 unique animals with complete learning details', () => {
    expect(ANIMAL_SAFARI_ANIMALS).toHaveLength(1000);
    expect(new Set(ANIMAL_SAFARI_ANIMALS.map(animal => animal.name.trim().toLocaleLowerCase())).size)
      .toBe(1000);
    expect(new Set(ANIMAL_SAFARI_ANIMALS.map(animal => animal.id)).size).toBe(1000);
    expect(ANIMAL_SAFARI_ANIMALS.filter(animal => animal.isNew)).toHaveLength(500);
    expect(ANIMAL_SAFARI_ANIMALS.filter(animal => !animal.isNew)).toHaveLength(500);
    expect(ANIMAL_SAFARI_GROUPS.every(group => (
      ANIMAL_SAFARI_ANIMALS.some(animal => animal.group === group.id)
    ))).toBe(true);
    expect(ANIMAL_SAFARI_ANIMALS.every(animal => (
      animal.habitat && animal.food && animal.fact
    ))).toBe(true);
  });
});
