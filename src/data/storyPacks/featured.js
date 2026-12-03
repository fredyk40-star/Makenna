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
  ]
};

const FEATURED_PAGE_GROWTH = [
  'The friends agreed on a small goal for the next part of the day. They checked that their supplies were ready, chose a safe place to pause, and remembered to ask a grown-up whenever a choice felt uncertain.',
  'They took turns describing what they noticed. One detail led to another, and soon the whole scene made more sense. The friends learned that quiet listening can reveal clues that are easy to miss when everyone rushes.',
  'A new idea sounded exciting, but the friends checked it carefully before trying. They thought about who might be affected, what could go wrong, and how to make the plan kind and safe.',
  'The first try taught them something useful. Instead of feeling bad, the friends changed one part and tried again. Their next attempt felt clearer because they had learned from what happened.',
  'A short rest helped everyone feel ready to continue. They shared a drink, noticed the weather, and made sure there was room for other people and animals to move safely nearby.',
  'The friends remembered to care for the place as they went. They put things back where they belonged, kept the path clear, and thanked the people who offered advice.',
  'Soon the friends could see how their small choices had helped. They shared the task, included one another, and made sure everyone had a chance to feel proud of the result.',
  'On the way home, the friends talked about what they would do next time. They carried the lesson with them and knew they could use the same careful thinking in a new adventure.'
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