/**
 * Story data for all 26 letters A-Z
 * Each story is designed for early readers (ages 5-8)
 */

const SHORT_STORIES = [
  {
    id: 'a-story',
    title: "Ava's Apple Adventure",
    letter: 'A',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'adventure',
    description: 'Join Ava as she finds a special apple tree in the forest!',
    coverEmoji: '🍎',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Ava woke up to the warm sun shining through her window.',
        illustration: '☀️',
        interactive: {
          tap: { action: 'animate', target: 'sun', effect: 'shine' }
        }
      },
      {
        pageNumber: 2,
        text: '"Today is a perfect day for an adventure!" said Ava.',
        illustration: '🌳',
        interactive: {
          tap: { action: 'speak', text: 'Adventure!' }
        }
      },
      {
        pageNumber: 3,
        text: 'She walked into the forest and saw a big apple tree.',
        illustration: '🌲',
        interactive: {
          tap: { action: 'animate', target: 'tree', effect: 'sway' }
        }
      },
      {
        pageNumber: 4,
        text: 'The tree was full of bright red apples.',
        illustration: '🍎',
        interactive: {
          tap: { action: 'speak', text: 'Red apples!' }
        }
      },
      {
        pageNumber: 5,
        text: '"I will pick the biggest apple!" said Ava.',
        illustration: '🧺',
        interactive: {
          tap: { action: 'animate', target: 'basket', effect: 'bounce' }
        }
      },
      {
        pageNumber: 6,
        text: 'She picked a big, juicy apple and took a bite.',
        illustration: '😋',
        interactive: {
          tap: { action: 'speak', text: 'Yummy!' }
        }
      },
      {
        pageNumber: 7,
        text: '"This is the best apple ever!" Ava said with a smile.',
        illustration: '😊',
        interactive: {
          tap: { action: 'animate', target: 'smile', effect: 'glow' }
        }
      },
      {
        pageNumber: 8,
        text: 'Ava went home happy, with her apple and a wonderful memory.',
        illustration: '🏠',
        interactive: {
          tap: { action: 'speak', text: 'Home sweet home!' }
        }
      }
    ],
    vocabulary: [
      { word: 'adventure', definition: 'A fun and exciting experience', emoji: '🚀' },
      { word: 'forest', definition: 'A place with many trees and animals', emoji: '🌲' },
      { word: 'apple', definition: 'A round fruit that can be red, green, or yellow', emoji: '🍎' }
    ],
    comprehension: [
      {
        question: 'What did Ava find in the forest?',
        type: 'multiple-choice',
        options: ['An apple tree', 'A banana tree', 'A flower', 'A bird'],
        correct: 0
      },
      {
        question: 'What color were the apples?',
        type: 'multiple-choice',
        options: ['Green', 'Red', 'Yellow', 'Blue'],
        correct: 1
      },
      {
        question: 'How did Ava feel at the end of the story?',
        type: 'multiple-choice',
        options: ['Sad', 'Happy', 'Scared', 'Tired'],
        correct: 1
      },
      {
        question: 'What did Ava pick from the tree?',
        type: 'multiple-choice',
        options: ['A flower', 'A leaf', 'An apple', 'A bird'],
        correct: 2
      }
    ],
    sequencing: [
      'Ava woke up',
      'Ava walked to the forest',
      'Ava saw the apple tree',
      'Ava picked the biggest apple',
      'Ava went home happy'
    ],
    characters: [
      {
        name: 'Ava',
        description: 'A curious and adventurous girl who loves exploring nature.',
        emoji: '👧'
      }
    ]
  },
  {
    id: 'b-story',
    title: "Ben and the Blue Bird",
    letter: 'B',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Ben finds a baby blue bird and helps it learn to fly!',
    coverEmoji: '🐦',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Ben was playing in the garden when he heard a tiny sound.',
        illustration: '🌺',
        interactive: {
          tap: { action: 'speak', text: 'What was that sound?' }
        }
      },
      {
        pageNumber: 2,
        text: '"Tweet, tweet!" It was a baby blue bird.',
        illustration: '🐦',
        interactive: {
          tap: { action: 'animate', target: 'bird', effect: 'chirp' }
        }
      },
      {
        pageNumber: 3,
        text: 'The little bird had fallen from its nest.',
        illustration: '🪺',
        interactive: {
          tap: { action: 'speak', text: 'Poor little bird!' }
        }
      },
      {
        pageNumber: 4,
        text: '"I will help you," said Ben. He gently picked up the bird.',
        illustration: '🤲',
        interactive: {
          tap: { action: 'animate', target: 'hands', effect: 'gentle' }
        }
      },
      {
        pageNumber: 5,
        text: 'Ben found a ladder and carefully put the bird back in its nest.',
        illustration: '🪜',
        interactive: {
          tap: { action: 'speak', text: 'Be careful!' }
        }
      },
      {
        pageNumber: 6,
        text: 'The mama bird came back and sang a happy song.',
        illustration: '🎵',
        interactive: {
          tap: { action: 'animate', target: 'notes', effect: 'float' }
        }
      },
      {
        pageNumber: 7,
        text: '"Goodbye, little bird! Learn to fly!" Ben waved.',
        illustration: '👋',
        interactive: {
          tap: { action: 'speak', text: 'Goodbye!' }
        }
      },
      {
        pageNumber: 8,
        text: 'Ben smiled, knowing he had helped a friend.',
        illustration: '😊',
        interactive: {
          tap: { action: 'animate', target: 'smile', effect: 'glow' }
        }
      }
    ],
    vocabulary: [
      { word: 'garden', definition: 'A place where flowers and plants grow', emoji: '🌺' },
      { word: 'nest', definition: 'A home that birds build for their eggs', emoji: '🪺' },
      { word: 'ladder', definition: 'A tool with steps for climbing up high', emoji: '🪜' }
    ],
    comprehension: [
      {
        question: 'What sound did Ben hear in the garden?',
        type: 'multiple-choice',
        options: ['Tweet, tweet', 'Quack, quack', 'Meow, meow', 'Ribbit, ribbit'],
        correct: 0
      },
      {
        question: 'Where did the baby bird fall from?',
        type: 'multiple-choice',
        options: ['A tree', 'Its nest', 'The sky', 'A flower'],
        correct: 1
      },
      {
        question: 'What did Ben use to reach the nest?',
        type: 'multiple-choice',
        options: ['A rope', 'A ladder', 'A stick', 'A chair'],
        correct: 1
      },
      {
        question: 'How did Ben feel at the end of the story?',
        type: 'multiple-choice',
        options: ['Sad', 'Tired', 'Happy', 'Angry'],
        correct: 2
      }
    ],
    sequencing: [
      'Ben heard a sound',
      'Ben found a baby bird',
      'Ben picked up the bird',
      'Ben put the bird in its nest',
      'The mama bird sang',
      'Ben waved goodbye'
    ],
    characters: [
      {
        name: 'Ben',
        description: 'A kind boy who helps animals in need.',
        emoji: '👦'
      },
      {
        name: 'Blue Bird',
        description: 'A tiny baby bird with blue feathers.',
        emoji: '🐦'
      }
    ]
  },
  {
    id: 'c-story',
    title: "Coco the Clever Cat",
    letter: 'C',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Coco the cat uses her cleverness to find the missing fish!',
    coverEmoji: '🐱',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Coco the cat was hungry. She looked for her fish.',
        illustration: '🐟',
        interactive: {
          tap: { action: 'speak', text: 'Where is my fish?' }
        }
      },
      {
        pageNumber: 2,
        text: '"The fish is gone!" Coco said. "I must find it!"',
        illustration: '❓',
        interactive: {
          tap: { action: 'animate', target: 'question', effect: 'pulse' }
        }
      },
      {
        pageNumber: 3,
        text: 'Coco followed the fishy smell into the kitchen.',
        illustration: '👃',
        interactive: {
          tap: { action: 'speak', text: 'I smell fish!' }
        }
      },
      {
        pageNumber: 4,
        text: 'There on the table was the fish!',
        illustration: '🍽️',
        interactive: {
          tap: { action: 'animate', target: 'table', effect: 'bounce' }
        }
      },
      {
        pageNumber: 5,
        text: 'Coco was very happy. She ate the fish and purred.',
        illustration: '😺',
        interactive: {
          tap: { action: 'speak', text: 'Purr... Purr...' }
        }
      }
    ],
    vocabulary: [
      { word: 'clever', definition: 'Very smart and quick to learn', emoji: '🧠' },
      { word: 'hungry', definition: 'Feeling like you need to eat', emoji: '🍽️' },
      { word: 'purred', definition: 'A soft, rumbling sound that cats make when happy', emoji: '😺' }
    ],
    comprehension: [
      {
        question: 'What was Coco looking for?',
        type: 'multiple-choice',
        options: ['A mouse', 'A fish', 'A bird', 'A toy'],
        correct: 1
      },
      {
        question: 'Where did Coco find the fish?',
        type: 'multiple-choice',
        options: ['In the garden', 'On the table', 'In the box', 'Under the bed'],
        correct: 1
      },
      {
        question: 'How did Coco feel at the end?',
        type: 'multiple-choice',
        options: ['Sad', 'Angry', 'Happy', 'Scared'],
        correct: 2
      }
    ],
    sequencing: [
      'Coco was hungry',
      'Coco smelled the fish',
      'Coco followed the smell',
      'Coco found the fish',
      'Coco ate the fish'
    ],
    characters: [
      {
        name: 'Coco',
        description: 'A clever cat who loves fish and solving mysteries.',
        emoji: '🐱'
      }
    ]
  },
  {
    id: 'd-story',
    title: "Daisy and the Dinosaur",
    letter: 'D',
    level: 2,
    difficulty: 'medium',
    estimatedTime: 6,
    category: 'adventure',
    description: 'Daisy discovers a tiny dinosaur in her backyard!',
    coverEmoji: '🦕',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Daisy was digging in the garden when she found something strange.',
        illustration: '🪴',
        interactive: {
          tap: { action: 'speak', text: 'What is this?' }
        }
      },
      {
        pageNumber: 2,
        text: 'It was a tiny, baby dinosaur!',
        illustration: '🦕',
        interactive: {
          tap: { action: 'animate', target: 'dino', effect: 'roar' }
        }
      },
      {
        pageNumber: 3,
        text: '"Hello, little one," Daisy said. The dinosaur chirped.',
        illustration: '👋',
        interactive: {
          tap: { action: 'speak', text: 'Chirp, chirp!' }
        }
      },
      {
        pageNumber: 4,
        text: 'Daisy fed the dinosaur leaves and gave it water.',
        illustration: '🌿',
        interactive: {
          tap: { action: 'animate', target: 'leaves', effect: 'float' }
        }
      },
      {
        pageNumber: 5,
        text: 'The dinosaur grew bigger and bigger each day.',
        illustration: '📏',
        interactive: {
          tap: { action: 'speak', text: 'You are growing!' }
        }
      },
      {
        pageNumber: 6,
        text: 'Soon, it was time for the dinosaur to go home.',
        illustration: '🌋',
        interactive: {
          tap: { action: 'animate', target: 'volcano', effect: 'rumble' }
        }
      },
      {
        pageNumber: 7,
        text: '"Goodbye, my friend," Daisy said with a tear.',
        illustration: '😢',
        interactive: {
          tap: { action: 'speak', text: 'Goodbye!' }
        }
      },
      {
        pageNumber: 8,
        text: 'Daisy knew she would always remember her dinosaur friend.',
        illustration: '💚',
        interactive: {
          tap: { action: 'animate', target: 'heart', effect: 'beat' }
        }
      }
    ],
    vocabulary: [
      { word: 'dinosaur', definition: 'A very large animal that lived long ago', emoji: '🦕' },
      { word: 'garden', definition: 'A place where flowers and plants grow', emoji: '🌺' },
      { word: 'chirped', definition: 'A short, high-pitched sound', emoji: '🐦' }
    ],
    comprehension: [
      {
        question: 'Where did Daisy find the dinosaur?',
        type: 'multiple-choice',
        options: ['In the house', 'In the garden', 'In the pool', 'In the car'],
        correct: 1
      },
      {
        question: 'What did Daisy feed the dinosaur?',
        type: 'multiple-choice',
        options: ['Meat', 'Leaves', 'Bread', 'Milk'],
        correct: 1
      },
      {
        question: 'Why did the dinosaur have to go home?',
        type: 'multiple-choice',
        options: ['It was too big', 'It was sad', 'It was hungry', 'It was lost'],
        correct: 0
      },
      {
        question: 'How did Daisy feel at the end?',
        type: 'multiple-choice',
        options: ['Angry', 'Happy and sad', 'Scared', 'Tired'],
        correct: 1
      }
    ],
    sequencing: [
      'Daisy found a dinosaur',
      'Daisy fed the dinosaur',
      'The dinosaur grew',
      'The dinosaur went home',
      'Daisy said goodbye'
    ],
    characters: [
      {
        name: 'Daisy',
        description: 'A curious girl who loves animals and adventures.',
        emoji: '👧'
      },
      {
        name: 'Dino',
        description: 'A baby dinosaur who grows up during the story.',
        emoji: '🦕'
      }
    ]
  },
  {
    id: 'e-story',
    title: 'Ellie and the Elephant',
    letter: 'E',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Ellie helps her big elephant friend at the watering hole.',
    coverEmoji: '🐘',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Ellie woke up early in the morning and walked to the big watering hole with her elephant friend.',
        illustration: '☀️',
        interactive: { tap: { action: 'speak', text: 'Where are we going today?' } }
      },
      {
        pageNumber: 2,
        text: 'The elephant was very thirsty after the long walk across the dusty hot path.',
        illustration: '🐘',
        interactive: { tap: { action: 'speak', text: 'The elephant is thirsty.' } }
      },
      {
        pageNumber: 3,
        text: 'Ellie used her small bucket to pour clean water into the big wooden bowl.',
        illustration: '🪣',
        interactive: { tap: { action: 'speak', text: 'Pour the water gently.' } }
      },
      {
        pageNumber: 4,
        text: 'The elephant drank and splashed, so Ellie laughed at the happy cool water.',
        illustration: '💦',
        interactive: { tap: { action: 'speak', text: 'Splash!' } }
      },
      {
        pageNumber: 5,
        text: 'Ellie shared her own water with the elephant and they sat quietly together.',
        illustration: '🤝',
        interactive: { tap: { action: 'speak', text: 'Sharing feels good.' } }
      },
      {
        pageNumber: 6,
        text: 'Other animals came to drink from the watering hole, and Ellie made sure everyone had enough.',
        illustration: '🐐',
        interactive: { tap: { action: 'speak', text: 'Everyone is welcome here.' } }
      },
      {
        pageNumber: 7,
        text: 'Before leaving, Ellie said goodbye to her elephant friend with a big happy smile.',
        illustration: '👋',
        interactive: { tap: { action: 'speak', text: 'Goodbye, friend!' } }
      },
      {
        pageNumber: 8,
        text: 'Ellie walked home happy, knowing her elephant friend was safe and refreshed.',
        illustration: '🏠',
        interactive: { tap: { action: 'speak', text: 'What a lovely day!' } }
      }
    ],
    vocabulary: [
      { word: 'elephant', definition: 'A very big animal that loves water.', emoji: '🐘' },
      { word: 'water', definition: 'The drink animals need to stay healthy.', emoji: '💧' },
      { word: 'bucket', definition: 'A small tool for carrying water.', emoji: '🪣' }
    ],
    comprehension: [
      { question: 'What did Ellie use to give the elephant water?', type: 'multiple-choice', options: ['A bucket', 'A spoon', 'A cup', 'A plate'], correct: 0 },
      { question: 'What did the elephant do after drinking?', type: 'multiple-choice', options: ['Splashed', 'Sang', 'Jumped', 'Slept'], correct: 0 },
      { question: 'How did Ellie help the elephant?', type: 'multiple-choice', options: ['She poured water', 'She built a bridge', 'She read a story', 'She baked a cake'], correct: 0 },
      { question: 'How did Ellie feel at the end?', type: 'multiple-choice', options: ['Happy', 'Grumpy', 'Scared', 'Tired'], correct: 0 }
    ],
    sequencing: [
      'Ellie walked to the watering hole',
      'Ellie poured the water',
      'The elephant drank',
      'Ellie shared her water',
      'Ellie walked home'
    ],
    characters: [
      { name: 'Ellie', description: 'A kind girl who helps her animal friends.', emoji: '👧' },
      { name: 'Ellie Elephant', description: 'A big gentle elephant who loves water.', emoji: '🐘' }
    ]
  },
  {
    id: 'f-story',
    title: 'Finn and the Fireflies',
    letter: 'F',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'adventure',
    description: 'Finn the fox follows tiny glowing fireflies through the dark field.',
    coverEmoji: '✨',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Finn was walking home when he saw tiny glowing lights in the dark field.',
        illustration: '✨',
        interactive: { tap: { action: 'speak', text: 'What are those little lights?' } }
      },
      {
        pageNumber: 2,
        text: 'The lights were fireflies blinking together in the warm summer night.',
        illustration: '✨',
        interactive: { tap: { action: 'speak', text: 'Look at the fireflies!' } }
      },
      {
        pageNumber: 3,
        text: 'Finn tiptoed quietly so he would not scare the glowing friends away.',
        illustration: '🐾',
        interactive: { tap: { action: 'speak', text: 'Be gentle, little lights.' } }
      },
      {
        pageNumber: 4,
        text: 'He watched them blink in the dark and smiled at their pretty dance.',
        illustration: '😊',
        interactive: { tap: { action: 'speak', text: 'They are beautiful!' } }
      },
      {
        pageNumber: 5,
        text: 'One firefly landed on Finn and made him giggle with a tiny glow.',
        illustration: '😄',
        interactive: { tap: { action: 'speak', text: 'Boop!' } }
      },
      {
        pageNumber: 6,
        text: 'Finn promised to keep the field safe for the fireflies and all its creatures.',
        illustration: '🌳',
        interactive: { tap: { action: 'speak', text: 'We will protect the night.' } }
      },
      {
        pageNumber: 7,
        text: 'When his mom called him home, Finn waved at the twinkling fireflies.',
        illustration: '🏠',
        interactive: { tap: { action: 'speak', text: 'Goodnight, little lights.' } }
      },
      {
        pageNumber: 8,
        text: 'Finn dreamed of the glowing field and the gentle friends he had met.',
        illustration: '💤',
        interactive: { tap: { action: 'speak', text: 'Sleep well, Finn.' } }
      }
    ],
    vocabulary: [
      { word: 'firefly', definition: 'A tiny bug that glows at night.', emoji: '✨' },
      { word: 'night', definition: 'The time when the sky gets dark.', emoji: '🌙' },
      { word: 'glow', definition: 'A soft light that shines gently.', emoji: '💡' }
    ],
    comprehension: [
      { question: 'What did Finn see in the dark field?', type: 'multiple-choice', options: ['Tiny glowing lights', 'A big storm', 'A loud train', 'A falling star'], correct: 0 },
      { question: 'What were the fireflies doing?', type: 'multiple-choice', options: ['Blinking together', 'Swimming', 'Flying high', 'Digging'], correct: 0 },
      { question: 'How did Finn move so he would not scare the fireflies?', type: 'multiple-choice', options: ['He tiptoed quietly', 'He ran fast', 'He shouted', 'He jumped'], correct: 0 },
      { question: 'How did Finn feel watching the fireflies?', type: 'multiple-choice', options: ['Happy', 'Grumpy', 'Sleepy', 'Thirsty'], correct: 0 }
    ],
    sequencing: [
      'Finn saw the fireflies',
      'Finn watched quietly',
      'Finn giggled',
      'Finn waved goodbye',
      'Finn dreamed'
    ],
    characters: [
      { name: 'Finn', description: 'A curious fox who loves quiet adventures.', emoji: '🦊' },
      { name: 'Fireflies', description: 'Tiny glowing friends that blink in the night.', emoji: '✨' }
    ]
  },
  {
    id: 'g-story',
    title: 'Gina and the Garden',
    letter: 'G',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Gina the goat helps the little seeds in the garden grow.',
    coverEmoji: '🥕',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Gina the goat woke up in the sunny meadow and found the little green garden.',
        illustration: '🥕',
        interactive: { tap: { action: 'speak', text: 'What is growing here?' } }
      },
      {
        pageNumber: 2,
        text: 'The garden had tiny seeds planted in the soft brown dirt, and Gina wanted to help.',
        illustration: '🌱',
        interactive: { tap: { action: 'speak', text: 'We can help the seeds!' } }
      },
      {
        pageNumber: 3,
        text: 'Gina used her strong nose to gently push the watering can beside the young plants.',
        illustration: '💧',
        interactive: { tap: { action: 'speak', text: 'Water the seeds.' } }
      },
      {
        pageNumber: 4,
        text: 'Every day Gina checked the garden and pulled one weed so the plants could grow.',
        illustration: '🌼',
        interactive: { tap: { action: 'speak', text: 'Let the plants grow.' } }
      },
      {
        pageNumber: 5,
        text: 'The carrots grew big and sweet, and Gina shared them with the farm friends.',
        illustration: '🥕',
        interactive: { tap: { action: 'speak', text: 'Yum!' } }
      },
      {
        pageNumber: 6,
        text: 'Gina learned that a gentle goat can do big good things for a small garden.',
        illustration: '💚',
        interactive: { tap: { action: 'speak', text: 'Be gentle with growing things.' } }
      },
      {
        pageNumber: 7,
        text: 'The warm sun came out and the garden smelled like fresh earth and green leaves.',
        illustration: '☀️',
        interactive: { tap: { action: 'speak', text: 'What a lovely garden!' } }
      },
      {
        pageNumber: 8,
        text: 'Gina promised to visit the garden every single day after school.',
        illustration: '📅',
        interactive: { tap: { action: 'speak', text: 'I will come back.' } }
      }
    ],
    vocabulary: [
      { word: 'goat', definition: 'A farm animal that eats grass.', emoji: '🐐' },
      { word: 'garden', definition: 'A place where plants grow.', emoji: '🥕' },
      { word: 'seed', definition: 'The small beginning of a plant.', emoji: '🌱' }
    ],
    comprehension: [
      { question: 'What did Gina find in the garden?', type: 'multiple-choice', options: ['Tiny seeds', 'A big rock', 'A lost shoe', 'A broken fence'], correct: 0 },
      { question: 'What did Gina use to help the seeds?', type: 'multiple-choice', options: ['The watering can', 'A shovel', 'A broom', 'A rake'], correct: 0 },
      { question: 'How did Gina feel about the carrots at the end?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 },
      { question: 'What did Gina learn?', type: 'multiple-choice', options: ['Being gentle helps things grow', 'Being loud helps things grow', 'Being fast helps things grow', 'Being big helps things grow'], correct: 0 }
    ],
    sequencing: [
      'Gina found the seeds',
      'Gina watered the seeds',
      'Gina pulled a weed',
      'The carrots grew',
      'Gina shared the carrots'
    ],
    characters: [
      { name: 'Gina', description: 'A gentle goat who loves the garden.', emoji: '🐐' },
      { name: 'Gina Goat', description: 'A helpful farm goat with a big heart.', emoji: '🐐' }
    ]
  },
  {
    id: 'h-story',
    title: 'Henry and the High Hill',
    letter: 'H',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Henry the horse climbs the high hill to see the whole farm.',
    coverEmoji: '⛰️',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Henry the horse woke up and wanted to climb the high hill behind the farm.',
        illustration: '⛰️',
        interactive: { tap: { action: 'speak', text: 'Where are we going today?' } }
      },
      {
        pageNumber: 2,
        text: 'The hill was very steep, and Henry had strong legs, but he was still small.',
        illustration: '🐴',
        interactive: { tap: { action: 'speak', text: 'One step at a time.' } }
      },
      {
        pageNumber: 3,
        text: 'Henry found a friendly path of stones and kept his eyes on the top of the hill.',
        illustration: '🪨',
        interactive: { tap: { action: 'speak', text: 'Look at the path.' } }
      },
      {
        pageNumber: 4,
        text: 'At the top Henry saw the whole farm, the green fields, and the big blue sky.',
        illustration: '🌾',
        interactive: { tap: { action: 'speak', text: 'Wow!' } }
      },
      {
        pageNumber: 5,
        text: 'Henry counted the animals he could see from the very top of the high hill.',
        illustration: '🔢',
        interactive: { tap: { action: 'speak', text: 'Count with me!' } }
      },
      {
        pageNumber: 6,
        text: 'He trotted back down carefully, and his friends were waiting at the farm gate.',
        illustration: '🐴',
        interactive: { tap: { action: 'speak', text: 'Let us go!' } }
      },
      {
        pageNumber: 7,
        text: 'Everyone had a turn at the top, even the smallest pony on the farm.',
        illustration: '🐴',
        interactive: { tap: { action: 'speak', text: 'You can do it too.' } }
      },
      {
        pageNumber: 8,
        text: 'Henry decided the high hill was the best place in the whole wide world.',
        illustration: '🌟',
        interactive: { tap: { action: 'speak', text: 'The best view ever.' } }
      }
    ],
    vocabulary: [
      { word: 'horse', definition: 'A big farm animal that loves to run.', emoji: '🐴' },
      { word: 'hill', definition: 'A raised land that is higher than the ground around it.', emoji: '⛰️' },
      { word: 'view', definition: 'Everything you can see from one place.', emoji: '👀' }
    ],
    comprehension: [
      { question: 'What did Henry want to climb?', type: 'multiple-choice', options: ['The high hill', 'The small pond', 'The tall fence', 'The low bridge'], correct: 0 },
      { question: 'How did Henry get up the hill?', type: 'multiple-choice', options: ['One step at a time', 'One jump', 'One slide', 'One nap'], correct: 0 },
      { question: 'What did Henry see from the top?', type: 'multiple-choice', options: ['The whole farm and sky', 'Just a rock', 'Just a tree', 'Just a cloud'], correct: 0 },
      { question: 'How did Henry feel at the end?', type: 'multiple-choice', options: ['Happy', 'Grumpy', 'Scared', 'Sleepy'], correct: 0 }
    ],
    sequencing: [
      'Henry woke up',
      'Henry started up the hill',
      'Henry reached the top',
      'Henry came down',
      'Henry shared the view'
    ],
    characters: [
      { name: 'Henry', description: 'A kind horse who loves to climb the high hill.', emoji: '🐴' },
      { name: 'Pony', description: 'The smallest pony on the farm.', emoji: '🐴' }
    ]
  },
  {
    id: 'i-story',
    title: 'Ivy and the Long Leaf',
    letter: 'I',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Ivy the inchworm slides along a long leaf in the garden.',
    coverEmoji: '🍃',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Ivy the inchworm woke up on a small green leaf in the garden.',
        illustration: '🍃',
        interactive: { tap: { action: 'speak', text: 'Where am I today?' } }
      },
      {
        pageNumber: 2,
        text: 'The leaf was long and wide, and Ivy wanted to slide along it.',
        illustration: '🍃',
        interactive: { tap: { action: 'speak', text: 'Wheee!' } }
      },
      {
        pageNumber: 3,
        text: 'Ivy inched along the leaf, checking each little edge and curve.',
        illustration: '🍃',
        interactive: { tap: { action: 'speak', text: 'Look at the edges.' } }
      },
      {
        pageNumber: 4,
        text: 'A friendly ant came by and showed Ivy the best part of the leaf.',
        illustration: '🐜',
        interactive: { tap: { action: 'speak', text: 'Follow me!' } }
      },
      {
        pageNumber: 5,
        text: 'They reached the end of the leaf together and celebrated with a tiny dance.',
        illustration: '🕺',
        interactive: { tap: { action: 'speak', text: 'Yay!' } }
      },
      {
        pageNumber: 6,
        text: 'Ivy thanked the ant and carefully crawled back to her own leaf home.',
        illustration: '🍃',
        interactive: { tap: { action: 'speak', text: 'Thank you, friend.' } }
      },
      {
        pageNumber: 7,
        text: 'At night Ivy curled up and dreamed about very long leaves.',
        illustration: '🌙',
        interactive: { tap: { action: 'speak', text: 'Sleep tight.' } }
      },
      {
        pageNumber: 8,
        text: 'The next morning Ivy was ready for another big adventure on the leaf.',
        illustration: '☀️',
        interactive: { tap: { action: 'speak', text: 'Adventure time!' } }
      }
    ],
    vocabulary: [
      { word: 'inchworm', definition: 'A tiny creature that moves in a special way.', emoji: '🐛' },
      { word: 'leaf', definition: 'A flat green part of a plant.', emoji: '🍃' },
      { word: 'garden', definition: 'A place where plants grow.', emoji: '🌱' }
    ],
    comprehension: [
      { question: 'What did Ivy live on?', type: 'multiple-choice', options: ['A leaf', 'A rock', 'A stick', 'A flower'], correct: 0 },
      { question: 'How did Ivy move along the leaf?', type: 'multiple-choice', options: ['Inching carefully', 'Jumping far', 'Swimming fast', 'Flying high'], correct: 0 },
      { question: 'Who helped Ivy?', type: 'multiple-choice', options: ['A friendly ant', 'A big bear', 'A loud frog', 'A busy bee'], correct: 0 },
      { question: 'How did Ivy feel at the end?', type: 'multiple-choice', options: ['Curious', 'Bored', 'Angry', 'Scared'], correct: 0 }
    ],
    sequencing: [
      'Ivy woke up',
      'Ivy started along the leaf',
      'Ivy met the ant',
      'Ivy reached the end',
      'Ivy went home'
    ],
    characters: [
      { name: 'Ivy', description: 'A tiny inchworm who loves long leaves.', emoji: '🐛' },
      { name: 'Ant', description: 'A friendly little helper.', emoji: '🐜' }
    ]
  },
  {
    id: 'j-story',
    title: 'Jessie and the Sparkly Sea',
    letter: 'J',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'sea',
    description: 'Jessie the jellyfish floats in the sparkly sea and helps a little fish.',
    coverEmoji: '🌊',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Jessie the jellyfish lived in the sparkly sea and loved to float.',
        illustration: '🌊',
        interactive: { tap: { action: 'speak', text: 'Where do I live?' } }
      },
      {
        pageNumber: 2,
        text: 'The water was clear and blue, and Jessie could see the little fish.',
        illustration: '🐠',
        interactive: { tap: { action: 'speak', text: 'Look at the fish!' } }
      },
      {
        pageNumber: 3,
        text: 'Jessie drifted with the gentle waves and said hello to the crabs.',
        illustration: '🦀',
        interactive: { tap: { action: 'speak', text: 'Hello, crabs!' } }
      },
      {
        pageNumber: 4,
        text: 'A little fish got caught in a slow current, and Jessie helped it float free.',
        illustration: '🐟',
        interactive: { tap: { action: 'speak', text: 'Hold on, friend!' } }
      },
      {
        pageNumber: 5,
        text: 'Jessie and the fish played tag in the lazy waves until the sun went down.',
        illustration: '🌅',
        interactive: { tap: { action: 'speak', text: 'What fun!' } }
      },
      {
        pageNumber: 6,
        text: 'Jessie glowed softly in the dark water and felt very peaceful.',
        illustration: '✨',
        interactive: { tap: { action: 'speak', text: 'Shhh...' } }
      },
      {
        pageNumber: 7,
        text: 'The moon made the sea sparkle, and Jessie said goodnight to the sea.',
        illustration: '🌙',
        interactive: { tap: { action: 'speak', text: 'Goodnight, sea.' } }
      },
      {
        pageNumber: 8,
        text: 'Jessie rested on the calm sandy bottom and dreamed of floating again.',
        illustration: '🏖️',
        interactive: { tap: { action: 'speak', text: 'Sweet dreams.' } }
      }
    ],
    vocabulary: [
      { word: 'jellyfish', definition: 'A soft sea animal that floats.', emoji: '🪼' },
      { word: 'sea', definition: 'The big water that covers the earth.', emoji: '🌊' },
      { word: 'fish', definition: 'A small water animal that swims.', emoji: '🐟' }
    ],
    comprehension: [
      { question: 'Where does Jessie live?', type: 'multiple-choice', options: ['In the sparkly sea', 'In a tree', 'In a house', 'In a cave'], correct: 0 },
      { question: 'What did Jessie do when a fish got in the current?', type: 'multiple-choice', options: ['Helped it float free', 'Pushed it away', 'Left it there', 'Jumped over it'], correct: 0 },
      { question: 'What made the sea sparkle at night?', type: 'multiple-choice', options: ['The moon', 'The sun', 'The wind', 'The clouds'], correct: 0 },
      { question: 'How did Jessie feel?', type: 'multiple-choice', options: ['Peaceful', 'Angry', 'Scared', 'Sleepy'], correct: 0 }
    ],
    sequencing: [
      'Jessie floated',
      'Jessie saw the fish',
      'Jessie helped',
      'Jessie played',
      'Jessie rested'
    ],
    characters: [
      { name: 'Jessie', description: 'A gentle jellyfish who loves the sea.', emoji: '🪼' },
      { name: 'Fish', description: 'A little fish with a brave heart.', emoji: '🐟' }
    ]
  },
  {
    id: 'k-story',
    title: 'Kai and the Big Bounce',
    letter: 'K',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Kai the kangaroo loves to bounce on his big red hill.',
    coverEmoji: '🦘',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Kai the kangaroo woke up and decided to bounce on his big red hill.',
        illustration: '🦘',
        interactive: { tap: { action: 'speak', text: 'Time to bounce!' } }
      },
      {
        pageNumber: 2,
        text: 'Kai took the biggest jump he could and landed with a happy thump.',
        illustration: '🦘',
        interactive: { tap: { action: 'speak', text: 'Boing!' } }
      },
      {
        pageNumber: 3,
        text: 'He bounced over the grass and waved to the birds on the fence.',
        illustration: '🐦',
        interactive: { tap: { action: 'speak', text: 'Hello, birds!' } }
      },
      {
        pageNumber: 4,
        text: 'Kai bounced higher and higher, and his ears flopped in the wind.',
        illustration: '💨',
        interactive: { tap: { action: 'speak', text: 'Wheee!' } }
      },
      {
        pageNumber: 5,
        text: 'At the top of the hill Kai did the biggest bounce of all.',
        illustration: '⭐',
        interactive: { tap: { action: 'speak', text: 'BOING!' } }
      },
      {
        pageNumber: 6,
        text: 'Then he bounced back down slowly, being careful on the way.',
        illustration: '🦘',
        interactive: { tap: { action: 'speak', text: 'Easy does it.' } }
      },
      {
        pageNumber: 7,
        text: 'His joey watched from the pouch and giggled at every bounce.',
        illustration: '👶',
        interactive: { tap: { action: 'speak', text: 'Boing, boing!' } }
      },
      {
        pageNumber: 8,
        text: 'Kai promised to bounce again tomorrow with his joey.',
        illustration: '🌅',
        interactive: { tap: { action: 'speak', text: 'Bounce time!' } }
      }
    ],
    vocabulary: [
      { word: 'kangaroo', definition: 'A big animal that hops.', emoji: '🦘' },
      { word: 'joey', definition: 'A baby kangaroo.', emoji: '👶' },
      { word: 'hill', definition: 'A raised land that is higher than the ground around it.', emoji: '⛰️' }
    ],
    comprehension: [
      { question: 'Where does Kai bounce?', type: 'multiple-choice', options: ['On his big red hill', 'In the water', 'In the house', 'In the sand'], correct: 0 },
      { question: 'How did Kai land after his big jump?', type: 'multiple-choice', options: ['With a happy thump', 'With a crash', 'With a splash', 'With a cry'], correct: 0 },
      { question: 'Who watched Kai bounce?', type: 'multiple-choice', options: ['His joey', 'His teacher', 'His grandma', 'His robot'], correct: 0 },
      { question: 'How did Kai feel?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 }
    ],
    sequencing: [
      'Kai woke up',
      'Kai took a big jump',
      'Kai waved',
      'Kai bounced higher',
      'Kai came down'
    ],
    characters: [
      { name: 'Kai', description: 'A bouncy kangaroo who loves to jump.', emoji: '🦘' },
      { name: 'Joey', description: 'A little kangaroo who watches with wonder.', emoji: '👶' }
    ]
  },
  {
    id: 'l-story',
    title: 'Lila and the Leafy Picnic',
    letter: 'L',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Lila the ladybug plans a picnic for her garden friends.',
    coverEmoji: '🐞',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Lila the ladybug packed a tiny picnic with her friends on a leafy plate.',
        illustration: '🐞',
        interactive: { tap: { action: 'speak', text: 'What did we pack?' } }
      },
      {
        pageNumber: 2,
        text: 'They had sweet juice, crunchy seeds, and a little bit of dew.',
        illustration: '🍇',
        interactive: { tap: { action: 'speak', text: 'Yummy!' } }
      },
      {
        pageNumber: 3,
        text: 'The picnic spot was under a big leaf, cool and shady and green.',
        illustration: '🍃',
        interactive: { tap: { action: 'speak', text: 'Perfect spot.' } }
      },
      {
        pageNumber: 4,
        text: 'The ants brought crumbs and the beetles brought berries for the picnic.',
        illustration: '🐜',
        interactive: { tap: { action: 'speak', text: 'Thank you!' } }
      },
      {
        pageNumber: 5,
        text: 'Everyone shared the food, and Lila said sharing made it taste better.',
        illustration: '🤝',
        interactive: { tap: { action: 'speak', text: 'Sharing is caring.' } }
      },
      {
        pageNumber: 6,
        text: 'After the picnic Lila counted her friends and gave each one a hug.',
        illustration: '🤗',
        interactive: { tap: { action: 'speak', text: 'Hugs!' } }
      },
      {
        pageNumber: 7,
        text: 'The friends promised to have another picnic next week under the same leaf.',
        illustration: '📅',
        interactive: { tap: { action: 'speak', text: 'See you next week!' } }
      },
      {
        pageNumber: 8,
        text: 'Lila went home happy, full of juice and friends.',
        illustration: '🏠',
        interactive: { tap: { action: 'speak', text: 'What a lovely picnic.' } }
      }
    ],
    vocabulary: [
      { word: 'ladybug', definition: 'A small red beetle with black spots.', emoji: '🐞' },
      { word: 'picnic', definition: 'A fun meal outdoors with friends.', emoji: '🧺' },
      { word: 'leaf', definition: 'A flat green part of a plant.', emoji: '🍃' }
    ],
    comprehension: [
      { question: 'What did Lila pack for the picnic?', type: 'multiple-choice', options: ['Sweet juice and seeds', 'A big cake', 'A whole cow', 'A mountain of rocks'], correct: 0 },
      { question: 'Where was the picnic?', type: 'multiple-choice', options: ['Under a big leaf', 'On a rocket', 'In a volcano', 'On the moon'], correct: 0 },
      { question: 'What did the friends share?', type: 'multiple-choice', options: ['Food', 'Rockets', 'Volcanoes', 'Moon rocks'], correct: 0 },
      { question: 'How did Lila feel?', type: 'multiple-choice', options: ['Happy', 'Grumpy', 'Scared', 'Sleepy'], correct: 0 }
    ],
    sequencing: [
      'Lila packed the picnic',
      'Lila found the spot',
      'Lila shared the food',
      'Lila hugged friends',
      'Lila planned the next picnic'
    ],
    characters: [
      { name: 'Lila', description: 'A cheerful ladybug who loves picnics.', emoji: '🐞' },
      { name: 'Friends', description: 'A group of small garden animals.', emoji: '🧺' }
    ]
  },
  {
    id: 'm-story',
    title: 'Mia and the Mango Tree',
    letter: 'M',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Mia the monkey finds the sweetest mangoes in the big tree.',
    coverEmoji: '🥭',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Mia the monkey woke up in the trees and smelled something sweet in the air.',
        illustration: '🥭',
        interactive: { tap: { action: 'speak', text: 'What is that smell?' } }
      },
      {
        pageNumber: 2,
        text: 'She looked up and saw the big mango tree full of golden mangoes.',
        illustration: '🥭',
        interactive: { tap: { action: 'speak', text: 'Look at the mangoes!' } }
      },
      {
        pageNumber: 3,
        text: 'Mia reached up as high as she could and picked one ripe mango.',
        illustration: '🍈',
        interactive: { tap: { action: 'speak', text: 'Gently now.' } }
      },
      {
        pageNumber: 4,
        text: 'She peeled the mango and shared a piece with her monkey friends below.',
        illustration: '🍊',
        interactive: { tap: { action: 'speak', text: 'Share with friends.' } }
      },
      {
        pageNumber: 5,
        text: 'The monkeys cheered and put on a little dance for the yummy mango.',
        illustration: '💃',
        interactive: { tap: { action: 'speak', text: 'Yay!' } }
      },
      {
        pageNumber: 6,
        text: 'Mia decided the mango tree was the best place in the whole forest.',
        illustration: '🌳',
        interactive: { tap: { action: 'speak', text: 'Best tree ever.' } }
      },
      {
        pageNumber: 7,
        text: 'She told her friends where to find the sweetest mangoes when they are hungry.',
        illustration: '📍',
        interactive: { tap: { action: 'speak', text: 'Follow the smell.' } }
      },
      {
        pageNumber: 8,
        text: 'Mia swung back home happy, with mango juice on her happy face.',
        illustration: '🏠',
        interactive: { tap: { action: 'speak', text: 'What a great day!' } }
      }
    ],
    vocabulary: [
      { word: 'mango', definition: 'A sweet tropical fruit.', emoji: '🥭' },
      { word: 'monkey', definition: 'A playful animal that climbs trees.', emoji: '🐒' },
      { word: 'forest', definition: 'A big area with many trees and animals.', emoji: '🌳' }
    ],
    comprehension: [
      { question: 'What did Mia smell in the morning?', type: 'multiple-choice', options: ['Sweet mangoes', 'Burning fire', 'Bad smell', 'Nothing'], correct: 0 },
      { question: 'Where did Mia find the mangoes?', type: 'multiple-choice', options: ['In the big tree', 'In the river', 'In the cave', 'In the bush'], correct: 0 },
      { question: 'How did Mia feel at the end?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 },
      { question: 'What did Mia share?', type: 'multiple-choice', options: ['A piece of mango', 'A big rock', 'A leaf', 'A stick'], correct: 0 }
    ],
    sequencing: [
      'Mia smelled the mangoes',
      'Mia picked a mango',
      'Mia shared it',
      'The monkeys cheered',
      'Mia swung home'
    ],
    characters: [
      { name: 'Mia', description: 'A happy monkey who loves mangoes.', emoji: '🐒' },
      { name: 'Monkey Friends', description: 'A group of playful monkeys.', emoji: '🥭' }
    ]
  },
  {
    id: 'n-story',
    title: 'Nina and the Lost Nest',
    letter: 'N',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Nina the nightingale helps find a lost nest.',
    coverEmoji: '🐦',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Nina the nightingale woke up and sang a soft song for the morning.',
        illustration: '🐦',
        interactive: { tap: { action: 'speak', text: 'Good morning, world!' } }
      },
      {
        pageNumber: 2,
        text: 'Her friend Pip the sparrow told her that the nest was missing.',
        illustration: '🐤',
        interactive: { tap: { action: 'speak', text: 'We lost the nest!' } }
      },
      {
        pageNumber: 3,
        text: 'Nina sang softly and listened for the little chirps she knew.',
        illustration: '👂',
        interactive: { tap: { action: 'speak', text: 'Listen carefully.' } }
      },
      {
        pageNumber: 4,
        text: 'She followed the sound of the chirps through the tall grass.',
        illustration: '🌾',
        interactive: { tap: { action: 'speak', text: 'Follow the sound.' } }
      },
      {
        pageNumber: 5,
        text: 'The nest was under the big bush all along, safe and sound.',
        illustration: '🌿',
        interactive: { tap: { action: 'speak', text: 'There it is!' } }
      },
      {
        pageNumber: 6,
        text: 'Nina put the eggs back in the nest and sang a happy song.',
        illustration: '🐣',
        interactive: { tap: { action: 'speak', text: 'All safe now.' } }
      },
      {
        pageNumber: 7,
        text: 'Pip thanked Nina, and Nina thanked the bush for keeping the nest safe.',
        illustration: '🤝',
        interactive: { tap: { action: 'speak', text: 'Thank you, friend.' } }
      },
      {
        pageNumber: 8,
        text: 'Nina sang the best song of the day to celebrate being brave.',
        illustration: '🎵',
        interactive: { tap: { action: 'speak', text: 'What a song!' } }
      }
    ],
    vocabulary: [
      { word: 'nest', definition: 'A home that birds build for their eggs.', emoji: '🪺' },
      { word: 'sing', definition: 'To make music with your voice.', emoji: '🎤' },
      { word: 'brave', definition: 'Feeling brave means trying even when scared.', emoji: '💪' }
    ],
    comprehension: [
      { question: 'Who lost the nest?', type: 'multiple-choice', options: ['Pip the sparrow', 'Nina the nightingale', 'A big owl', 'A tiny mouse'], correct: 0 },
      { question: 'How did Nina find the nest?', type: 'multiple-choice', options: ['She listened for chirps', 'She looked under rocks', 'She asked for a map', 'She flew far away'], correct: 0 },
      { question: 'Where was the nest?', type: 'multiple-choice', options: ['Under the big bush', 'On the roof', 'In the lake', 'In the oven'], correct: 0 },
      { question: 'How did Nina feel at the end?', type: 'multiple-choice', options: ['Happy', 'Scared', 'Angry', 'Tired'], correct: 0 }
    ],
    sequencing: [
      'Nina sang',
      'Nina listened',
      'Nina searched',
      'Nina found the nest',
      'Nina sang happily'
    ],
    characters: [
      { name: 'Nina', description: 'A kind nightingale who loves to sing.', emoji: '🐦' },
      { name: 'Pip', description: 'A small sparrow who was worried about the nest.', emoji: '🐤' }
    ]
  },
  {
    id: 'o-story',
    title: 'Oscar and the Moonlight Story',
    letter: 'O',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Oscar the owl tells stories under the moonlight.',
    coverEmoji: '🦉',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Oscar the owl blinked his big eyes and looked out of his tree hole window.',
        illustration: '🦉',
        interactive: { tap: { action: 'speak', text: 'Who is there?' } }
      },
      {
        pageNumber: 2,
        text: 'The moon was bright, and Oscar wanted to tell a story about the night.',
        illustration: '🌙',
        interactive: { tap: { action: 'speak', text: 'Once upon night.' } }
      },
      {
        pageNumber: 3,
        text: 'He told the story of the sleepy stars that twinkled above the trees.',
        illustration: '⭐',
        interactive: { tap: { action: 'speak', text: 'Twinkle, twinkle.' } }
      },
      {
        pageNumber: 4,
        text: 'The little animals below listened with wide eyes and quiet paws.',
        illustration: '🐾',
        interactive: { tap: { action: 'speak', text: 'Listen quietly.' } }
      },
      {
        pageNumber: 5,
        text: 'Oscar made the stars dance in his story, and everyone clapped softly.',
        illustration: '👏',
        interactive: { tap: { action: 'speak', text: 'Brave little claps.' } }
      },
      {
        pageNumber: 6,
        text: 'When the story ended, Oscar flew quietly to his branch for sleep.',
        illustration: '🦉',
        interactive: { tap: { action: 'speak', text: 'Goodnight.' } }
      },
      {
        pageNumber: 7,
        text: 'The moon smiled down, and the night animals felt brave and cozy.',
        illustration: '🌙',
        interactive: { tap: { action: 'speak', text: 'Sleep well.' } }
      },
      {
        pageNumber: 8,
        text: 'Oscar dreamed of the next story he would tell when the moon came back.',
        illustration: '💤',
        interactive: { tap: { action: 'speak', text: 'Sweet dreams.' } }
      }
    ],
    vocabulary: [
      { word: 'owl', definition: 'A night bird with big eyes.', emoji: '🦉' },
      { word: 'moon', definition: 'The bright light in the night sky.', emoji: '🌙' },
      { word: 'story', definition: 'A tale that you tell with words.', emoji: '📖' }
    ],
    comprehension: [
      { question: 'Who tells stories in the night?', type: 'multiple-choice', options: ['Oscar the owl', 'A busy bee', 'A loud frog', 'A fast squirrel'], correct: 0 },
      { question: 'What did Oscar tell about?', type: 'multiple-choice', options: ['The night and stars', 'The daytime and rain', 'The mountains and snow', 'The ocean and boats'], correct: 0 },
      { question: 'How did the animals listen?', type: 'multiple-choice', options: ['Quietly with wide eyes', 'Loudly and fast', 'With closed eyes', 'With angry faces'], correct: 0 },
      { question: 'How did Oscar feel?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 }
    ],
    sequencing: [
      'Oscar woke',
      'Oscar told the story',
      'Oscar made stars dance',
      'Animals listened',
      'Oscar slept'
    ],
    characters: [
      { name: 'Oscar', description: 'An owl who loves bedtime stories.', emoji: '🦉' },
      { name: 'Animals', description: 'A group of little night animals.', emoji: '🐾' }
    ]
  },
  {
    id: 'p-story',
    title: 'Pip and the Snow Slide',
    letter: 'P',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Pip the penguin loves the snowy hill for sledding.',
    coverEmoji: '🐧',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Pip the penguin woke up on the cold snow and wanted to sled down the hill.',
        illustration: '🐧',
        interactive: { tap: { action: 'speak', text: 'Ready for a slide!' } }
      },
      {
        pageNumber: 2,
        text: 'He pushed off with his little flippers and zoomed down the white hill.',
        illustration: '🏂',
        interactive: { tap: { action: 'speak', text: 'Whoosh!' } }
      },
      {
        pageNumber: 3,
        text: 'The snow sprayed up behind him, and Pip laughed at the cold snow.',
        illustration: '❄️',
        interactive: { tap: { action: 'speak', text: 'Whee!' } }
      },
      {
        pageNumber: 4,
        text: 'At the bottom Pip did a little dance on the snowy ground.',
        illustration: '🕺',
        interactive: { tap: { action: 'speak', text: 'Ta-da!' } }
      },
      {
        pageNumber: 5,
        text: 'His penguin friends joined the sledding, and they all had turns.',
        illustration: '🐧',
        interactive: { tap: { action: 'speak', text: 'Your turn!' } }
      },
      {
        pageNumber: 6,
        text: 'They sledded carefully and helped each other stop at the bottom.',
        illustration: '🛑',
        interactive: { tap: { action: 'speak', text: 'Stop here.' } }
      },
      {
        pageNumber: 7,
        text: 'When the snow began to fall again, Pip and his friends went inside.',
        illustration: '🏠',
        interactive: { tap: { action: 'speak', text: 'Time to warm up.' } }
      },
      {
        pageNumber: 8,
        text: 'Pip snuggled in his igloo and dreamed of the next snowy hill.',
        illustration: '🧊',
        interactive: { tap: { action: 'speak', text: 'Sweet dreams.' } }
      }
    ],
    vocabulary: [
      { word: 'penguin', definition: 'A cold weather bird that slides on snow.', emoji: '🐧' },
      { word: 'snow', definition: 'Frozen soft water that falls as flakes.', emoji: '❄️' },
      { word: 'sled', definition: 'A thing you slide on when there is snow.', emoji: '🛷' }
    ],
    comprehension: [
      { question: 'Where does Pip sled?', type: 'multiple-choice', options: ['On the snowy hill', 'In the hot sand', 'In the rain', 'In the fire'], correct: 0 },
      { question: 'How did Pip go down the hill?', type: 'multiple-choice', options: ['Zoomed on the snow', 'Crawled slowly', 'Swam fast', 'Flew high'], correct: 0 },
      { question: 'Who joined Pip?', type: 'multiple-choice', options: ['His penguin friends', 'His teacher', 'His cat', 'His robot'], correct: 0 },
      { question: 'How did Pip feel?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 }
    ],
    sequencing: [
      'Pip woke up',
      'Pip sledded',
      'Pip laughed',
      'Pip danced',
      'Pip stopped'
    ],
    characters: [
      { name: 'Pip', description: 'A happy penguin who loves sledding.', emoji: '🐧' },
      { name: 'Penguin Friends', description: 'A team of little sledders.', emoji: '🐧' }
    ]
  },
  {
    id: 'q-story',
    title: 'Quack and the Quiet Pond',
    letter: 'Q',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Quack the duck learns to use a quiet voice at the pond.',
    coverEmoji: '🦆',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Quack the duck loved the quiet pond and all its sleepy lily pads.',
        illustration: '🦆',
        interactive: { tap: { action: 'speak', text: 'What a calm pond.' } }
      },
      {
        pageNumber: 2,
        text: 'But Quack always quacked too loudly and scared the little frogs.',
        illustration: '🐸',
        interactive: { tap: { action: 'speak', text: 'Ribbit.' } }
      },
      {
        pageNumber: 3,
        text: 'The frogs asked Quack to try a quieter quack, just a soft quack.',
        illustration: '🐸',
        interactive: { tap: { action: 'speak', text: 'A soft quack.' } }
      },
      {
        pageNumber: 4,
        text: 'Quack practiced and practiced until his quack was gentle and kind.',
        illustration: '🦆',
        interactive: { tap: { action: 'speak', text: 'Quack softly.' } }
      },
      {
        pageNumber: 5,
        text: 'The frogs were happy, and the pond felt peaceful again.',
        illustration: '🐸',
        interactive: { tap: { action: 'speak', text: 'Thank you, Quack.' } }
      },
      {
        pageNumber: 6,
        text: 'Quack quacked a gentle hello to the frogs, and they all said hello back.',
        illustration: '🦆',
        interactive: { tap: { action: 'speak', text: 'Hello, friends.' } }
      },
      {
        pageNumber: 7,
        text: 'The pond animals all took quiet naps together, and Quack took one too.',
        illustration: '😴',
        interactive: { tap: { action: 'speak', text: 'Shhh.' } }
      },
      {
        pageNumber: 8,
        text: 'Quack learned that a quiet voice can be just as friendly as a loud one.',
        illustration: '🌙',
        interactive: { tap: { action: 'speak', text: 'Goodnight, pond.' } }
      }
    ],
    vocabulary: [
      { word: 'duck', definition: 'A water bird that swims and quacks.', emoji: '🦆' },
      { word: 'quiet', definition: 'A quiet voice is a calm voice.', emoji: '🤫' },
      { word: 'pond', definition: 'A small quiet body of water.', emoji: '🌊' }
    ],
    comprehension: [
      { question: 'Why did the frogs ask Quack to be quiet?', type: 'multiple-choice', options: ['So the pond would feel calm', 'So Quack could fly', 'So the sun would set', 'So the grass would grow'], correct: 0 },
      { question: 'How did Quack learn to quack?', type: 'multiple-choice', options: ['Practice with a gentle voice', 'Practice with a big voice', 'Practice with no voice', 'Practice with a scary voice'], correct: 0 },
      { question: 'How did the frogs feel after Quack listened?', type: 'multiple-choice', options: ['Happy', 'Angry', 'Scared', 'Sleepy'], correct: 0 },
      { question: 'What did Quack learn?', type: 'multiple-choice', options: ['A quiet voice is friendly', 'A loud voice is friendly', 'Only ducks can quack', 'Quacks are loud'], correct: 0 }
    ],
    sequencing: [
      'Quack quacked loudly',
      'Frogs asked softly',
      'Quack practiced',
      'Quack quacked gently',
      'Frogs were happy'
    ],
    characters: [
      { name: 'Quack', description: 'A friendly duck who is learning.', emoji: '🦆' },
      { name: 'Frogs', description: 'A group of little pond frogs.', emoji: '🐸' }
    ]
  },
  {
    id: 'r-story',
    title: 'Ruby and the Rainbow Garden',
    letter: 'R',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Ruby the rabbit hops through the rainbow garden to find red radishes.',
    coverEmoji: '🐇',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Ruby the rabbit hopped through the rainbow garden looking for red radishes.',
        illustration: '🐇',
        interactive: { tap: { action: 'speak', text: 'Where are the radishes?' } }
      },
      {
        pageNumber: 2,
        text: 'The garden had rows of red, orange, yellow, green, blue, and purple plants.',
        illustration: '🌈',
        interactive: { tap: { action: 'speak', text: 'Look at all the colors!' } }
      },
      {
        pageNumber: 3,
        text: 'Ruby found the red radishes at the very end of the red row.',
        illustration: '🍎',
        interactive: { tap: { action: 'speak', text: 'There they are!' } }
      },
      {
        pageNumber: 4,
        text: 'She picked two small radishes and gave one to her friend the mouse.',
        illustration: '🐭',
        interactive: { tap: { action: 'speak', text: 'Share, Ruby.' } }
      },
      {
        pageNumber: 5,
        text: 'Ruby washed the radishes and ate them with a happy crunch.',
        illustration: '🥕',
        interactive: { tap: { action: 'speak', text: 'Crunch!' } }
      },
      {
        pageNumber: 6,
        text: 'She hopped home through the rainbow garden and drew a picture of it.',
        illustration: '✏️',
        interactive: { tap: { action: 'speak', text: 'Draw the garden.' } }
      },
      {
        pageNumber: 7,
        text: 'Ruby showed her drawing to the garden animals, and they all laughed happily.',
        illustration: '😄',
        interactive: { tap: { action: 'speak', text: 'Hooray!' } }
      },
      {
        pageNumber: 8,
        text: 'Ruby decided the rainbow garden was the best place to hop and play.',
        illustration: '🌈',
        interactive: { tap: { action: 'speak', text: 'Best garden ever.' } }
      }
    ],
    vocabulary: [
      { word: 'rabbit', definition: 'A small animal that hops.', emoji: '🐇' },
      { word: 'rainbow', definition: 'A ring of colors in the sky.', emoji: '🌈' },
      { word: 'radish', definition: 'A red crunchy root vegetable.', emoji: '🥕' }
    ],
    comprehension: [
      { question: 'What did Ruby look for?', type: 'multiple-choice', options: ['Red radishes', 'Blue apples', 'Green grapes', 'Yellow corn'], correct: 0 },
      { question: 'How many colors were in the rainbow garden?', type: 'multiple-choice', options: ['Six', 'Two', 'Ten', 'Zero'], correct: 1 },
      { question: 'Who did Ruby share a radish with?', type: 'multiple-choice', options: ['The mouse', 'The owl', 'The frog', 'The bird'], correct: 0 },
      { question: 'How did Ruby feel?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 }
    ],
    sequencing: [
      'Ruby hopped',
      'Ruby found radishes',
      'Ruby shared',
      'Ruby ate',
      'Ruby drew'
    ],
    characters: [
      { name: 'Ruby', description: 'A happy rabbit who loves to hop.', emoji: '🐇' },
      { name: 'Mouse', description: 'A small friend who likes radishes.', emoji: '🐭' }
    ]
  },
  {
    id: 's-story',
    title: 'Sunny and the Secret Acorns',
    letter: 'S',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Sunny the squirrel hides acorns for winter and learns about sharing.',
    coverEmoji: '🌰',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Sunny the squirrel found a pile of shiny acorns in the forest.',
        illustration: '🌰',
        interactive: { tap: { action: 'speak', text: 'What are these?' } }
      },
      {
        pageNumber: 2,
        text: 'She decided to hide them in three secret spots for the cold season.',
        illustration: '🐿️',
        interactive: { tap: { action: 'speak', text: 'Secret spot one!' } }
      },
      {
        pageNumber: 3,
        text: 'Sunny hid acorns under the big oak tree and behind the mossy rock.',
        illustration: '🌳',
        interactive: { tap: { action: 'speak', text: 'Shh!' } }
      },
      {
        pageNumber: 4,
        text: 'When her friends asked, Sunny told them about the acorns she hid.',
        illustration: '🐿️',
        interactive: { tap: { action: 'speak', text: 'I hid acorns!' } }
      },
      {
        pageNumber: 5,
        text: 'Her friends helped her find the secret spots, and they celebrated together.',
        illustration: '🎉',
        interactive: { tap: { action: 'speak', text: 'Hooray!' } }
      },
      {
        pageNumber: 6,
        text: 'Sunny learned that hiding things can be fun, but sharing is better.',
        illustration: '🤝',
        interactive: { tap: { action: 'speak', text: 'Sharing is best.' } }
      },
      {
        pageNumber: 7,
        text: 'The friends put all the acorns together in one cozy basket.',
        illustration: '🧺',
        interactive: { tap: { action: 'speak', text: 'All together!' } }
      },
      {
        pageNumber: 8,
        text: 'Sunny and her friends snacked on acorns and watched the autumn leaves fall.',
        illustration: '🍂',
        interactive: { tap: { action: 'speak', text: 'What a day!' } }
      }
    ],
    vocabulary: [
      { word: 'squirrel', definition: 'A small animal that climbs trees.', emoji: '🐿️' },
      { word: 'acorn', definition: 'A small seed that squirrels like.', emoji: '🌰' },
      { word: 'secret', definition: 'A secret is something special that not everyone knows.', emoji: '🤫' }
    ],
    comprehension: [
      { question: 'What did Sunny find?', type: 'multiple-choice', options: ['Acorns', 'Rocks', 'Feathers', 'Sticks'], correct: 0 },
      { question: 'Where did Sunny hide the acorns?', type: 'multiple-choice', options: ['In secret spots', 'In the lake', 'In the oven', 'In the sky'], correct: 0 },
      { question: 'What did Sunny learn?', type: 'multiple-choice', options: ['Sharing is better than hiding', 'Hiding is better than sharing', 'Acorns are not food', 'Secrets are bad'], correct: 0 },
      { question: 'How did Sunny feel at the end?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 }
    ],
    sequencing: [
      'Sunny found acorns',
      'Sunny hid acorns',
      'Sunny told friends',
      'Friends helped',
      'They shared'
    ],
    characters: [
      { name: 'Sunny', description: 'A curious squirrel who loves acorns.', emoji: '🐿️' },
      { name: 'Friends', description: 'A group of forest friends.', emoji: '🌰' }
    ]
  },
  {
    id: 't-story',
    title: 'Tina and the Tall Tree',
    letter: 'T',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Tina the turtle climbs the tall tree to see the top.',
    coverEmoji: '🌳',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Tina the turtle lived near a very tall tree that touched the clouds.',
        illustration: '🌳',
        interactive: { tap: { action: 'speak', text: 'How tall is that tree?' } }
      },
      {
        pageNumber: 2,
        text: 'Tina wanted to see the top of the tall tree, so she started climbing.',
        illustration: '🐢',
        interactive: { tap: { action: 'speak', text: 'One slow step.' } }
      },
      {
        pageNumber: 3,
        text: 'She moved carefully up the trunk, staying safe and steady.',
        illustration: '🌳',
        interactive: { tap: { action: 'speak', text: 'Stay steady.' } }
      },
      {
        pageNumber: 4,
        text: 'At the top Tina saw the whole valley and the tiny river below.',
        illustration: '🏞️',
        interactive: { tap: { action: 'speak', text: 'Look at the valley!' } }
      },
      {
        pageNumber: 5,
        text: 'A friendly bird flew up and perched beside Tina at the very top.',
        illustration: '🐦',
        interactive: { tap: { action: 'speak', text: 'Hello, friend.' } }
      },
      {
        pageNumber: 6,
        text: 'Tina carefully climbed down, slower than she went up, and felt proud.',
        illustration: '🐢',
        interactive: { tap: { action: 'speak', text: 'Slowly down.' } }
      },
      {
        pageNumber: 7,
        text: 'The other animals cheered for Tina, and she felt brave.',
        illustration: '👏',
        interactive: { tap: { action: 'speak', text: 'Well done!' } }
      },
      {
        pageNumber: 8,
        text: 'Tina went home and told everyone about the tall tree and its top.',
        illustration: '🏠',
        interactive: { tap: { action: 'speak', text: 'The best tree!' } }
      }
    ],
    vocabulary: [
      { word: 'turtle', definition: 'A slow animal that lives near water.', emoji: '🐢' },
      { word: 'tree', definition: 'A tall plant with leaves.', emoji: '🌳' },
      { word: 'brave', definition: 'Feeling brave means trying even when scared.', emoji: '💪' }
    ],
    comprehension: [
      { question: 'How tall was the tree?', type: 'multiple-choice', options: ['Very tall, touching clouds', 'Very short', 'Very wide', 'Very old'], correct: 0 },
      { question: 'How did Tina climb?', type: 'multiple-choice', options: ['Carefully one step at a time', 'All at once', 'Very fast', 'Very slow only'], correct: 0 },
      { question: 'What did Tina see at the top?', type: 'multiple-choice', options: ['The whole valley and river', 'Just the grass', 'Just a rock', 'Just the sky'], correct: 0 },
      { question: 'How did Tina feel?', type: 'multiple-choice', options: ['Brave', 'Scared', 'Angry', 'Sleepy'], correct: 0 }
    ],
    sequencing: [
      'Tina decided',
      'Tina climbed',
      'Tina saw',
      'Tina came down',
      'Tina told friends'
    ],
    characters: [
      { name: 'Tina', description: 'A patient turtle who loves trees.', emoji: '🐢' },
      { name: 'Friends', description: 'A friendly bird who likes to climb.', emoji: '🐦' }
    ]
  },
  {
    id: 'u-story',
    title: 'Uma and the Rainbow Hill',
    letter: 'U',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'fantasy',
    description: 'Uma the unicorn finds the rainbow hill where dreams grow.',
    coverEmoji: '🦄',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Uma the unicorn trotted to the rainbow hill where the colors always shine.',
        illustration: '🦄',
        interactive: { tap: { action: 'speak', text: 'Where are we going?' } }
      },
      {
        pageNumber: 2,
        text: 'The hill sparkled with red, orange, yellow, green, blue, and purple light.',
        illustration: '🌈',
        interactive: { tap: { action: 'speak', text: 'Look at the sparkles!' } }
      },
      {
        pageNumber: 3,
        text: 'Uma touched the rainbow hill with her soft magical horn.',
        illustration: '✨',
        interactive: { tap: { action: 'speak', text: 'Boop!' } }
      },
      {
        pageNumber: 4,
        text: 'The hill glowed brighter, and Uma felt her happy magic grow.',
        illustration: '✨',
        interactive: { tap: { action: 'speak', text: 'Shine!' } }
      },
      {
        pageNumber: 5,
        text: 'She galloped around the hill three times and laughed at the colors.',
        illustration: '🦄',
        interactive: { tap: { action: 'speak', text: 'Wheee!' } }
      },
      {
        pageNumber: 6,
        text: 'Uma told her friend the giraffe about the rainbow hill, and they went together.',
        illustration: '🦒',
        interactive: { tap: { action: 'speak', text: 'Come along!' } }
      },
      {
        pageNumber: 7,
        text: 'At the top of the rainbow hill Uma planted a tiny flower.',
        illustration: '🌸',
        interactive: { tap: { action: 'speak', text: 'Grow!' } }
      },
      {
        pageNumber: 8,
        text: 'Uma went home and dreamed of the rainbow hill and its shining colors.',
        illustration: '💤',
        interactive: { tap: { action: 'speak', text: 'Sweet dreams.' } }
      }
    ],
    vocabulary: [
      { word: 'unicorn', definition: 'A magical horse-like animal.', emoji: '🦄' },
      { word: 'rainbow', definition: 'A ring of colors in the sky.', emoji: '🌈' },
      { word: 'magic', definition: 'Special power that makes things wonderful.', emoji: '✨' }
    ],
    comprehension: [
      { question: 'What did Uma find?', type: 'multiple-choice', options: ['The rainbow hill', 'The dark cave', 'The busy city', 'The cold ocean'], correct: 0 },
      { question: 'What made the hill glow?', type: 'multiple-choice', options: ['Its colors and magic', 'Its loud noise', 'Its cold ice', 'Its tall trees'], correct: 0 },
      { question: 'How did Uma feel?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 },
      { question: 'Who went with Uma?', type: 'multiple-choice', options: ['Her friend the giraffe', 'Her teacher', 'Her cat', 'Her robot'], correct: 0 }
    ],
    sequencing: [
      'Uma found the hill',
      'Uma touched it',
      'Uma galloped',
      'Uma told friend',
      'Uma planted'
    ],
    characters: [
      { name: 'Uma', description: 'A happy unicorn who loves color.', emoji: '🦄' },
      { name: 'Giraffe', description: 'A tall friend who likes the hill.', emoji: '🦒' }
    ]
  },
  {
    id: 'v-story',
    title: 'Victor and the Big Orchestra',
    letter: 'V',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'music',
    description: 'Victor the violin loves to play in the big orchestra.',
    coverEmoji: '🎻',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Victor the violin loved the big orchestra and its many happy sounds.',
        illustration: '🎻',
        interactive: { tap: { action: 'speak', text: 'What are we playing?' } }
      },
      {
        pageNumber: 2,
        text: 'The orchestra had violins, drums, flutes, and a very loud trumpet.',
        illustration: '🎺',
        interactive: { tap: { action: 'speak', text: 'Listen!' } }
      },
      {
        pageNumber: 3,
        text: 'Victor drew his bow across the strings and made a bright, brave sound.',
        illustration: '🎻',
        interactive: { tap: { action: 'speak', text: 'Play!' } }
      },
      {
        pageNumber: 4,
        text: 'The drums joined in, and the whole orchestra played together.',
        illustration: '🥁',
        interactive: { tap: { action: 'speak', text: 'Together!' } }
      },
      {
        pageNumber: 5,
        text: 'Victor felt proud when the orchestra finished with a happy song.',
        illustration: '🎵',
        interactive: { tap: { action: 'speak', text: 'Bravo!' } }
      },
      {
        pageNumber: 6,
        text: 'After the song, Victor bowed to his orchestra friends and smiled.',
        illustration: '👏',
        interactive: { tap: { action: 'speak', text: 'Thank you!' } }
      },
      {
        pageNumber: 7,
        text: 'The conductor said Victor played very well, and the audience clapped.',
        illustration: '👏',
        interactive: { tap: { action: 'speak', text: 'Clap!' } }
      },
      {
        pageNumber: 8,
        text: 'Victor went home with his violin and dreamed of the next orchestra day.',
        illustration: '🏠',
        interactive: { tap: { action: 'speak', text: 'What a song!' } }
      }
    ],
    vocabulary: [
      { word: 'violin', definition: 'A musical instrument with strings.', emoji: '🎻' },
      { word: 'orchestra', definition: 'A big group of musicians playing together.', emoji: '🎼' },
      { word: 'music', definition: 'Sound that people enjoy and share.', emoji: '🎵' }
    ],
    comprehension: [
      { question: 'What did Victor play in the orchestra?', type: 'multiple-choice', options: ['The violin', 'The drum', 'The flute', 'The trumpet'], correct: 0 },
      { question: 'Who played with Victor?', type: 'multiple-choice', options: ['The whole orchestra', 'Just Victor', 'The quiet mouse', 'The loud cow'], correct: 0 },
      { question: 'How did Victor feel at the end?', type: 'multiple-choice', options: ['Proud', 'Sad', 'Angry', 'Scared'], correct: 0 },
      { question: 'What did the audience do?', type: 'multiple-choice', options: ['Clapped', 'Ran', 'Cried', 'Slept'], correct: 0 }
    ],
    sequencing: [
      'Victor played',
      'Victor made sound',
      'Orchestra played',
      'Orchestra finished',
      'Victor went home'
    ],
    characters: [
      { name: 'Victor', description: 'A happy violin player.', emoji: '🎻' },
      { name: 'Orchestra', description: 'A big group of musicians.', emoji: '🎼' }
    ]
  },
  {
    id: 'w-story',
    title: 'Willa and the Big Wave',
    letter: 'W',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'sea',
    description: 'Willa the whale rides the big waves of the deep blue sea.',
    coverEmoji: '🐋',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Willa the whale loved the big waves of the deep blue sea.',
        illustration: '🐋',
        interactive: { tap: { action: 'speak', text: 'Here comes a wave!' } }
      },
      {
        pageNumber: 2,
        text: 'The wave rose up high and Willa swam up beside it with joy.',
        illustration: '🌊',
        interactive: { tap: { action: 'speak', text: 'Whee!' } }
      },
      {
        pageNumber: 3,
        text: 'She sang a low whale song that echoed through the deep water.',
        illustration: '🎶',
        interactive: { tap: { action: 'speak', text: 'Whooo!' } }
      },
      {
        pageNumber: 4,
        text: 'The wave carried her forward, and Willa felt very brave.',
        illustration: '🐋',
        interactive: { tap: { action: 'speak', text: 'You can do it!' } }
      },
      {
        pageNumber: 5,
        text: 'Then the wave gently lowered her down to the calm blue water.',
        illustration: '🌊',
        interactive: { tap: { action: 'speak', text: 'Splash!' } }
      },
      {
        pageNumber: 6,
        text: 'Willa met a friendly dolphin and they played in the big waves together.',
        illustration: '🐬',
        interactive: { tap: { action: 'speak', text: 'Play!' } }
      },
      {
        pageNumber: 7,
        text: 'The sun set over the sea, and Willa sang a soft goodnight song.',
        illustration: '🌅',
        interactive: { tap: { action: 'speak', text: 'Goodnight.' } }
      },
      {
        pageNumber: 8,
        text: 'Willa rested near the surface and dreamed of the next big wave.',
        illustration: '💤',
        interactive: { tap: { action: 'speak', text: 'Sweet dreams.' } }
      }
    ],
    vocabulary: [
      { word: 'whale', definition: 'A very big animal that lives in the sea.', emoji: '🐋' },
      { word: 'wave', definition: 'A moving hill of water.', emoji: '🌊' },
      { word: 'dolphin', definition: 'A friendly sea animal that jumps.', emoji: '🐬' }
    ],
    comprehension: [
      { question: 'What did Willa love in the sea?', type: 'multiple-choice', options: ['The big waves', 'The quiet sand', 'The hot sun', 'The cold fire'], correct: 0 },
      { question: 'What did Willa do with the dolphin?', type: 'multiple-choice', options: ['Played in the waves', 'Fought the waves', 'Swam to the moon', 'Ate the waves'], correct: 0 },
      { question: 'How did Willa feel riding the wave?', type: 'multiple-choice', options: ['Brave', 'Scared', 'Angry', 'Sleepy'], correct: 0 },
      { question: 'What did Willa do at night?', type: 'multiple-choice', options: ['Sang a goodnight song', 'Ran a race', 'Jumped high', 'Counted stars'], correct: 0 }
    ],
    sequencing: [
      'Willa loved the sea',
      'Willa met the wave',
      'Willa sang',
      'Willa played',
      'Willa rested'
    ],
    characters: [
      { name: 'Willa', description: 'A joyful whale who loves the sea.', emoji: '🐋' },
      { name: 'Dolphin', description: 'A friendly sea playmate.', emoji: '🐬' }
    ]
  },
  {
    id: 'x-story',
    title: 'Xena and the X Mark',
    letter: 'X',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'adventure',
    description: 'Xena the explorer follows the big X on the treasure map.',
    coverEmoji: '🧭',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Xena the explorer found an old treasure map with a big red X.',
        illustration: '🧭',
        interactive: { tap: { action: 'speak', text: 'Where is the X?' } }
      },
      {
        pageNumber: 2,
        text: 'The map showed a path through the jungle with many fun clues.',
        illustration: '🌴',
        interactive: { tap: { action: 'speak', text: 'Follow the clues.' } }
      },
      {
        pageNumber: 3,
        text: 'Xena followed the map past the tall trees and over the little stream.',
        illustration: '🌳',
        interactive: { tap: { action: 'speak', text: 'Be careful.' } }
      },
      {
        pageNumber: 4,
        text: 'She found a wooden boat at the river, and she knew the X was near.',
        illustration: '🛶',
        interactive: { tap: { action: 'speak', text: 'The X is close!' } }
      },
      {
        pageNumber: 5,
        text: 'At the X there was a box with a note that said use your imagination.',
        illustration: '📦',
        interactive: { tap: { action: 'speak', text: 'Open the box.' } }
      },
      {
        pageNumber: 6,
        text: 'Xena drew a new treasure in the box, and everyone who saw it smiled.',
        illustration: '✏️',
        interactive: { tap: { action: 'speak', text: 'Draw your treasure.' } }
      },
      {
        pageNumber: 7,
        text: 'She walked back to her village and told the story of the big red X.',
        illustration: '🏡',
        interactive: { tap: { action: 'speak', text: 'What an adventure!' } }
      },
      {
        pageNumber: 8,
        text: 'Xena kept the map safe, ready for the next big X on a new adventure.',
        illustration: '🗺️',
        interactive: { tap: { action: 'speak', text: 'Adventure time!' } }
      }
    ],
    vocabulary: [
      { word: 'explorer', definition: 'A person who travels to find new things.', emoji: '🧭' },
      { word: 'map', definition: 'A paper that shows places.', emoji: '🗺️' },
      { word: 'treasure', definition: 'Something special that you find.', emoji: '💎' }
    ],
    comprehension: [
      { question: 'What did Xena find?', type: 'multiple-choice', options: ['A treasure map', 'A lost key', 'A broken toy', 'An empty jar'], correct: 0 },
      { question: 'What did the map have?', type: 'multiple-choice', options: ['A big red X', 'A big green O', 'A big blue square', 'A big yellow star'], correct: 0 },
      { question: 'What was at the X?', type: 'multiple-choice', options: ['A box with a note', 'A mountain of cake', 'A river of soup', 'A sky of candy'], correct: 0 },
      { question: 'How did Xena feel?', type: 'multiple-choice', options: ['Excited', 'Sad', 'Angry', 'Scared'], correct: 0 }
    ],
    sequencing: [
      'Xena found the map',
      'Xena followed clues',
      'Xena reached the X',
      'Xena opened the box',
      'Xena shared the story'
    ],
    characters: [
      { name: 'Xena', description: 'An explorer who loves adventures.', emoji: '🧭' },
      { name: 'Box', description: 'A little box with a surprise.', emoji: '📦' }
    ]
  },
  {
    id: 'y-story',
    title: 'Yara and the Mountain High',
    letter: 'Y',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Yara the yak climbs the mountain to see the far view.',
    coverEmoji: '⛰️',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Yara the yak woke up in the green valley and looked at the tall mountain.',
        illustration: '⛰️',
        interactive: { tap: { action: 'speak', text: 'Let us climb!' } }
      },
      {
        pageNumber: 2,
        text: 'The mountain was high, and Yara started up the rocky path slowly.',
        illustration: '🪨',
        interactive: { tap: { action: 'speak', text: 'One step at a time.' } }
      },
      {
        pageNumber: 3,
        text: 'She used her strong legs to climb over the stones and bushes.',
        illustration: '🌿',
        interactive: { tap: { action: 'speak', text: 'Be steady.' } }
      },
      {
        pageNumber: 4,
        text: 'At the top Yara saw the whole valley, the river, and the blue sky.',
        illustration: '🏞️',
        interactive: { tap: { action: 'speak', text: 'Look how far!' } }
      },
      {
        pageNumber: 5,
        text: 'A hawk flew beside her and they watched the clouds together.',
        illustration: '🦅',
        interactive: { tap: { action: 'speak', text: 'Watch the clouds.' } }
      },
      {
        pageNumber: 6,
        text: 'Yara climbed down carefully, and her friend the goat met her at the bottom.',
        illustration: '🐐',
        interactive: { tap: { action: 'speak', text: 'Come down safe.' } }
      },
      {
        pageNumber: 7,
        text: 'They celebrated with a snack of grass and happy hums.',
        illustration: '😄',
        interactive: { tap: { action: 'speak', text: 'Yay!' } }
      },
      {
        pageNumber: 8,
        text: 'Yara told her herd about the high mountain, and they all felt brave.',
        illustration: '🐂',
        interactive: { tap: { action: 'speak', text: 'Be brave.' } }
      }
    ],
    vocabulary: [
      { word: 'yak', definition: 'A shaggy animal that lives in the mountains.', emoji: '🐂' },
      { word: 'mountain', definition: 'A very high land.', emoji: '⛰️' },
      { word: 'brave', definition: 'Feeling brave means trying even when scared.', emoji: '💪' }
    ],
    comprehension: [
      { question: 'Where did Yara climb?', type: 'multiple-choice', options: ['The tall mountain', 'The small pond', 'The flat road', 'The low hill'], correct: 0 },
      { question: 'How did Yara climb?', type: 'multiple-choice', options: ['Slowly and steadily', 'All at once', 'Very fast', 'Very slow'], correct: 0 },
      { question: 'What did Yara see at the top?', type: 'multiple-choice', options: ['The whole valley and sky', 'Just a rock', 'Just a leaf', 'Just a cloud'], correct: 0 },
      { question: 'How did Yara feel?', type: 'multiple-choice', options: ['Brave', 'Scared', 'Angry', 'Sleepy'], correct: 0 }
    ],
    sequencing: [
      'Yara woke',
      'Yara climbed',
      'Yara saw',
      'Yara came down',
      'Yara told herd'
    ],
    characters: [
      { name: 'Yara', description: 'A strong yak who loves the mountains.', emoji: '🐂' },
      { name: 'Goat', description: 'A friendly goat friend.', emoji: '🐐' }
    ]
  },
  {
    id: 'z-story',
    title: 'Zara and the Zigzag Savannah',
    letter: 'Z',
    level: 1,
    difficulty: 'easy',
    estimatedTime: 5,
    category: 'animals',
    description: 'Zara the zebra walks the zigzag path of the savannah.',
    coverEmoji: '🦓',
    author: 'Makenna Learning Lab',
    pages: [
      {
        pageNumber: 1,
        text: 'Zara the zebra walked the zigzag path across the wide savannah.',
        illustration: '🦓',
        interactive: { tap: { action: 'speak', text: 'Zigzag time!' } }
      },
      {
        pageNumber: 2,
        text: 'The path went left, then right, then left again through the tall grass.',
        illustration: '🌾',
        interactive: { tap: { action: 'speak', text: 'Zigzag!' } }
      },
      {
        pageNumber: 3,
        text: 'Zara walked carefully and kept her eyes on the path ahead.',
        illustration: '🦓',
        interactive: { tap: { action: 'speak', text: 'Stay on the path.' } }
      },
      {
        pageNumber: 4,
        text: 'She met a friendly giraffe who was eating leaves from a tall tree.',
        illustration: '🦒',
        interactive: { tap: { action: 'speak', text: 'Hello, giraffe!' } }
      },
      {
        pageNumber: 5,
        text: 'Zara and the giraffe walked the rest of the zigzag together.',
        illustration: '🦒',
        interactive: { tap: { action: 'speak', text: 'Together!' } }
      },
      {
        pageNumber: 6,
        text: 'At the end of the zigzag was a big water hole with cool mud.',
        illustration: '💧',
        interactive: { tap: { action: 'speak', text: 'Whee!' } }
      },
      {
        pageNumber: 7,
        text: 'Zara splashed in the water and felt very clean and happy.',
        illustration: '🦓',
        interactive: { tap: { action: 'speak', text: 'Splash!' } }
      },
      {
        pageNumber: 8,
        text: 'She walked home along the zigzag path and dreamed of the next zigzag adventure.',
        illustration: '🦓',
        interactive: { tap: { action: 'speak', text: 'Adventure!' } }
      }
    ],
    vocabulary: [
      { word: 'zebra', definition: 'A striped animal that lives in Africa.', emoji: '🦓' },
      { word: 'zigzag', definition: 'A zigzag is a path that goes back and forth.', emoji: '🌀' },
      { word: 'savannah', definition: 'A wide grassy land with animals.', emoji: '🌍' }
    ],
    comprehension: [
      { question: 'What animal walks the zigzag path?', type: 'multiple-choice', options: ['Zara the zebra', 'A very fast horse', 'A quiet bird', 'A big fish'], correct: 0 },
      { question: 'How did the path go?', type: 'multiple-choice', options: ['Zigzag, left and right', 'Straight and long', 'Round and small', 'Up and down'], correct: 0 },
      { question: 'Who did Zara meet?', type: 'multiple-choice', options: ['A friendly giraffe', 'A loud lion', 'A slow turtle', 'A busy bee'], correct: 0 },
      { question: 'How did Zara feel?', type: 'multiple-choice', options: ['Happy', 'Sad', 'Angry', 'Scared'], correct: 0 }
    ],
    sequencing: [
      'Zara started',
      'Zara followed zigzag',
      'Zara met giraffe',
      'Zara reached water',
      'Zara went home'
    ],
    characters: [
      { name: 'Zara', description: 'A striped zebra who loves to walk.', emoji: '🦓' },
      { name: 'Giraffe', description: 'A tall friend who eats leaves.', emoji: '🦒' }
    ]
  }
];

const FEATURED_PAGE_NOTES = {
  'a-story': [
    'Ava had been saving a small notebook for days like this. She drew the path from her home to the edge of the forest, packed water, and told her family where she planned to go. The warm sunshine made the leaves shine like little green windows.',
    'She paused to listen before taking the narrow trail. Birds called from the branches, and a squirrel hurried past with a seed. Ava remembered that an adventure was more fun when she moved carefully, noticed the world, and left every plant and animal safe.',
    'The apple tree stood in a quiet clearing. Ava looked up at its branches and saw apples at different heights. She chose a low branch she could reach without climbing, then checked that the fruit was ripe and not bruised.',
    'A gentle breeze moved the grass around the tree. Ava placed her basket on the ground and picked only a few apples, leaving plenty for birds and other visitors. She liked the way the bright fruit felt cool in her hands.',
    'Ava rinsed one apple with water from her bottle and asked herself what made it look so special. Its red skin had tiny yellow dots, and its sweet smell reminded her of the fruit her family shared at breakfast.',
    'She sat beneath the tree to rest. A little bird hopped nearby, so Ava kept her food to herself and watched quietly. She knew wild animals needed their own natural food, and she did not want to frighten her new forest neighbor.',
    'Before leaving, Ava checked the clearing for anything she had brought. She put her notebook and basket away, thanked the tree in a whisper, and followed the same safe path back toward home.',
    'At home, Ava shared the apples with her family and told them what she had noticed. She drew the tree in her notebook so she could find it again. The best part of the day was not taking fruit; it was exploring with care.'
  ],
  'b-story': [
    'Ben liked sitting in the garden because he could hear many kinds of birds. That morning, a thin peep came from beneath a bush. Ben stopped, looked around, and asked his grown-up to come help before he went any closer.',
    'Together they found a small blue bird on the soft grass. It looked frightened but not hurt. Ben stayed still and spoke in a quiet voice, while the grown-up checked nearby branches for a nest and watched for the bird’s parents.',
    'The nest was high in a tree, too high for Ben to reach. He wanted to help right away, but the grown-up explained that touching a wild bird could scare it. They made a safe space and waited for advice from a local wildlife helper.',
    'While they waited, Ben brought a chair for himself and kept the garden calm. He learned that helping sometimes means giving an animal space. The tiny bird lifted its head whenever it heard a familiar call from the trees.',
    'A wildlife helper arrived and gently returned the bird to a safe place near its nest. Ben watched from a distance as an adult bird fluttered close. The helper explained how the family would keep checking that the young bird was doing well.',
    'Ben drew a picture of the blue bird in his notebook. He added the garden, the nest, and the grown-up who helped. The drawing reminded him that careful helpers ask an adult and follow advice instead of guessing.',
    'The next day, Ben listened from the window. He heard a cheerful chirp from the tree and smiled. He did not try to feed the bird or bring it inside; he let the wild bird stay with its family.',
    'Ben told his friends what he had learned: if they find a wild animal that may need help, they should tell a grown-up and keep a safe distance. The little bird had helped Ben learn how kindness can be calm and careful.'
  ],
  'c-story': [
    'Coco woke with a rumbling tummy and looked for the fish her family had prepared. She checked the bowl, the kitchen counter, and the place where her people kept her food. She did not knock things over; she used her eyes and nose like a thoughtful detective.',
    'The fish was not where Coco expected. She sniffed the air and noticed a faint, salty smell leading toward the kitchen. Coco followed slowly, pausing when a chair made a squeak. The mystery felt exciting, but she knew she should not climb onto the table.',
    'The smell grew stronger beside a closed cupboard. Coco meowed to let her family know she had found something. A grown-up opened the cupboard and discovered that the fish had been placed safely inside while the counter was cleaned.',
    'Coco sat patiently while her family checked that the fish was her food and prepared it in her bowl. She learned that a clever cat can solve a puzzle without grabbing food or jumping where it is not allowed.',
    'When her bowl was ready, Coco ate a little and purred. Then she drank fresh water and rested in a sunny spot. Her family praised her for waiting, and Coco felt proud that she had used patience as well as her sharp nose.',
    'Later, Coco helped her family remember where her food belonged. They put a picture label on the cupboard and kept her bowl in its usual place. Coco watched the label being made, then curled up beside the kitchen mat.',
    'The next time Coco could not find a toy, she used the same calm plan: stop, look, listen, and ask for help with a friendly meow. Her family found the toy under a chair, and Coco batted it across the floor.',
    'Coco had started the day hungry, but she finished it with a new idea. Being clever was not about rushing or taking things. It meant noticing clues, waiting safely, and trusting the people who cared for her.'
  ],
  'd-story': [
    'Daisy was digging in the garden with her grown-up when her small shovel touched something smooth. They stopped digging and brushed the soil away gently. Under the dirt was a tiny, toy-sized dinosaur with a painted green back.',
    'Daisy imagined the dinosaur could come alive and named it Dino. She set it on a flat stone and made a little home nearby from leaves and twigs. Her grown-up reminded her to leave real insects and animals in their own homes.',
    'Daisy gave pretend Dino a pretend drink from a toy cup. She made up a story about a dinosaur that loved crunchy leaves, then drew a picture of the creature beside her garden path.',
    'Each afternoon, Daisy added one small detail to the story. First Dino explored the flowers, then learned which paths were safe, and then helped Daisy find a lost garden marker without stepping on the seedlings.',
    'Daisy measured her toy with a ruler and wrote the number in her notebook. The dinosaur did not really grow, but her story grew longer each day. She learned that imagination can make a tiny toy feel like a big adventure.',
    'One evening, Daisy packed the toy in a little box so it would stay dry. She put it beside her notebook and thanked her grown-up for sharing the garden. The real plants needed water, so together they watered them gently.',
    'Daisy decided the dinosaur should travel home to a pretend volcano. She drew a mountain, a winding path, and a bright sunset. Dino waved goodbye to the garden in her picture, ready for another adventure in her imagination.',
    'Daisy kept the toy safe and the garden healthy. Whenever she wanted to visit Dino, she opened her notebook and read the story aloud with her family. She discovered that caring for something and imagining together could make a happy memory.'
  ],
  'e-story': [
    "Ellie packed a small bag before she walked to the watering hole with her friend. Her grown-up checked the path and reminded Ellie to stay back, because even a friendly wild elephant needs space. Ellie listened, held the grown-up's hand, and watched quietly.",
    'The elephant took slow steps and used his trunk to smell the fresh, cool water in the big muddy bowl by the tall grass.',
    'Ellie poured the water gently and watched the elephant drink happily, swishing its long trunk from side to side.',
    'The elephant splashed and trumpeted, and Ellie laughed with joy as little water drops sparkled in the warm morning sun.',
    'Ellie sat beside the elephant and shared her own water with him, feeling happy to help a big friend.',
    'Other animals came to drink, and Ellie made sure the bowl was full for every thirsty creature at the watering hole.',
    'Before they left, Ellie said thank you to her elephant friend and promised to visit again on another sunny day.',
    'Ellie walked home with a happy heart and a full water bottle. She waved goodbye to her friend and smiled before walking home safely.'
  ],
  'f-story': [
    'Finn walked through the dark field looking for the source of the tiny lights.',
    'The fireflies blinked in the breeze and made the field glow softly.',
    'Finn moved slowly and quietly so the fireflies would not be scared.',
    'He watched the fireflies dance and felt calm and happy inside.',
    'One firefly landed on Finn and he giggled at the tickly glow.',
    'Finn told his mom about the fireflies and promised to keep them safe.',
    'That night Finn looked up and saw the fireflies lighting the field.',
    'Finn fell asleep dreaming of the glowing fireflies and the dark field. He hugged his blanket and felt proud of his brave night walk.'
  ],
  'g-story': [
    'Gina the goat woke up ready to help the little garden grow.',
    'She found the tiny seeds and gave them fresh water from the can.',
    'Gina pulled a weed and whispered to the seeds to stay safe.',
    'The carrots grew bigger and sweeter as the days went by.',
    'Gina shared the carrots with all the farm friends who were hungry.',
    'She smiled at the garden and promised to come back tomorrow.',
    'The sun shone on the garden and made the leaves feel warm.',
    'Gina went home and told her family about the growing garden. Her goat friends cheered because the garden was growing well.'
  ],
  'h-story': [
    'Henry the horse woke up and wanted to climb the high hill that morning.',
    'He put on his little boots and started up the path with slow steps.',
    'Henry looked up at the top and saw the whole farm from far away.',
    'He counted the animals he could see and gave a happy shout.',
    'Henry came down the hill and told his friends about the view.',
    'They all took turns at the top and cheered for each other.',
    'Henry felt proud of himself for climbing the high hill.',
    'He went home and drew the high hill in his notebook. He added a tiny sun and a happy cloud.'
  ],
  'i-story': [
    'Ivy the inchworm woke up on the leaf and stretched her tiny legs.',
    'She started to inch along the leaf and felt the cool green surface.',
    'The friendly ant showed Ivy a path along the leaf that was safe.',
    'Ivy followed the ant and reached the end of the long leaf.',
    'She thanked the ant and crawled back to her own leaf home.',
    'At night Ivy curled up and dreamed about very long leaves.',
    'The next morning Ivy was ready for another leaf adventure.',
    'She inched along the leaf again when the sun came up. She waved at the ant and giggled at the leaf.'
  ],
  'j-story': [
    'Jessie the jellyfish lived in the sparkly sea and loved to float.',
    'The water was clear and blue, and Jessie could see the little fish.',
    'Jessie drifted with the waves and said hello to the crabs.',
    'A little fish got caught in a slow current, and Jessie helped it float free.',
    'Jessie and the fish played in the lazy waves until the sun went down.',
    'Jessie glowed softly in the dark water and felt very peaceful.',
    'The moon made the sea sparkle, and Jessie said goodnight to the sea.',
    'Jessie rested on the calm sandy bottom and dreamed of floating again. She dreamed of the friendly fish and the sparkly sea.'
  ],
  'k-story': [
    'Kai the kangaroo woke up and decided to bounce on his big red hill.',
    'Kai took the biggest jump he could and landed with a happy thump.',
    'He bounced over the grass and waved to the birds on the fence.',
    'Kai bounced higher and higher, and his ears flopped in the wind.',
    'At the top of the hill Kai did the biggest bounce of all.',
    'Then he bounced back down slowly, being careful on the way.',
    'His joey watched from the pouch and giggled at every bounce.',
    'Kai promised to bounce again tomorrow with his joey. He packed his favorite bouncing ball for the hill.'
  ],
  'l-story': [
    'Lila the ladybug packed a tiny picnic with her friends on a leafy plate.',
    'They had sweet juice, crunchy seeds, and a little bit of dew.',
    'The picnic spot was under a big leaf, cool and shady and green.',
    'The ants brought crumbs and the beetles brought berries for the picnic.',
    'Everyone shared the food, and Lila said sharing made it taste better.',
    'After the picnic Lila counted her friends and gave each one a hug.',
    'The friends promised to have another picnic next week under the same leaf.',
    'Lila went home happy, full of juice and friends. She drew a happy picture of the leafy picnic.'
  ],
  'm-story': [
    'Mia the monkey woke up in the trees and smelled something sweet in the air.',
    'She looked up and saw the big mango tree full of golden mangoes.',
    'Mia reached up as high as she could and picked one ripe mango.',
    'She peeled the mango and shared a piece with her monkey friends below.',
    'The monkeys cheered and put on a little dance for the yummy mango.',
    'Mia decided the mango tree was the best place in the whole forest.',
    'She told her friends where to find the sweetest mangoes when they are hungry.',
    'Mia swung back home happy, with mango juice on her happy face. She shared the mango with her family at dinner.'
  ],
  'n-story': [
    'Nina the nightingale woke up and sang a soft song for the morning.',
    'Her friend Pip the sparrow told her that the nest was missing.',
    'Nina sang softly and listened for the little chirps she knew.',
    'She followed the sound of the chirps through the tall grass.',
    'The nest was under the big bush all along, safe and sound.',
    'Nina put the eggs back in the nest and sang a happy song.',
    'Pip thanked Nina, and Nina thanked the bush for keeping the nest safe.',
    'Nina sang the best song of the day to celebrate being brave. She sang it for the whole forest.'
  ],
  'o-story': [
    'Oscar the owl blinked his big eyes and looked out of his tree hole window.',
    'The moon was bright, and Oscar wanted to tell a story about the night.',
    'He told the story of the sleepy stars that twinkled above the trees.',
    'The little animals below listened with wide eyes and quiet paws.',
    'Oscar made the stars dance in his story, and everyone clapped softly.',
    'When the story ended, Oscar flew quietly to his branch for sleep.',
    'The moon smiled down, and the night animals felt brave and cozy.',
    'Oscar dreamed of the next story he would tell when the moon came back. He kept a tiny night light in his tree hole.'
  ],
  'p-story': [
    'Pip the penguin woke up on the cold snow and wanted to sled down the hill.',
    'He pushed off with his little flippers and zoomed down the white hill.',
    'The snow sprayed up behind him, and Pip laughed at the cold snow.',
    'At the bottom Pip did a little dance on the snowy ground.',
    'His penguin friends joined the sledding, and they all had turns.',
    'They sledded carefully and helped each other stop at the bottom.',
    'When the snow began to fall again, Pip and his friends went inside.',
    'Pip snuggled in his igloo and dreamed of the next snowy hill. He dreamed of sledding with his penguin friends again.'
  ],
  'q-story': [
    'Quack the duck loved the quiet pond and all its sleepy lily pads.',
    'But Quack always quacked too loudly and scared the little frogs.',
    'The frogs asked Quack to try a quieter quack, just a soft quack.',
    'Quack practiced and practiced until his quack was gentle and kind.',
    'The frogs were happy, and the pond felt peaceful again.',
    'Quack quacked a gentle hello to the frogs, and they all said hello back.',
    'The pond animals all took quiet naps together, and Quack took one too.',
    'Quack learned that a quiet voice can be just as friendly as a loud one. He taught his duck cousins to quack gently too.'
  ],
  'r-story': [
    'Ruby the rabbit hopped through the rainbow garden looking for red radishes.',
    'The garden had rows of red, orange, yellow, green, blue, and purple plants.',
    'Ruby found the red radishes at the very end of the red row.',
    'She picked two small radishes and gave one to her friend the mouse.',
    'Ruby washed the radishes and ate them with a happy crunch.',
    'She hopped home through the rainbow garden and drew a picture of it.',
    'Ruby showed her drawing to the garden animals, and they all laughed happily.',
    'Ruby decided the rainbow garden was the best place to hop and play. She drew a purple flower for the giraffe.'
  ],
  's-story': [
    'Sunny the squirrel found a pile of shiny acorns in the forest.',
    'She decided to hide them in three secret spots for the cold season.',
    'Sunny hid acorns under the big oak tree and behind the mossy rock.',
    'When her friends asked, Sunny told them about the acorns she hid.',
    'Her friends helped her find the secret spots, and they celebrated together.',
    'Sunny learned that hiding things can be fun, but sharing is better.',
    'The friends put all the acorns together in one cozy basket.',
    'Sunny and her friends snacked on acorns and watched the autumn leaves fall. They laughed and jumped in the crunchy leaves.'
  ],
  't-story': [
    'Tina the turtle lived near a very tall tree that touched the clouds.',
    'Tina wanted to see the top of the tall tree, so she started climbing.',
    'She moved carefully up the trunk, staying safe and steady.',
    'At the top Tina saw the whole valley and the tiny river below.',
    'A friendly bird flew up and perched beside Tina at the very top.',
    'Tina carefully climbed down, slower than she went up, and felt proud.',
    'The other animals cheered for Tina, and she felt brave.',
    'Tina went home and told everyone about the tall tree and its top. She drew a leaf crown for her friend the bird.'
  ],
  'u-story': [
    'Uma the unicorn trotted to the rainbow hill where the colors always shine.',
    'The hill sparkled with red, orange, yellow, green, blue, and purple light.',
    'Uma touched the rainbow hill with her soft magical horn.',
    'The hill glowed brighter, and Uma felt her happy magic grow.',
    'She galloped around the hill three times and laughed at the colors.',
    'Uma told her friend the giraffe about the rainbow hill, and they went together.',
    'At the top of the rainbow hill Uma planted a tiny flower.',
    'Uma went home and dreamed of the rainbow hill and its shining colors. She told her family about the magical hill.'
  ],
  'v-story': [
    'Victor the violin loved the big orchestra and its many happy sounds.',
    'The orchestra had violins, drums, flutes, and a very loud trumpet.',
    'Victor drew his bow across the strings and made a bright, brave sound.',
    'The drums joined in, and the whole orchestra played together.',
    'Victor felt proud when the orchestra finished with a happy song.',
    'After the song, Victor bowed to his orchestra friends and smiled.',
    'The conductor said Victor played very well, and the audience clapped.',
    'Victor went home with his violin and dreamed of the next orchestra day. He practiced his favorite song with his stand partner.'
  ],
  'w-story': [
    'Willa the whale loved the big waves of the deep blue sea.',
    'The wave rose up high and Willa swam up beside it with joy.',
    'She sang a low whale song that echoed through the deep water.',
    'The wave carried her forward, and Willa felt very brave.',
    'Then the wave gently lowered her down to the calm blue water.',
    'Willa met a friendly dolphin and they played in the big waves together.',
    'The sun set over the sea, and Willa sang a soft goodnight song.',
    'Willa rested near the surface and dreamed of the next big wave. She dreamed of the friendly dolphin swimming beside her.'
  ],
  'x-story': [
    'Xena the explorer found an old treasure map with a big red X.',
    'The map showed a path through the jungle with many fun clues.',
    'Xena followed the map past the tall trees and over the little stream.',
    'She found a wooden boat at the river, and she knew the X was near.',
    'At the X there was a box with a note that said use your imagination.',
    'Xena drew a new treasure in the box, and everyone who saw it smiled.',
    'She walked back to her village and told the story of the big red X.',
    'Xena kept the map safe, ready for the next big X on a new adventure. She drew a treasure picture for her explorer club.'
  ],
  'y-story': [
    'Yara the yak woke up in the green valley and looked at the tall mountain.',
    'The mountain was high, and Yara started up the rocky path slowly.',
    'She used her strong legs to climb over the stones and bushes.',
    'At the top Yara saw the whole valley, the river, and the blue sky.',
    'A hawk flew beside her and they watched the clouds together.',
    'Yara climbed down carefully, and her friend the goat met her at the bottom.',
    'They celebrated with a snack of grass and happy hums.',
    'Yara told her herd about the high mountain, and they all felt brave. She shared her climbing stick with the little goat.'
  ],
  'z-story': [
    'Zara the zebra walked the zigzag path across the wide savannah.',
    'The path went left, then right, then left again through the tall grass.',
    'Zara walked carefully and kept her eyes on the path ahead.',
    'She met a friendly giraffe who was eating leaves from a tall tree.',
    'Zara and the giraffe walked the rest of the zigzag together.',
    'At the end of the zigzag was a big water hole with cool mud.',
    'Zara splashed in the water and felt very clean and happy.',
    'She walked home along the zigzag path and dreamed of the next zigzag adventure. She waved goodbye to the giraffe at the end of the path.'
  ]
};

const FEATURED_PAGE_GROWTH = [
  'The friends agreed on a small goal for the next part of the day. They checked that their supplies were ready, chose a safe place to pause, and remembered to ask a grown-up whenever a choice felt uncertain. They said the goal aloud and checked that everyone felt ready.',
  'They took turns describing what they noticed. One detail led to another, and soon the whole scene made more sense. The friends learned that quiet listening can reveal clues that are easy to miss when everyone rushes. Sharing each clue helped them understand the next step.',
  'A new idea sounded exciting, but the friends checked it carefully before trying. They thought about who might be affected, what could go wrong, and how to make the plan kind and safe. They chose the kindest plan and explained their reasons.',
  'The first try taught them something useful. Instead of feeling bad, the friends changed one part and tried again. Their next attempt felt clearer because they had learned from what happened. Their next try showed how practice could help.',
  'A short rest helped everyone feel ready to continue. They shared a drink, noticed the weather, and made sure there was room for other people and animals to move safely nearby. The pause gave them time to notice more helpful details.',
  'The friends remembered to care for the place as they went. They put things back where they belonged, kept the path clear, and thanked the people who offered advice. They left the place neat for animals and neighbors.',
  'Soon the friends could see how their small choices had helped. They shared the task, included one another, and made sure everyone had a chance to feel proud of the result. Everyone could name one way they helped the team.',
  'On the way home, the friends talked about what they would do next time. They carried the lesson with them and knew they could use the same careful thinking in a new adventure. They could use this lesson on another day.'
];

export const STORIES = SHORT_STORIES.map((story) => {
  const notes = FEATURED_PAGE_NOTES[story.id];
  const pages = story.pages.map((page, index) => ({
    ...page,
    text: `${page.text} ${notes[index]} ${FEATURED_PAGE_GROWTH[index]}`,
    interactive: {
      tap: {
        action: 'speak',
        text: page.interactive?.tap?.text || `${page.text.split(/[.!?]/, 1)[0]}.`
      }
    }
  }));

  if (story.id === 'c-story') {
    pages.push(
      {
        pageNumber: 6,
        text: 'Coco watched her family place a picture label on the cupboard. She remembered the safe place and curled up beside the kitchen mat.',
        illustration: '🏷️',
        interactive: { tap: { action: 'speak', text: 'Coco remembers the safe food place.' } }
      },
      {
        pageNumber: 7,
        text: 'Later, Coco looked for her toy and used the same calm plan: stop, look, listen, and ask for help with a friendly meow.',
        illustration: '🧶',
        interactive: { tap: { action: 'speak', text: 'Stop, look, listen, and ask for help.' } }
      },
      {
        pageNumber: 8,
        text: 'Coco learned that being clever means noticing clues, waiting safely, and trusting the people who care for her. The next day, she used her calm plan again and found her toy without making a mess.',
        illustration: '😺',
        interactive: { tap: { action: 'speak', text: 'Coco used clues and made a safe choice.' } }
      },
    );
  }

  const wordCount = pages.reduce((total, page) => total + page.text.trim().split(/\s+/).length, 0);
  return {
    ...story,
    pages: pages.map((page, index) => ({ ...page, pageNumber: index + 1 })),
    pageCount: pages.length,
    wordCount,
    estimatedTime: Math.max(5, Math.min(10, Math.ceil(wordCount / 110))),
    packId: 'featured'
  };
});