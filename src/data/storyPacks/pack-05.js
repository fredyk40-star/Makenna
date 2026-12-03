import { buildPack } from './shared';

export const STORIES = buildPack(
  'pack-05',
  [
    'Rain tapped the windows at {place}, so {hero} and {friend} looked for a game to play indoors. They wanted everyone to join, but their first idea used tiny pieces that were hard to see.',
    '{hero} drew the game on a large sheet of paper. The friends made spaces for taking turns, sharing ideas, and helping one another. A grown-up checked that the materials were safe to use.',
    'Their first test took too long. {friend} suggested making the path shorter, while {hero} added picture clues for players who were not reading yet.',
    'The friends tried the new plan. They moved a large button one space at a time and read each picture aloud. When a rule was confusing, they stopped and changed the drawing together.',
    'Soon, more people wanted to play. {hero} made sure each person had a turn choosing a picture. {friend} reminded everyone that the game was for fun, not for winning every time.',
    'One player suggested adding a kind-action space. If someone landed there, they could say something encouraging or help another player. The friends added it to the board.',
    'The finished game used only paper, large easy-to-hold pieces, and simple pictures. Everyone played safely at the table, and the grown-up kept small supplies away from younger children.',
    'When the rain stopped, {hero} saved the drawing in a folder. The friends learned that a good invention can change after a test, and that listening makes an idea better for everyone.'
  ],
  [
    { word: 'invent', definition: 'To make something new by using ideas', emoji: '💡' },
    { word: 'test', definition: 'To try something and see how it works', emoji: '🧪' },
    { word: 'rule', definition: 'An instruction that helps people know what to do', emoji: '📋' }
  ],
  [
    '{hero} and {friend} want to make an indoor game',
    'They draw a board and test the first version',
    '{friend} suggests a shorter path and picture clues',
    'The friends add turns and a kind-action space',
    'Everyone plays the finished game together'
  ]
);
