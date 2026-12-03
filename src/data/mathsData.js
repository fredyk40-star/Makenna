/**
 * Early Maths Builder - generated, bounded practice for young learners.
 */

export const MATHS_TOPICS = [
  {
    id: 'addition',
    title: 'Addition',
    description: 'Learn to add numbers together!',
    icon: '➕',
    route: '/maths/addition',
    color: 'from-green-400 to-blue-400',
    difficulty: 1,
    maxNumber: 20
  },
  {
    id: 'subtraction',
    title: 'Subtraction',
    description: 'Learn to take numbers away!',
    icon: '➖',
    route: '/maths/subtraction',
    color: 'from-red-400 to-orange-400',
    difficulty: 1,
    maxNumber: 20
  },
  {
    id: 'counting',
    title: 'Counting Practice',
    description: 'Count objects and numbers!',
    icon: '🔢',
    route: '/maths/counting',
    color: 'from-yellow-400 to-orange-400',
    difficulty: 1,
    maxNumber: 20
  },
  {
    id: 'compare',
    title: 'Compare Numbers',
    description: 'Learn greater than, less than, and equal!',
    icon: '⚖️',
    route: '/maths/compare',
    color: 'from-purple-400 to-pink-400',
    difficulty: 2,
    maxNumber: 20
  }
];

const ADDITION_CONTEXTS = [
  { id: 'apples', singular: 'apple', plural: 'apples', emoji: '🍎' },
  { id: 'mangoes', singular: 'mango', plural: 'mangoes', emoji: '🥭' },
  { id: 'stars', singular: 'star', plural: 'stars', emoji: '⭐' },
  { id: 'balls', singular: 'ball', plural: 'balls', emoji: '⚽' },
  { id: 'shells', singular: 'shell', plural: 'shells', emoji: '🐚' },
];

const SUBTRACTION_CONTEXTS = [
  { id: 'plantains', singular: 'plantain', plural: 'plantains', emoji: '🍌' },
  { id: 'birds', singular: 'bird', plural: 'birds', emoji: '🐦' },
  { id: 'flowers', singular: 'flower', plural: 'flowers', emoji: '🌼' },
];

const COMPARISON_CONTEXTS = [
  { id: 'oranges', singular: 'orange', plural: 'oranges', emoji: '🍊' },
  { id: 'books', singular: 'book', plural: 'books', emoji: '📚' },
];

export const COUNTING_ITEMS = [
  { id: 'mango', emoji: '🥭', singular: 'mango', label: 'mangoes' },
  { id: 'goat', emoji: '🐐', singular: 'goat', label: 'goats' },
  { id: 'ball', emoji: '⚽', singular: 'ball', label: 'balls' },
  { id: 'plantain', emoji: '🍌', singular: 'plantain', label: 'plantains' },
  { id: 'star', emoji: '⭐', singular: 'star', label: 'stars' },
  { id: 'fish', emoji: '🐟', singular: 'fish', label: 'fish' },
  { id: 'apple', emoji: '🍎', singular: 'apple', label: 'apples' },
  { id: 'orange', emoji: '🍊', singular: 'orange', label: 'oranges' },
  { id: 'cocoa-pod', emoji: '🌰', singular: 'cocoa pod', label: 'cocoa pods' },
  { id: 'flower', emoji: '🌼', singular: 'flower', label: 'flowers' },
  { id: 'bird', emoji: '🐦', singular: 'bird', label: 'birds' },
  { id: 'butterfly', emoji: '🦋', singular: 'butterfly', label: 'butterflies' },
  { id: 'leaf', emoji: '🍃', singular: 'leaf', label: 'leaves' },
  { id: 'shell', emoji: '🐚', singular: 'shell', label: 'shells' },
  { id: 'book', emoji: '📚', singular: 'book', label: 'books' },
  { id: 'pencil', emoji: '✏️', singular: 'pencil', label: 'pencils' },
  { id: 'drum', emoji: '🥁', singular: 'drum', label: 'drums' },
  { id: 'kite', emoji: '🪁', singular: 'kite', label: 'kites' },
  { id: 'shoe', emoji: '👟', singular: 'shoe', label: 'shoes' },
  { id: 'egg', emoji: '🥚', singular: 'egg', label: 'eggs' },
  { id: 'cloud', emoji: '☁️', singular: 'cloud', label: 'clouds' },
  { id: 'boat', emoji: '⛵', singular: 'boat', label: 'boats' },
  { id: 'car', emoji: '🚗', singular: 'car', label: 'cars' },
  { id: 'house', emoji: '🏠', singular: 'house', label: 'houses' },
  { id: 'clock', emoji: '🕒', singular: 'clock', label: 'clocks' },
  { id: 'carrot', emoji: '🥕', singular: 'carrot', label: 'carrots' },
  { id: 'cup', emoji: '🥤', singular: 'cup', label: 'cups' },
  { id: 'dog', emoji: '🐶', singular: 'dog', label: 'dogs' },
  { id: 'cat', emoji: '🐱', singular: 'cat', label: 'cats' },
  { id: 'coconut', emoji: '🥥', singular: 'coconut', label: 'coconuts' },
];

const makeAdditionBank = () => ADDITION_CONTEXTS.flatMap((context) =>
  Array.from({ length: 11 }, (_, a) =>
    Array.from({ length: 11 }, (_, b) => ({
      id: `add-${context.id}-${a}-${b}`,
      a,
      b,
      answer: a + b,
      contextId: context.id,
      emoji: context.emoji,
      prompt: `You have ${a} ${a === 1 ? context.singular : context.plural} and get ${b} more. How many ${context.plural} are there altogether?`,
    })).filter((question) => question.answer <= 20)
  ).flat()
);

const makeSubtractionBank = () => SUBTRACTION_CONTEXTS.flatMap((context) =>
  Array.from({ length: 21 }, (_, a) =>
    Array.from({ length: a + 1 }, (_, b) => ({
      id: `subtract-${context.id}-${a}-${b}`,
      a,
      b,
      answer: a - b,
      contextId: context.id,
      emoji: context.emoji,
      prompt: `You have ${a} ${a === 1 ? context.singular : context.plural}. Take away ${b}. How many ${context.plural} are left?`,
    }))
  ).flat()
);

export const COUNTING_PROBLEMS = COUNTING_ITEMS.flatMap((item) =>
  Array.from({ length: 10 }, (_, index) => {
    const targetCount = index + 1;
    return [
      {
        id: `count-${item.id}-${targetCount}-count`,
        targetCount,
        itemType: item,
        prompt: `Count ${targetCount} ${item.label}.`,
      },
      {
        id: `count-${item.id}-${targetCount}-find`,
        targetCount,
        itemType: item,
        prompt: `Can you find ${targetCount} ${item.label}?`,
      },
    ];
  }).flat()
);

export const COMPARISON_PROBLEMS = COMPARISON_CONTEXTS.flatMap((context) =>
  Array.from({ length: 20 }, (_, aIndex) =>
    Array.from({ length: 20 }, (_, bIndex) => {
      const a = aIndex + 1;
      const b = bIndex + 1;
      return {
        id: `compare-${context.id}-${a}-${b}`,
        a,
        b,
        correct: a > b ? '>' : a < b ? '<' : '=',
        contextId: context.id,
        emoji: context.emoji,
        prompt: `Compare ${a} ${context.plural} with ${b} ${context.plural}. Which sign belongs between them?`,
        options: ['>', '<', '='],
      };
    })
  ).flat()
);

export const ADDITION_PROBLEMS = makeAdditionBank();
export const SUBTRACTION_PROBLEMS = makeSubtractionBank();

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

const questionQueues = new Map();
const nextQuestion = (key, questions) => {
  let queue = questionQueues.get(key);
  if (!queue?.length) {
    queue = shuffle(questions);
    questionQueues.set(key, queue);
  }
  return queue.pop();
};

const numericOptions = (answer, maximum) => {
  const range = Math.max(0, Math.floor(maximum));
  const distractors = shuffle(
    Array.from({ length: range + 1 }, (_, number) => number)
      .filter((number) => number !== answer)
  ).slice(0, 3);
  return shuffle([answer, ...distractors]);
};

export const generateAdditionProblem = (max = 20) => {
  const maximum = Math.max(0, Math.floor(max));
  const eligible = ADDITION_PROBLEMS.filter((question) => question.answer <= maximum);
  const question = nextQuestion(`addition-${maximum}`, eligible);
  return { ...question, options: numericOptions(question.answer, maximum) };
};

export const generateSubtractionProblem = (max = 20) => {
  const maximum = Math.max(0, Math.floor(max));
  const eligible = SUBTRACTION_PROBLEMS.filter((question) => question.a <= maximum);
  const question = nextQuestion(`subtraction-${maximum}`, eligible);
  return { ...question, options: numericOptions(question.answer, maximum) };
};

export const generateCountingProblem = () => nextQuestion('counting', COUNTING_PROBLEMS);

export const generateCompareProblem = (max = 20) => {
  const maximum = Math.max(1, Math.floor(max));
  const eligible = COMPARISON_PROBLEMS.filter(
    (question) => question.a <= maximum && question.b <= maximum
  );
  return nextQuestion(`compare-${maximum}`, eligible);
};
