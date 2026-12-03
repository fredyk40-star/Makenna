import { buildPack } from './shared';

export const STORIES = buildPack(
  'pack-04',
  [
    '{hero} and {friend} walked with a trusted grown-up to a small footbridge at {place}. Across it was the library return box. The bridge made a creaky sound, and {hero} stopped to look.',
    'The grown-up checked that the bridge was open and safe. {hero} shared feeling unsure, and the grown-up listened without hurrying. They agreed to hold hands and cross only if {hero} felt ready.',
    '{friend} waited nearby and gave {hero} time. The grown-up pointed out the strong rail and the wide, steady boards. {hero} took one careful step and paused to notice how it felt.',
    'The bridge creaked again, but it stayed still. {hero} held the rail with one hand and the grown-up’s hand with the other. They counted three slow steps, then stopped to breathe.',
    'Halfway across, {hero} looked at the water below and noticed it moving gently. The bridge was not a race. {hero} could go slowly, turn back, or ask for another pause.',
    'After a quiet moment, {hero} chose to keep going. {friend} walked on the path beside the bridge, and the grown-up stayed close. Each step felt a little more familiar.',
    'At the other side, {hero} placed the book in the return box with the grown-up’s help. They celebrated the careful choice, not just reaching the end.',
    'On the way back, {hero} felt proud. Being brave had not meant hiding a worry. It meant sharing the feeling, asking for support, and deciding on one safe step at a time.'
  ],
  [
    { word: 'steady', definition: 'Firm and not likely to move or fall', emoji: '🪵' },
    { word: 'pause', definition: 'A short stop to rest or think', emoji: '⏸️' },
    { word: 'ready', definition: 'Prepared to try something when it feels safe', emoji: '🌟' }
  ],
  [
    '{hero} hears the footbridge creak',
    'A grown-up listens and checks that the bridge is safe',
    '{hero} chooses to take a slow first step',
    'The friends cross together and return the library book',
    '{hero} shares what made the crossing feel safer'
  ]
);
