const featuredStories = [
  {
    id: 'a-story',
    title: "Ava's Apple Adventure",
    letter: 'A',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 6,
    category: 'adventure',
    description: 'Ava explores a forest and learns to care for the places she visits.',
    coverEmoji: '🍎',
    pageCount: 8,
    packId: 'featured',
    hero: 'Ava',
    friend: 'a forest bird',
    place: 'the forest clearing',
    goal: 'find a ripe apple',
    obstacle: 'the apples are high in the branches',
    helper: 'a squirrel watching from a safe distance',
    tool: 'a woven basket',
    solution: 'choose a low, ripe apple and leave plenty for wildlife',
    lesson: 'explore nature gently and take only what you need'
  },
  {
    id: 'b-story',
    title: 'Ben and the Blue Bird',
    letter: 'B',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 6,
    category: 'animals',
    description: 'Ben learns that helping a wild bird means staying calm and asking an adult.',
    coverEmoji: '🐦',
    pageCount: 8,
    packId: 'featured',
    hero: 'Ben',
    friend: 'a tiny blue bird',
    place: 'the garden',
    goal: 'make sure a young bird is safe',
    obstacle: 'the bird is away from its nest',
    helper: 'a grown-up and a wildlife helper',
    tool: 'a quiet place to watch',
    solution: 'ask an adult for help and give the bird space',
    lesson: 'kindness to wild animals is gentle and careful'
  },
  {
    id: 'c-story',
    title: 'Coco the Clever Cat',
    letter: 'C',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 6,
    category: 'animals',
    description: 'Coco follows clues to find her food and practices waiting safely.',
    coverEmoji: '🐱',
    pageCount: 8,
    packId: 'featured',
    hero: 'Coco',
    friend: 'her caring family',
    place: 'the kitchen',
    goal: 'find her missing fish',
    obstacle: 'the fish is not in its usual place',
    helper: 'a grown-up who knows where the food belongs',
    tool: 'her sharp nose and patient paws',
    solution: 'follow the smell, meow for help, and wait for her bowl',
    lesson: 'cleverness means noticing clues and making safe choices'
  },
  {
    id: 'd-story',
    title: 'Daisy and the Dinosaur',
    letter: 'D',
    level: 2,
    difficulty: 'medium',
    estimatedTime: 6,
    category: 'adventure',
    description: 'Daisy turns a tiny toy dinosaur into a caring garden adventure.',
    coverEmoji: '🦕',
    pageCount: 8,
    packId: 'featured',
    hero: 'Daisy',
    friend: 'a tiny toy dinosaur named Dino',
    place: 'the garden',
    goal: 'give Dino a safe home in her story',
    obstacle: 'Dino needs a dry place and a path past the seedlings',
    helper: 'a grown-up who tends the garden',
    tool: 'a small box and a drawing notebook',
    solution: 'keep the toy dry and imagine its next adventure',
    lesson: 'imagination and care can grow together'
  }
];

const heroes = [
  { name: 'Ari', emoji: '🧒', quality: 'notices small details' },
  { name: 'Mila', emoji: '👧', quality: 'asks thoughtful questions' },
  { name: 'Kofi', emoji: '🧒', quality: 'keeps trying when plans change' },
  { name: 'Nia', emoji: '👧', quality: 'listens carefully to others' },
  { name: 'Leo', emoji: '🧒', quality: 'shares ideas with a smile' },
  { name: 'Amara', emoji: '👧', quality: 'notices when someone needs help' },
  { name: 'Tariq', emoji: '🧒', quality: 'likes to make a careful plan' },
  { name: 'Zuri', emoji: '👧', quality: 'finds joy in learning new things' }
];

const places = [
  { name: 'the Bluebell Meadow', detail: 'where purple flowers nodded in the breeze', emoji: '🌼' },
  { name: 'the Pebble Beach', detail: 'where smooth stones shone beside the water', emoji: '🏖️' },
  { name: 'the Old Oak Park', detail: 'where a wide tree made a cool patch of shade', emoji: '🌳' },
  { name: 'the Lantern Market', detail: 'where bright stalls filled a friendly square', emoji: '🏮' },
  { name: 'the Cloud Hill Trail', detail: 'where soft clouds drifted over the path', emoji: '⛰️' },
  { name: 'the Little River Bend', detail: 'where clear water curled around green reeds', emoji: '🌿' },
  { name: 'the Sunflower Garden', detail: 'where tall golden flowers faced the sun', emoji: '🌻' },
  { name: 'the Starry Hill', detail: 'where the evening sky looked extra wide', emoji: '🌠' }
];

const companions = [
  { name: 'Pip', kind: 'a curious rabbit', emoji: '🐇' },
  { name: 'Bongo', kind: 'a gentle dog', emoji: '🐕' },
  { name: 'Mimi', kind: 'a bright little bird', emoji: '🐦' },
  { name: 'Turtle', kind: 'a patient tortoise', emoji: '🐢' },
  { name: 'Safi', kind: 'a friendly goat', emoji: '🐐' },
  { name: 'Mango', kind: 'a playful monkey', emoji: '🐒' },
  { name: 'Dot', kind: 'a small spotted cat', emoji: '🐈' },
  { name: 'Kiki', kind: 'a clever parrot', emoji: '🦜' }
];

const storyArcs = [
  {
    packId: 'pack-01',
    category: 'adventure',
    suffix: 'and the Missing Map',
    emoji: '🗺️',
    goal: 'find the path to a community picnic',
    obstacle: 'a picture on the map has been smudged by rain',
    solution: 'compare safe landmarks and ask a park helper',
    lesson: 'slow down, notice clues, and ask for help when you need it',
    theme: 'problem solving',
    level: 1,
    difficulty: 'easy'
  },
  {
    packId: 'pack-02',
    category: 'friendship',
    suffix: 'and the Welcome Lantern',
    emoji: '🏮',
    goal: 'help a new neighbor feel welcome',
    obstacle: 'everyone has a different idea about how to help',
    solution: 'listen to the neighbor and make a welcome sign together',
    lesson: 'friendship grows when we listen and include one another',
    theme: 'belonging',
    level: 1,
    difficulty: 'easy'
  },
  {
    packId: 'pack-03',
    category: 'nature',
    suffix: 'and the Thirsty Garden',
    emoji: '🌱',
    goal: 'help a garden get ready for a dry, sunny day',
    obstacle: 'the plants need water but the small watering can is empty',
    solution: 'collect rainwater with an adult and water the roots gently',
    lesson: 'small acts of care can help living things grow',
    theme: 'caring for nature',
    level: 1,
    difficulty: 'easy'
  },
  {
    packId: 'pack-04',
    category: 'courage',
    suffix: 'and the Quiet Crossing',
    emoji: '🌉',
    goal: 'cross a new footbridge to deliver a library book',
    obstacle: 'the bridge looks unfamiliar and makes a creaky sound',
    solution: 'hold a trusted grown-up’s hand and cross one calm step at a time',
    lesson: 'being brave can mean asking for support and taking one safe step',
    theme: 'courage',
    level: 2,
    difficulty: 'medium'
  },
  {
    packId: 'pack-05',
    category: 'creativity',
    suffix: 'and the Rainy-Day Invention',
    emoji: '💡',
    goal: 'make a fun game for a rainy afternoon',
    obstacle: 'the first idea uses pieces that are too small to share easily',
    solution: 'draw a new plan and build a simple game from safe household items',
    lesson: 'creative plans can change when we listen and try again',
    theme: 'creative thinking',
    level: 2,
    difficulty: 'medium'
  },
  {
    packId: 'pack-06',
    category: 'community',
    suffix: 'and the Helpful Harvest',
    emoji: '🧺',
    goal: 'help neighbors prepare a shared harvest table',
    obstacle: 'the baskets are mixed up and people are unsure what to do',
    solution: 'make clear labels and invite everyone to choose a helpful task',
    lesson: 'a community works well when everyone can take part',
    theme: 'cooperation',
    level: 2,
    difficulty: 'medium'
  },
  {
    packId: 'pack-07',
    category: 'feelings',
    suffix: 'and the Wobbly First Try',
    emoji: '🪁',
    goal: 'learn to fly a kite on a breezy afternoon',
    obstacle: 'the kite falls whenever the wind changes direction',
    solution: 'practice together, notice the wind, and celebrate each small try',
    lesson: 'patience helps us learn, and mistakes are part of practice',
    theme: 'patience',
    level: 2,
    difficulty: 'medium'
  },
  {
    packId: 'pack-08',
    category: 'discovery',
    suffix: 'and the Honest Discovery',
    emoji: '🔎',
    goal: 'return a shiny button that was found beside the path',
    obstacle: 'the button looks special but nobody knows who it belongs to',
    solution: 'show it to a grown-up and ask nearby helpers before keeping it',
    lesson: 'honesty means caring about what belongs to someone else',
    theme: 'honesty',
    level: 3,
    difficulty: 'hard'
  }
];

const generatedStories = storyArcs.flatMap((arc, arcIndex) =>
  Array.from({ length: 62 }, (_, variant) => {
    const hero = heroes[variant % heroes.length];
    const place = places[Math.floor(variant / heroes.length)];
    const friend = companions[(variant + arcIndex) % companions.length];
    const id = `${arc.packId}-${String(variant + 1).padStart(3, '0')}`;

    return {
      id,
      title: `${hero.name} ${arc.suffix} at ${place.name.replace(/^the /, '')}`,
      description: `${hero.name} and ${friend.name} ${arc.goal} at ${place.name}.`,
      letter: '',
      level: arc.level,
      difficulty: arc.difficulty,
      estimatedTime: 7,
      category: arc.category,
      coverEmoji: arc.emoji,
      pageCount: 8,
      packId: arc.packId,
      arcId: arc.packId,
      variant,
      hero: hero.name,
      heroEmoji: hero.emoji,
      heroQuality: hero.quality,
      friend: friend.name,
      friendKind: friend.kind,
      friendEmoji: friend.emoji,
      place: place.name,
      placeDetail: place.detail,
      placeEmoji: place.emoji,
      goal: arc.goal,
      obstacle: arc.obstacle,
      solution: arc.solution,
      lesson: arc.lesson,
      theme: arc.theme
    };
  })
);

export const STORY_INDEX = Object.freeze([...featuredStories, ...generatedStories]);

export const storyArcMetadata = Object.freeze(
  Object.fromEntries(storyArcs.map((arc) => [arc.packId, arc]))
);
