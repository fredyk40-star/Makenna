import { STORY_INDEX } from '../storyCatalog';

const pageExtensions = [
  'The morning felt full of possibility. {hero} remembered to keep a calm pace and look around before choosing what to do. {friend} stayed close, and together they made sure the path was safe for everyone. They remembered to make kind choices for themselves, their friend, and the place.',
  'A new clue appeared when {hero} listened instead of rushing. {friend} noticed a small detail too. They shared what they saw, checked that their idea made sense, and decided on one careful next step. Each new clue made the next step easier to understand.',
  'The friends talked about the choices they had. {hero} used a kind voice, and {friend} offered another point of view. They learned that a good plan can include more than one idea. A friendly voice helped everyone feel heard.',
  'They tried the next part together. It did not work perfectly the first time, but no one gave up or blamed anyone. They took a breath, looked again, and changed one small part of their plan. Practice made the plan steadier each time.',
  'At {place}, little details helped them understand what was happening. {hero} used a patient eye, while {friend} watched and listened. Their teamwork made a tricky moment feel much easier. Their careful teamwork helped them feel confident.',
  'Before they continued, the friends made sure their choice was safe and thoughtful. They kept the area tidy, treated others gently, and remembered that helping should make things better for everyone. They knew asking for help was a smart choice.',
  'When the plan began to work, {hero} and {friend} shared the good news. They thanked the people who had helped and made room for others to join the happy moment. Everyone had a reason to smile about the result.',
  'As the day ended, {hero} thought about the journey. The goal mattered, but so did listening, trying again, and caring for a friend. {friend} agreed, and they went home proud of what they had learned. The memory would help them make good choices again.'
];

const interpolate = (text, story) =>
  text.replace(/\{(\w+)\}/g, (_, key) => story[key] ?? '');

export const buildStory = (metadata, pageTemplates, vocabulary, eventPhrases) => {
  const pages = pageTemplates.map((template, index) => {
    const text = `${interpolate(template, metadata)} ${interpolate(pageExtensions[index], metadata)}`;
    return {
      pageNumber: index + 1,
      text,
      illustration: [metadata.coverEmoji, metadata.placeEmoji, metadata.friendEmoji][index % 3],
      interactive: {
        tap: {
          action: 'speak',
          text: `${text.split(/[.!?]/, 1)[0]}.`
        }
      }
    };
  });

  const wordCount = pages.reduce(
    (total, page) => total + page.text.trim().split(/\s+/).length,
    0
  );
  const moments = eventPhrases.map((phrase) => interpolate(phrase, metadata));

  return {
    ...metadata,
    author: 'Makenna Learning Lab',
    pages,
    pageCount: pages.length,
    wordCount,
    estimatedTime: Math.max(5, Math.min(10, Math.ceil(wordCount / 100))),
    vocabulary: vocabulary.map((word) => ({ ...word })),
    comprehension: [
      {
        question: `Who is the main character in ${metadata.title}?`,
        type: 'multiple-choice',
        options: [metadata.hero, metadata.friend, 'A visiting teacher', 'A sleepy dragon'],
        correct: 0
      },
      {
        question: `What did ${metadata.hero} need to do?`,
        type: 'multiple-choice',
        options: [metadata.goal, 'Build a castle in one minute', 'Win a race against the sun', 'Find a magic key'],
        correct: 0
      },
      {
        question: 'What helped the friends solve the problem?',
        type: 'multiple-choice',
        options: [metadata.solution, 'Rushing without a plan', 'Leaving the place untidy', 'Ignoring each other'],
        correct: 0
      }
    ],
    sequencing: moments,
    characters: [
      {
        name: metadata.hero,
        description: `${metadata.hero} ${metadata.heroQuality}.`,
        emoji: metadata.heroEmoji
      },
      {
        name: metadata.friend,
        description: `${metadata.friend} is ${metadata.friendKind} and a helpful companion.`,
        emoji: metadata.friendEmoji
      }
    ]
  };
};

export const buildPack = (packId, pageTemplates, vocabulary, eventPhrases) =>
  STORY_INDEX
    .filter((story) => story.packId === packId)
    .map((story) => buildStory(story, pageTemplates, vocabulary, eventPhrases));
