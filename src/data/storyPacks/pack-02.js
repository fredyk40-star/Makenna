import { buildPack } from './shared';

export const STORIES = buildPack(
  'pack-02',
  [
    'A new family arrived near {place}. {hero} saw a child watching the other children play. The child looked unsure, so {hero} asked {friend} how they could make the first hello feel easy.',
    '{friend} suggested making a bright lantern sign that said, “Welcome!” {hero} found safe paper and crayons, then asked the new child which colors they liked best.',
    'The new child chose blue and gold. Everyone took turns drawing stars and adding kind words. {hero} listened while the child shared a favorite game from their old home.',
    'When the sign was ready, {hero} asked where it should go. The child chose a spot beside the play area where everyone could see it, but it would not block the walkway.',
    'Some children wanted to play tag, while others wanted to draw. {hero} helped them make a choice that included both ideas: first a short drawing game, then a gentle game of tag.',
    'At first, the new child watched quietly. {hero} offered a crayon and waited. Soon the child drew a little lantern and asked if it could be added to the welcome sign.',
    'The group placed the finished sign where the grown-ups said it was safe. More neighbors came over, read the message, and smiled at the colorful pictures.',
    'Before going home, {hero} asked the new child if they would like to meet again. The child nodded. {hero} learned that a real welcome begins by listening and letting someone choose.'
  ],
  [
    { word: 'welcome', definition: 'A kind way to show someone they belong', emoji: '👋' },
    { word: 'include', definition: 'To make room for someone to join', emoji: '🤝' },
    { word: 'neighbor', definition: 'A person who lives or spends time near you', emoji: '🏘️' }
  ],
  [
    '{hero} notices a new child near the play area',
    '{friend} suggests making a welcome sign',
    'The new child chooses colors and a game',
    'The group makes a sign and plays together',
    '{hero} asks the new child to meet again'
  ]
);
