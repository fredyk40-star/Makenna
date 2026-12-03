import { buildPack } from './shared';

export const STORIES = buildPack(
  'pack-07',
  [
    'A breezy afternoon at {place} seemed perfect for flying a kite. {hero} and {friend} brought a bright kite with a grown-up and chose a wide open field far from roads and power lines.',
    'The first try lifted the kite for a moment, then it dipped into the grass. {hero} felt disappointed. The grown-up reminded the friends that wind can change and that practice takes time.',
    '{friend} noticed the ribbons were tangled. The friends set the kite down and asked the grown-up to help untangle them. They checked the string and made sure the space around them was clear.',
    'On the next try, {hero} held the handle while the grown-up helped launch the kite. A gentle breeze carried it up, but then the wind grew quiet and the kite floated lower.',
    'The friends did not pull hard or run toward the trees. They followed the grown-up’s directions, gave the kite room, and waited for another breeze in the safe open field.',
    'When the wind returned, {hero} tried again. This time the kite climbed higher. {friend} cheered, and the friends took turns holding the handle with adult help.',
    'They flew the kite for a little while, then carefully brought it down before the wind became too strong. They folded it neatly and checked that no one had left string on the grass.',
    '{hero} smiled at the small improvements. The kite had not stayed up the whole time, but the friends had practiced, stayed safe, and learned to celebrate each try.'
  ],
  [
    { word: 'breeze', definition: 'A light, gentle wind', emoji: '🍃' },
    { word: 'tangle', definition: 'A group of things twisted together', emoji: '🧶' },
    { word: 'practice', definition: 'To try an activity again to learn how to do it', emoji: '🪁' }
  ],
  [
    '{hero} chooses a safe open field for the kite',
    'The first try falls and the friends feel disappointed',
    'They check the kite and untangle its ribbons with help',
    'A gentle breeze lifts the kite higher',
    'The friends land the kite safely and celebrate learning'
  ]
);
