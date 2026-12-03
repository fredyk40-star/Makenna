import { buildPack } from './shared';

export const STORIES = buildPack(
  'pack-01',
  [
    'On {place}, {hero} found a folded map beside a bench. It showed a friendly picnic spot, but one part had blurred. {hero} wanted to help the families find the right path.',
    '{friend} noticed that the map still showed a blue pond and a tall tree. {hero} compared those pictures with the real place and marked the first safe turn with a small pebble.',
    'At the next corner, three paths looked almost alike. {hero} checked the map again instead of guessing. {friend} listened for children playing near the pond, and they followed the sound with care.',
    'A little rain began to fall, so the friends stood under a shelter. They kept the map dry and asked a park helper which path was open. The helper pointed to a clear trail.',
    'The trail passed a patch of flowers. {hero} and {friend} stayed on the path so the flowers would not be stepped on. They could now see the pond and the tall tree from the map.',
    'Near the picnic spot, the map had one last smudge. {hero} looked for the shapes around them and matched the bench and pond to the picture. The right place was just ahead.',
    'The families arrived with fruit and blankets. {hero} showed them the safe route and told them to follow the signs on the path. Everyone thanked the friends for taking time to check.',
    'After the picnic, {hero} folded the map and returned it to the park helper. The friends learned that clues are useful, but asking a trusted helper can make a plan even safer.'
  ],
  [
    { word: 'landmark', definition: 'A place or object that helps you find where you are', emoji: '🗺️' },
    { word: 'route', definition: 'The way you travel from one place to another', emoji: '➡️' },
    { word: 'shelter', definition: 'A safe place that protects you from weather', emoji: '🏠' }
  ],
  [
    '{hero} finds a map near a bench',
    '{friend} spots the pond and tall tree',
    'The friends ask a park helper about the trail',
    'They follow the landmarks to the picnic spot',
    'The friends return the map to the helper'
  ]
);
