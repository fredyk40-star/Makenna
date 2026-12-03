/**
 * Shapes & Colours Adventure - Shapes Data
 * Ghana-friendly examples and associations
 */

export const SHAPES_DATA = [
  {
    id: 'circle', name: 'Circle', svg: '<circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="4"/>',
    emoji: '⭕', realObject: 'Ball', objectEmoji: '⚽', colorAssociation: 'Red',
    audioLabel: 'Circle', description: 'A round shape with no corners or straight sides',
    difficulty: 1, category: 'basic', dimension: 2, sides: 0,
  },
  {
    id: 'square', name: 'Square', svg: '<rect x="10" y="10" width="80" height="80" fill="none" stroke="currentColor" strokeWidth="4"/>',
    emoji: '🟦', realObject: 'Window', objectEmoji: '🪟', colorAssociation: 'Blue',
    audioLabel: 'Square', description: 'A shape with four equal sides and four corners',
    difficulty: 1, category: 'basic', dimension: 2, sides: 4,
  },
  {
    id: 'triangle', name: 'Triangle', svg: '<polygon points="50,10 10,90 90,90" fill="none" stroke="currentColor" strokeWidth="4"/>',
    emoji: '🔺', realObject: 'Mountain', objectEmoji: '🏔️', colorAssociation: 'Green',
    audioLabel: 'Triangle', description: 'A shape with three straight sides and three corners',
    difficulty: 1, category: 'basic', dimension: 2, sides: 3,
  },
  {
    id: 'rectangle', name: 'Rectangle', svg: '<rect x="10" y="20" width="80" height="60" fill="none" stroke="currentColor" strokeWidth="4"/>',
    emoji: '🟨', realObject: 'Book', objectEmoji: '📖', colorAssociation: 'Yellow',
    audioLabel: 'Rectangle', description: 'A shape with four sides and four corners',
    difficulty: 1, category: 'basic', dimension: 2, sides: 4,
  },
  {
    id: 'star', name: 'Star', svg: '<polygon points="50,5 61,35 95,35 68,55 79,85 50,65 21,85 32,55 5,35 39,35" fill="none" stroke="currentColor" strokeWidth="4"/>',
    emoji: '⭐', realObject: 'Star in the sky', objectEmoji: '⭐', colorAssociation: 'Yellow',
    audioLabel: 'Star', description: 'A shape with five points and ten straight edges',
    difficulty: 2, category: 'advanced', dimension: 2, sides: 10,
  },
  {
    id: 'oval', name: 'Oval', svg: '<ellipse cx="50" cy="50" rx="45" ry="30" fill="none" stroke="currentColor" strokeWidth="4"/>',
    emoji: '🥚', realObject: 'Egg', objectEmoji: '🥚', colorAssociation: 'White',
    audioLabel: 'Oval', description: 'A stretched, round shape with no corners',
    difficulty: 2, category: 'advanced', dimension: 2, sides: 0,
  },
  {
    id: 'diamond', name: 'Diamond', svg: '<polygon points="50,10 90,50 50,90 10,50" fill="none" stroke="currentColor" strokeWidth="4"/>',
    emoji: '💎', realObject: 'Kente cloth pattern', objectEmoji: '🧶', colorAssociation: 'Purple',
    audioLabel: 'Diamond', description: 'A tilted shape with four equal sides and four corners',
    difficulty: 2, category: 'advanced', dimension: 2, sides: 4,
  },
  {
    id: 'pentagon', name: 'Pentagon', svg: '', emoji: '⬟', realObject: 'A home plate', objectEmoji: '⚾',
    colorAssociation: 'Blue', audioLabel: 'Pentagon', description: 'A shape with five straight sides and five corners',
    difficulty: 2, category: 'advanced', dimension: 2, sides: 5,
  },
  {
    id: 'hexagon', name: 'Hexagon', svg: '', emoji: '⬡', realObject: 'Honeycomb cell', objectEmoji: '🍯',
    colorAssociation: 'Yellow', audioLabel: 'Hexagon', description: 'A shape with six straight sides and six corners',
    difficulty: 2, category: 'advanced', dimension: 2, sides: 6,
  },
  {
    id: 'octagon', name: 'Octagon', svg: '', emoji: '🛑', realObject: 'Stop sign', objectEmoji: '🚦',
    colorAssociation: 'Red', audioLabel: 'Octagon', description: 'A shape with eight straight sides and eight corners',
    difficulty: 3, category: 'advanced', dimension: 2, sides: 8,
  },
  {
    id: 'trapezoid', name: 'Trapezoid', svg: '', emoji: '⏢', realObject: 'A lampshade', objectEmoji: '💡',
    colorAssociation: 'Orange', audioLabel: 'Trapezoid', description: 'A four-sided shape with one pair of parallel sides',
    difficulty: 2, category: 'advanced', dimension: 2, sides: 4,
  },
  {
    id: 'parallelogram', name: 'Parallelogram', svg: '', emoji: '▱', realObject: 'A slanted book cover', objectEmoji: '📕',
    colorAssociation: 'Green', audioLabel: 'Parallelogram', description: 'A slanted four-sided shape with opposite sides parallel',
    difficulty: 3, category: 'advanced', dimension: 2, sides: 4,
  },
  {
    id: 'semicircle', name: 'Semicircle', svg: '', emoji: '◐', realObject: 'A half-moon window', objectEmoji: '🌙',
    colorAssociation: 'Yellow', audioLabel: 'Semicircle', description: 'Half of a circle, with one straight side',
    difficulty: 2, category: 'advanced', dimension: 2, sides: 1,
  },
  {
    id: 'crescent', name: 'Crescent', svg: '', emoji: '🌙', realObject: 'The moon', objectEmoji: '🌙',
    colorAssociation: 'Yellow', audioLabel: 'Crescent', description: 'A curved shape like a thin moon',
    difficulty: 2, category: 'advanced', dimension: 2, sides: 0,
  },
  {
    id: 'cube', name: 'Cube', svg: '', emoji: '🧊', realObject: 'die', objectEmoji: '🎲',
    colorAssociation: 'Blue', audioLabel: 'Cube', description: 'A solid shape with six square faces',
    difficulty: 2, category: 'solid', dimension: 3,
  },
  {
    id: 'sphere', name: 'Sphere', svg: '', emoji: '⚽', realObject: 'ball', objectEmoji: '🏀',
    colorAssociation: 'Orange', audioLabel: 'Sphere', description: 'A round solid shape with no flat faces',
    difficulty: 2, category: 'solid', dimension: 3,
  },
  {
    id: 'cone', name: 'Cone', svg: '', emoji: '🍦', realObject: 'ice-cream cone', objectEmoji: '🍦',
    colorAssociation: 'Pink', audioLabel: 'Cone', description: 'A solid shape with one round base and one point',
    difficulty: 2, category: 'solid', dimension: 3,
  },
  {
    id: 'cylinder', name: 'Cylinder', svg: '', emoji: '🥫', realObject: 'tin can', objectEmoji: '🥫',
    colorAssociation: 'Red', audioLabel: 'Cylinder', description: 'A solid shape with two round flat faces',
    difficulty: 2, category: 'solid', dimension: 3,
  },
  {
    id: 'square-pyramid', name: 'Square Pyramid', svg: '', emoji: '🔺', realObject: 'pyramid', objectEmoji: '🏜️',
    colorAssociation: 'Brown', audioLabel: 'Square pyramid', description: 'A solid shape with a square base and four triangle faces',
    difficulty: 3, category: 'solid', dimension: 3,
  },
  {
    id: 'rectangular-prism', name: 'Rectangular Prism', svg: '', emoji: '📦', realObject: 'cereal box', objectEmoji: '🥣',
    colorAssociation: 'Brown', audioLabel: 'Rectangular prism', description: 'A solid shape with six rectangular faces',
    difficulty: 3, category: 'solid', dimension: 3,
  },
];

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

export const getShapeQuizOptions = (target) => {
  const distractors = shuffle(SHAPES_DATA.filter((shape) => shape.id !== target.id)).slice(0, 2);
  return shuffle([target, ...distractors]).map((shape) => shape.name);
};

export const getShapeQuestionVariantCount = (shapes = SHAPES_DATA) => {
  const count = shapes.length;
  return count < 3 ? 0 : count * ((count - 1) * (count - 2) / 2);
};

export const getShapeById = (id) => SHAPES_DATA.find(shape => shape.id === id);

export const getShapesByCategory = (category) =>
  SHAPES_DATA.filter(shape => shape.category === category);

export const getShapesByDifficulty = (difficulty) =>
  SHAPES_DATA.filter(shape => shape.difficulty === difficulty);

export const searchShapes = (query) => {
  const lowerQuery = String(query || '').toLowerCase();
  return SHAPES_DATA.filter(shape =>
    shape.name.toLowerCase().includes(lowerQuery) ||
    shape.realObject.toLowerCase().includes(lowerQuery) ||
    shape.description.toLowerCase().includes(lowerQuery)
  );
};
