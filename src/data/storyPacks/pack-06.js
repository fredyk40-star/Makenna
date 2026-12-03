import { buildPack } from './shared';

export const STORIES = buildPack(
  'pack-06',
  [
    'Neighbors gathered near {place} to share a harvest table. {hero} saw baskets on the ground and people asking where each one should go. A grown-up invited the friends to help organize.',
    '{hero} and {friend} listened to the helpers before moving anything. Some baskets held apples, others held vegetables, and one basket was for garden tools. They agreed to make labels first.',
    'The friends drew clear pictures on large cards. A grown-up checked the words and placed each label beside the right basket. Nothing was tasted or moved until the helpers said it was ready.',
    'A neighbor could not lift a heavy basket. {hero} did not try to lift it alone. Instead, {hero} asked an adult, who brought a small cart and showed them how to make a safe path.',
    'More people arrived, so the friends made room near the table. They left a wide walkway, kept the tools together, and asked new helpers which job they wanted to do.',
    '{friend} noticed that some people wanted to help by drawing while others liked carrying light items. The group shared tasks so everyone could contribute in a comfortable way.',
    'When the table was ready, the neighbors thanked one another. A grown-up checked the food before anyone ate, and the friends helped tidy the labels and baskets.',
    '{hero} walked home feeling part of the neighborhood. The harvest had been shared because people listened, asked for help, and found a useful job for each person.'
  ],
  [
    { word: 'harvest', definition: 'The food gathered when plants are ready', emoji: '🧺' },
    { word: 'label', definition: 'A word or picture that tells what something is', emoji: '🏷️' },
    { word: 'contribute', definition: 'To help by giving time, effort, or an idea', emoji: '🤲' }
  ],
  [
    '{hero} sees neighbors sorting harvest baskets',
    'The friends listen and make picture labels',
    'A grown-up helps move a heavy basket safely',
    'Neighbors choose tasks that fit them',
    'The group finishes the table and tidies up'
  ]
);
