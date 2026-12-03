import { buildPack } from './shared';

export const STORIES = buildPack(
  'pack-08',
  [
    'While walking with a grown-up near {place}, {hero} spotted a shiny button beside the path. It had a bright blue edge and a tiny star in the middle. {hero} wondered who had dropped it.',
    '{friend} wanted to keep the button because it looked special. {hero} paused and thought about how someone might be looking for it. The friends showed it to the grown-up instead of putting it in a pocket.',
    'The grown-up checked the safe lost-and-found box nearby. The button did not have a name, so they asked a helper at the community desk if anyone had reported losing one.',
    'Nobody had asked about the button yet. The helper wrote down where it was found and placed it in the lost-and-found box. {hero} knew the owner could come back and ask for it.',
    'A little later, a child arrived with a grown-up and described a missing blue button with a star. The helper asked a few careful questions to make sure it belonged to them.',
    'The child recognized the button and smiled. Their grown-up thanked {hero} for telling a helper. {hero} felt glad that the small button could return to its coat.',
    '{friend} understood why the button had not been kept. The friends talked about how honesty can be a quiet choice that helps another person feel better.',
    'On the way home, {hero} noticed another shiny thing but left it where it was until the grown-up checked. The friends learned that asking a trusted adult is a good way to care for lost things.'
  ],
  [
    { word: 'belong', definition: 'To be owned by or made for someone', emoji: '🧥' },
    { word: 'honest', definition: 'Telling the truth and doing what is fair', emoji: '💛' },
    { word: 'lost-and-found', definition: 'A safe place for things people have misplaced', emoji: '📦' }
  ],
  [
    '{hero} finds a shiny button beside the path',
    '{hero} shows the button to a grown-up',
    'A helper places it in the lost-and-found box',
    'A child describes the missing button',
    'The button is returned to its owner'
  ]
);
