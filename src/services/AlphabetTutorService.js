import { getLetterById } from '../data/alphabetData';
import { getLetterExampleProgress } from './AlphabetProgressService';

const firstName = (fullName) => (fullName ? String(fullName).trim().split(/\s+/)[0] : 'Friend');

const makeUnit = (letter) => ({
  id: `letter-${letter.id}`,
  title: `Letter ${letter.letter}`,
  content: `Capital ${letter.letter}, lowercase ${letter.lowercase}.`,
  level: 'Alphabet',
  subject: 'alphabet',
  source: `alphabet:${letter.id}`,
  path: `/alphabet/lesson/${letter.id}`,
});

export class AlphabetTutorService {
  static answer({
    letterId,
    query = '',
    task = 'answer',
    progress = {},
    fullName = '',
  } = {}) {
    const letter = getLetterById(letterId);
    if (!letter) return null;

    const name = firstName(fullName);
    const question = String(query).toLowerCase();
    const activity = getLetterExampleProgress(progress, letter.id);
    const sample = letter.words[0];
    const category = letter.category === 'vowels' ? 'vowel' : 'consonant';
    const categoryWords = letter.category === 'vowels'
      ? 'A, E, I, O, and U are vowel letters.'
      : 'The other letters are consonants.';
    const matchedWord = letter.words.find(word => (
      question.includes(word.word.toLowerCase())
    ));

    let response;
    if (task === 'hint') {
      response = `${name}, look at capital ${letter.letter} and small ${letter.lowercase}. Can you spot ${letter.letter} in the word ${sample.word}?`;
    } else if (task === 'practice') {
      response = `${name}, find capital ${letter.letter} and small ${letter.lowercase}. Then listen to ${sample.word} and say it together.`;
    } else if (task === 'story') {
      response = `${name}, here is a tiny story for ${letter.letter}: ${sample.word} went on an adventure. It found a friend and they went home safely. The end!`;
    } else if (task === 'pronunciation') {
      response = `${name}, listen to ${sample.word}. Try saying it slowly. The microphone hint is only a rough clue, not a score.`;
    } else if (task === 'math') {
      response = `${name}, you have heard ${activity.heard} of the ${letter.words.length} word examples. How many more words can you listen to?`;
    } else if (question.includes('capital') || question.includes('uppercase') || question.includes('big letter')) {
      response = `${name}, ${letter.letter} is the capital letter. We often use capitals at the start of sentences and for names.`;
    } else if (question.includes('lowercase') || question.includes('small letter')) {
      response = `${name}, ${letter.lowercase} is the lowercase letter. We use lowercase letters in most other parts of words.`;
    } else if (question.includes('vowel') || question.includes('consonant')) {
      response = `${name}, ${letter.letter} is a ${category}. ${categoryWords}`;
    } else if (question.includes('progress') || question.includes('how many') || question.includes('heard')) {
      response = `${name}, you have seen ${activity.viewed} of ${letter.words.length} examples and heard ${activity.heard}. Your speaking tries are practice, not a score.`;
    } else if (matchedWord) {
      response = `${name}, ${matchedWord.word} means ${matchedWord.description.toLowerCase()} ${matchedWord.sentence}`;
    } else {
      response = `${name}, we are learning capital ${letter.letter} and lowercase ${letter.lowercase}. ${letter.letter} is a ${category}. Try listening to ${sample.word}.`;
    }

    return {
      unit: makeUnit(letter),
      matched: true,
      text: response,
      localOnly: true,
    };
  }
}

export default AlphabetTutorService;
