import { buildPack } from './shared';

export const STORIES = buildPack(
  'pack-03',
  [
    'The soil at {place} felt dry beneath the sun. {hero} noticed that some leaves drooped, but a grown-up explained that each plant needs the right amount of water.',
    '{friend} looked for the watering can and found it empty. The friends did not use water from a puddle. They asked a grown-up what clean water they could use safely.',
    'A rain barrel had collected clean rainwater with a secure lid. The grown-up checked it, then helped {hero} fill a small can. They carried it together so no water splashed on the path.',
    '{hero} poured a little water near the roots of the plants. {friend} watched the leaves, while the grown-up explained that watering the soil helps roots drink without flooding the garden.',
    'One tiny seedling still looked tired. The friends made a small paper marker so nobody would step there. They agreed to check the soil again later instead of pouring too much water.',
    'Clouds moved across the sky, and a light sprinkle began. {hero} and {friend} put the watering can away and made sure the rain barrel lid was closed safely.',
    'The next day, the garden looked brighter. The friends saw new green leaves, but they knew plants take time to grow. They smiled and left the flowers for bees to visit.',
    '{hero} wrote a simple garden-care chart with the grown-up. It showed when to check the soil and when to water. The friends learned that steady care is better than doing too much at once.'
  ],
  [
    { word: 'seedling', definition: 'A very young plant that has just started to grow', emoji: '🌱' },
    { word: 'root', definition: 'The part of a plant that takes in water from the soil', emoji: '🌿' },
    { word: 'sprinkle', definition: 'A small, light amount of rain or water', emoji: '🌦️' }
  ],
  [
    '{hero} notices dry soil and drooping leaves',
    '{friend} finds that the watering can is empty',
    'A grown-up helps the friends collect clean water',
    'They water near the roots and mark the seedling',
    'The friends make a careful garden-care chart'
  ]
);
