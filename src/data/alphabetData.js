/**
 * Alphabet Adventure - Complete Alphabet Data
 * Phase 2.1: Alphabet Core
 */
import { getExtraAlphabetWords } from './alphabetExtraWords';

const BASE_ALPHABET_DATA = [
  {
    id: 'a',
    letter: 'A',
    lowercase: 'a',
    sound: '/æ/',
    phonetic: 'ah',
    description: 'A is for Apple! The first letter of the alphabet.',
    difficulty: 1,
    category: 'vowels',
    words: [
      {
        word: 'Apple',
        image: '🍎',
        pronunciation: '/ˈæp.əl/',
        sentence: 'This is an apple.',
        description: 'A round fruit with red, green, or yellow skin.'
      },
      {
        word: 'Ant',
        image: '🐜',
        pronunciation: '/ænt/',
        sentence: 'The ant is small.',
        description: 'A tiny insect that lives in colonies.'
      },
      {
        word: 'Alligator',
        image: '🐊',
        pronunciation: '/ˈæl.ɪ.ɡeɪ.tər/',
        sentence: 'The alligator has big teeth.',
        description: 'A large reptile with a long mouth and sharp teeth.'
      },
      {
        word: 'Ape',
        image: '🦧',
        pronunciation: '/eɪp/',
        sentence: 'The ape is strong.',
        description: 'A large primate without a tail.'
      },
      {
        word: 'Airplane',
        image: '✈️',
        pronunciation: '/ˈeər.pleɪn/',
        sentence: 'The airplane flies high.',
        description: 'A machine that can fly in the sky.'
      },
      {
        word: 'Angel',
        image: '👼',
        pronunciation: '/ˈeɪn.dʒəl/',
        sentence: 'The angel is kind.',
        description: 'A good spirit that helps people.'
      },
      {
        word: 'Artist',
        image: '🎨',
        pronunciation: '/ˈɑːr.tɪst/',
        sentence: 'The artist paints pictures.',
        description: 'Someone who creates art.'
      }
    ]
  },
  {
    id: 'b',
    letter: 'B',
    lowercase: 'b',
    sound: '/b/',
    phonetic: 'buh',
    description: 'B is for Ball! Bounce with the letter B.',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Ball',
        image: '⚽',
        pronunciation: '/bɔːl/',
        sentence: 'I can kick the ball.',
        description: 'A round object used in games.'
      },
      {
        word: 'Bird',
        image: '🐦',
        pronunciation: '/bɜːrd/',
        sentence: 'The bird can fly.',
        description: 'An animal with wings and feathers.'
      },
      {
        word: 'Bear',
        image: '🐻',
        pronunciation: '/beər/',
        sentence: 'The bear is big and brown.',
        description: 'A large, furry animal that loves honey.'
      },
      {
        word: 'Book',
        image: '📖',
        pronunciation: '/bʊk/',
        sentence: 'I read a book.',
        description: 'A collection of pages with stories and pictures.'
      },
      {
        word: 'Boat',
        image: '⛵',
        pronunciation: '/boʊt/',
        sentence: 'The boat floats on water.',
        description: 'A vehicle that travels on water.'
      },
      {
        word: 'Balloon',
        image: '🎈',
        pronunciation: '/bəˈluːn/',
        sentence: 'The balloon is colorful.',
        description: 'A rubber bag filled with air or gas.'
      },
      {
        word: 'Banana',
        image: '🍌',
        pronunciation: '/bəˈnæn.ə/',
        sentence: 'I eat a banana.',
        description: 'A long yellow fruit that monkeys love.'
      }
    ]
  },
  {
    id: 'c',
    letter: 'C',
    lowercase: 'c',
    sound: '/k/',
    phonetic: 'kuh',
    description: 'C is for Cat! C is for Cake!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Cat',
        image: '🐱',
        pronunciation: '/kæt/',
        sentence: 'The cat is soft and furry.',
        description: 'A small animal that says meow.'
      },
      {
        word: 'Car',
        image: '🚗',
        pronunciation: '/kɑːr/',
        sentence: 'The car goes fast.',
        description: 'A vehicle with four wheels.'
      },
      {
        word: 'Cake',
        image: '🎂',
        pronunciation: '/keɪk/',
        sentence: 'I love birthday cake.',
        description: 'A sweet dessert made with flour and sugar.'
      },
      {
        word: 'Cow',
        image: '🐄',
        pronunciation: '/kaʊ/',
        sentence: 'The cow gives milk.',
        description: 'A large farm animal that gives milk.'
      },
      {
        word: 'Candy',
        image: '🍬',
        pronunciation: '/ˈkæn.di/',
        sentence: 'Candy is sweet.',
        description: 'A sugary treat that children love.'
      },
      {
        word: 'Cloud',
        image: '☁️',
        pronunciation: '/klaʊd/',
        sentence: 'The cloud is white and fluffy.',
        description: 'A white or gray shape in the sky.'
      },
      {
        word: 'Crocodile',
        image: '🐊',
        pronunciation: '/ˈkrɒk.ə.daɪl/',
        sentence: 'The crocodile has a big mouth.',
        description: 'A large reptile that lives in water.'
      }
    ]
  },
  {
    id: 'd',
    letter: 'D',
    lowercase: 'd',
    sound: '/d/',
    phonetic: 'duh',
    description: 'D is for Dog! D is for Duck!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Dog',
        image: '🐕',
        pronunciation: '/dɒɡ/',
        sentence: 'The dog is my best friend.',
        description: 'A loyal animal that barks.'
      },
      {
        word: 'Duck',
        image: '🦆',
        pronunciation: '/dʌk/',
        sentence: 'The duck swims in the pond.',
        description: 'A bird that says quack and loves water.'
      },
      {
        word: 'Dinosaur',
        image: '🦕',
        pronunciation: '/ˈdaɪ.nə.sɔːr/',
        sentence: 'Dinosaurs lived long ago.',
        description: 'A very large reptile that lived millions of years ago.'
      },
      {
        word: 'Doll',
        image: '🎎',
        pronunciation: '/dɒl/',
        sentence: 'I play with my doll.',
        description: 'A toy that looks like a person.'
      },
      {
        word: 'Drum',
        image: '🥁',
        pronunciation: '/drʌm/',
        sentence: 'I can play the drum.',
        description: 'A musical instrument you hit with sticks.'
      },
      {
        word: 'Dragon',
        image: '🐉',
        pronunciation: '/ˈdræɡ.ən/',
        sentence: 'The dragon breathes fire.',
        description: 'A make-believe creature that looks like a lizard.'
      },
      {
        word: 'Door',
        image: '🚪',
        pronunciation: '/dɔːr/',
        sentence: 'Please close the door.',
        description: 'A piece of wood or glass that opens and closes.'
      }
    ]
  },
  {
    id: 'e',
    letter: 'E',
    lowercase: 'e',
    sound: '/e/',
    phonetic: 'eh',
    description: 'E is for Elephant! E is for Egg!',
    difficulty: 1,
    category: 'vowels',
    words: [
      {
        word: 'Elephant',
        image: '🐘',
        pronunciation: '/ˈel.ɪ.fənt/',
        sentence: 'The elephant is big and gray.',
        description: 'A very large animal with a long trunk.'
      },
      {
        word: 'Egg',
        image: '🥚',
        pronunciation: '/eɡ/',
        sentence: 'I eat an egg for breakfast.',
        description: 'A food with a shell, laid by birds.'
      },
      {
        word: 'Eagle',
        image: '🦅',
        pronunciation: '/ˈiː.ɡəl/',
        sentence: 'The eagle flies high in the sky.',
        description: 'A big bird with strong wings.'
      },
      {
        word: 'Ear',
        image: '👂',
        pronunciation: '/ɪər/',
        sentence: 'I hear with my ears.',
        description: 'The part of your body that hears sound.'
      },
      {
        word: 'Engine',
        image: '🚂',
        pronunciation: '/ˈen.dʒɪn/',
        sentence: 'The train engine is strong.',
        description: 'A machine that makes things move.'
      },
      {
        word: 'Eel',
        image: '🐟',
        pronunciation: '/iːl/',
        sentence: 'The eel swims in the water.',
        description: 'A long, snakelike fish.'
      },
      {
        word: 'Envelope',
        image: '✉️',
        pronunciation: '/ˈen.və.ləʊp/',
        sentence: 'I write a letter in an envelope.',
        description: 'A flat paper container for letters.'
      }
    ]
  },
  {
    id: 'f',
    letter: 'F',
    lowercase: 'f',
    sound: '/f/',
    phonetic: 'fuh',
    description: 'F is for Fish! F is for Flower!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Fish',
        image: '🐟',
        pronunciation: '/fɪʃ/',
        sentence: 'The fish swims in the water.',
        description: 'An animal that lives and swims in water.'
      },
      {
        word: 'Flower',
        image: '🌸',
        pronunciation: '/ˈflaʊ.ər/',
        sentence: 'The flower is beautiful.',
        description: 'A colorful plant that smells nice.'
      },
      {
        word: 'Frog',
        image: '🐸',
        pronunciation: '/frɒɡ/',
        sentence: 'The frog jumps high.',
        description: 'A small green animal that can jump.'
      },
      {
        word: 'Fire',
        image: '🔥',
        pronunciation: '/faɪər/',
        sentence: 'The fire is warm and bright.',
        description: 'A bright, hot flame from burning things.'
      },
      {
        word: 'Fruit',
        image: '🍎',
        pronunciation: '/fruːt/',
        sentence: 'I eat fruit every day.',
        description: 'Food that grows on trees and plants.'
      },
      {
        word: 'Fan',
        image: '🌬️',
        pronunciation: '/fæn/',
        sentence: 'The fan makes wind.',
        description: 'A machine that moves air around.'
      },
      {
        word: 'Feather',
        image: '🪶',
        pronunciation: '/ˈfeð.ər/',
        sentence: 'The feather is soft and light.',
        description: 'A soft part of a bird that helps it fly.'
      }
    ]
  },
  {
    id: 'g',
    letter: 'G',
    lowercase: 'g',
    sound: '/ɡ/',
    phonetic: 'guh',
    description: 'G is for Goat! G is for Grapes!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Goat',
        image: '🐐',
        pronunciation: '/ɡoʊt/',
        sentence: 'The goat eats grass.',
        description: 'A farm animal with horns and a beard.'
      },
      {
        word: 'Grapes',
        image: '🍇',
        pronunciation: '/ɡreɪps/',
        sentence: 'I eat grapes for a snack.',
        description: 'Small, round fruit that grows in bunches.'
      },
      {
        word: 'Giraffe',
        image: '🦒',
        pronunciation: '/dʒɪˈrɑːf/',
        sentence: 'The giraffe is very tall.',
        description: 'A tall animal with a long neck and spots.'
      },
      {
        word: 'Garden',
        image: '🌻',
        pronunciation: '/ˈɡɑːr.dən/',
        sentence: 'I play in the garden.',
        description: 'A place where flowers and plants grow.'
      },
      {
        word: 'Gift',
        image: '🎁',
        pronunciation: '/ɡɪft/',
        sentence: 'I give a gift.',
        description: 'A present you give to someone.'
      },
      {
        word: 'Girl',
        image: '👧',
        pronunciation: '/ɡɜːrl/',
        sentence: 'The girl is my friend.',
        description: 'A young female person.'
      },
      {
        word: 'Globe',
        image: '🌍',
        pronunciation: '/ɡloʊb/',
        sentence: 'The globe shows the world.',
        description: 'A round ball with a map of the world.'
      }
    ]
  },
  {
    id: 'h',
    letter: 'H',
    lowercase: 'h',
    sound: '/h/',
    phonetic: 'huh',
    description: 'H is for Horse! H is for House!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Horse',
        image: '🐴',
        pronunciation: '/hɔːrs/',
        sentence: 'The horse runs fast.',
        description: 'A big animal that people can ride.'
      },
      {
        word: 'House',
        image: '🏠',
        pronunciation: '/haʊs/',
        sentence: 'I live in a house.',
        description: 'A building where people live.'
      },
      {
        word: 'Hat',
        image: '🧢',
        pronunciation: '/hæt/',
        sentence: 'I wear a hat on my head.',
        description: 'Something you wear on your head.'
      },
      {
        word: 'Heart',
        image: '❤️',
        pronunciation: '/hɑːrt/',
        sentence: 'My heart beats fast.',
        description: 'The organ in your chest that pumps blood.'
      },
      {
        word: 'Honey',
        image: '🍯',
        pronunciation: '/ˈhʌn.i/',
        sentence: 'Honey is sweet and golden.',
        description: 'A sweet, sticky food made by bees.'
      },
      {
        word: 'Helicopter',
        image: '🚁',
        pronunciation: '/ˈhel.ɪ.kɒp.tər/',
        sentence: 'The helicopter flies in the sky.',
        description: 'A flying machine with spinning blades.'
      },
      {
        word: 'Hippo',
        image: '🦛',
        pronunciation: '/ˈhɪp.əʊ/',
        sentence: 'The hippo is big and heavy.',
        description: 'A large animal that lives in water.'
      }
    ]
  },
  {
    id: 'i',
    letter: 'I',
    lowercase: 'i',
    sound: '/ɪ/',
    phonetic: 'ih',
    description: 'I is for Ice cream! I is for Insect!',
    difficulty: 1,
    category: 'vowels',
    words: [
      {
        word: 'Ice Cream',
        image: '🍦',
        pronunciation: '/aɪs kriːm/',
        sentence: 'I love ice cream.',
        description: 'A sweet, cold treat that melts in your mouth.'
      },
      {
        word: 'Insect',
        image: '🐛',
        pronunciation: '/ˈɪn.sekt/',
        sentence: 'The insect is small and crawly.',
        description: 'A tiny creature with six legs.'
      },
      {
        word: 'Igloo',
        image: '🏔️',
        pronunciation: '/ˈɪɡ.luː/',
        sentence: 'The igloo is made of ice.',
        description: 'A house made of ice and snow.'
      },
      {
        word: 'Island',
        image: '🏝️',
        pronunciation: '/ˈaɪ.lənd/',
        sentence: 'The island is surrounded by water.',
        description: 'A piece of land in the middle of water.'
      },
      {
        word: 'Iguana',
        image: '🦎',
        pronunciation: '/ɪˈɡwɑː.nə/',
        sentence: 'The iguana is a type of lizard.',
        description: 'A large lizard that lives in warm places.'
      },
      {
        word: 'Ink',
        image: '🖊️',
        pronunciation: '/ɪŋk/',
        sentence: 'The ink is black and blue.',
        description: 'The liquid used in pens.'
      },
      {
        word: 'Ice',
        image: '🧊',
        pronunciation: '/aɪs/',
        sentence: 'Ice is cold and frozen.',
        description: 'Frozen water that is cold and hard.'
      }
    ]
  },
  {
    id: 'j',
    letter: 'J',
    lowercase: 'j',
    sound: '/dʒ/',
    phonetic: 'juh',
    description: 'J is for Jump! J is for Juice!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Jump',
        image: '🦘',
        pronunciation: '/dʒʌmp/',
        sentence: 'I can jump high.',
        description: 'To push yourself up off the ground.'
      },
      {
        word: 'Juice',
        image: '🧃',
        pronunciation: '/dʒuːs/',
        sentence: 'I drink orange juice.',
        description: 'A drink made from fruit.'
      },
      {
        word: 'Jellyfish',
        image: '🪼',
        pronunciation: '/ˈdʒel.i.fɪʃ/',
        sentence: 'The jellyfish swims in the sea.',
        description: 'A sea animal with a soft, squishy body.'
      },
      {
        word: 'Jacket',
        image: '🧥',
        pronunciation: '/ˈdʒæk.ɪt/',
        sentence: 'I wear a jacket when it is cold.',
        description: 'A piece of clothing you wear on top.'
      },
      {
        word: 'Jam',
        image: '🍓',
        pronunciation: '/dʒæm/',
        sentence: 'I put jam on my toast.',
        description: 'A sweet spread made from fruit.'
      },
      {
        word: 'Jungle',
        image: '🌴',
        pronunciation: '/ˈdʒʌŋ.ɡəl/',
        sentence: 'The jungle is full of trees and animals.',
        description: 'A thick forest in warm places.'
      },
      {
        word: 'Jewel',
        image: '💎',
        pronunciation: '/ˈdʒuː.əl/',
        sentence: 'The jewel is shiny and sparkles.',
        description: 'A precious stone that glitters.'
      }
    ]
  },
  {
    id: 'k',
    letter: 'K',
    lowercase: 'k',
    sound: '/k/',
    phonetic: 'kuh',
    description: 'K is for King! K is for Kite!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Kite',
        image: '🪁',
        pronunciation: '/kaɪt/',
        sentence: 'I fly my kite in the wind.',
        description: 'A toy that flies in the air with a string.'
      },
      {
        word: 'King',
        image: '👑',
        pronunciation: '/kɪŋ/',
        sentence: 'The king wears a crown.',
        description: 'A man who rules a kingdom.'
      },
      {
        word: 'Kangaroo',
        image: '🦘',
        pronunciation: '/ˌkæŋ.ɡəˈruː/',
        sentence: 'The kangaroo jumps and hops.',
        description: 'An animal from Australia that jumps in pouches.'
      },
      {
        word: 'Key',
        image: '🔑',
        pronunciation: '/kiː/',
        sentence: 'I use a key to open the door.',
        description: 'A small metal tool used to open locks.'
      },
      {
        word: 'Kiss',
        image: '💋',
        pronunciation: '/kɪs/',
        sentence: 'I give my mom a kiss.',
        description: 'A touch with your lips to show love.'
      },
      {
        word: 'Koala',
        image: '🐨',
        pronunciation: '/kəʊˈɑː.lə/',
        sentence: 'The koala sits in a tree.',
        description: 'A small Australian animal that eats leaves.'
      },
      {
        word: 'Kiwi',
        image: '🥝',
        pronunciation: '/ˈkiː.wiː/',
        sentence: 'I eat a green kiwi.',
        description: 'A small, green fruit with brown skin.'
      }
    ]
  },
  {
    id: 'l',
    letter: 'L',
    lowercase: 'l',
    sound: '/l/',
    phonetic: 'luh',
    description: 'L is for Lion! L is for Lemon!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Lion',
        image: '🦁',
        pronunciation: '/ˈlaɪ.ən/',
        sentence: 'The lion is the king of the jungle.',
        description: 'A large, strong animal with a big mane.'
      },
      {
        word: 'Lemon',
        image: '🍋',
        pronunciation: '/ˈlem.ən/',
        sentence: 'The lemon is sour.',
        description: 'A yellow fruit that is very sour.'
      },
      {
        word: 'Ladybug',
        image: '🐞',
        pronunciation: '/ˈleɪ.di.bʌɡ/',
        sentence: 'The ladybug is small and red.',
        description: 'A small, red insect with spots.'
      },
      {
        word: 'Leaf',
        image: '🍃',
        pronunciation: '/liːf/',
        sentence: 'The leaf is green and soft.',
        description: 'A flat part of a plant that grows on a tree.'
      },
      {
        word: 'Lamp',
        image: '💡',
        pronunciation: '/læmp/',
        sentence: 'I turn on the lamp.',
        description: 'A light that sits on a table or floor.'
      },
      {
        word: 'Lizard',
        image: '🦎',
        pronunciation: '/ˈlɪz.ərd/',
        sentence: 'The lizard scuttles on the ground.',
        description: 'A small reptile with a long tail.'
      },
      {
        word: 'Lollipop',
        image: '🍭',
        pronunciation: '/ˈlɒl.i.pɒp/',
        sentence: 'I love eating a lollipop.',
        description: 'Candy on a stick that you lick.'
      }
    ]
  },
  {
    id: 'm',
    letter: 'M',
    lowercase: 'm',
    sound: '/m/',
    phonetic: 'mmm',
    description: 'M is for Monkey! M is for Moon!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Monkey',
        image: '🐒',
        pronunciation: '/ˈmʌŋ.ki/',
        sentence: 'The monkey climbs trees.',
        description: 'A playful animal that likes bananas.'
      },
      {
        word: 'Moon',
        image: '🌕',
        pronunciation: '/muːn/',
        sentence: 'The moon shines at night.',
        description: 'A big light in the sky at night.'
      },
      {
        word: 'Milk',
        image: '🥛',
        pronunciation: '/mɪlk/',
        sentence: 'I drink milk every day.',
        description: 'A white liquid that comes from cows.'
      },
      {
        word: 'Mountain',
        image: '⛰️',
        pronunciation: '/ˈmaʊn.tɪn/',
        sentence: 'The mountain is very tall.',
        description: 'A very tall hill with rocks on top.'
      },
      {
        word: 'Mouse',
        image: '🐭',
        pronunciation: '/maʊs/',
        sentence: 'The mouse is small and cute.',
        description: 'A tiny animal with a long tail.'
      },
      {
        word: 'Mushroom',
        image: '🍄',
        pronunciation: '/ˈmʌʃ.ruːm/',
        sentence: 'The mushroom grows in the forest.',
        description: 'A small, umbrella-shaped plant you can eat.'
      },
      {
        word: 'Music',
        image: '🎵',
        pronunciation: '/ˈmjuː.zɪk/',
        sentence: 'I love to listen to music.',
        description: 'A pattern of sounds that you sing or play.'
      }
    ]
  },
  {
    id: 'n',
    letter: 'N',
    lowercase: 'n',
    sound: '/n/',
    phonetic: 'nnn',
    description: 'N is for Nest! N is for Nut!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Nest',
        image: '🪺',
        pronunciation: '/nest/',
        sentence: 'The bird has a nest.',
        description: 'A small home made by birds to hold their eggs.'
      },
      {
        word: 'Nut',
        image: '🥜',
        pronunciation: '/nʌt/',
        sentence: 'I eat a nut.',
        description: 'A food with a hard shell.'
      },
      {
        word: 'Night',
        image: '🌙',
        pronunciation: '/naɪt/',
        sentence: 'It is dark at night.',
        description: 'The time when it is dark and many people sleep.'
      },
      {
        word: 'Nose',
        image: '👃',
        pronunciation: '/noʊz/',
        sentence: 'I smell with my nose.',
        description: 'The body part on your face that smells and breathes.'
      },
      {
        word: 'Nurse',
        image: '👩‍⚕️',
        pronunciation: '/nɜːrs/',
        sentence: 'The nurse helps sick people.',
        description: 'Someone who cares for people who are not feeling well.'
      },
      {
        word: 'Noodles',
        image: '🍜',
        pronunciation: '/ˈnuː.dəlz/',
        sentence: 'I eat noodles for lunch.',
        description: 'Long, thin pieces of pasta that you can eat with sauce.'
      },
      {
        word: 'Newspaper',
        image: '📰',
        pronunciation: '/ˈnuːz.peɪ.pər/',
        sentence: 'The newspaper tells us news.',
        description: 'A paper with news and pictures printed on it.'
      }
    ]
  },
  {
    id: 'o',
    letter: 'O',
    lowercase: 'o',
    sound: '/ɒ/',
    phonetic: 'oh',
    description: 'O is for Owl! O is for Orange!',
    difficulty: 1,
    category: 'vowels',
    words: [
      {
        word: 'Owl',
        image: '🦉',
        pronunciation: '/aʊl/',
        sentence: 'The owl is awake at night.',
        description: 'A bird that stays awake at night and says "hoot".'
      },
      {
        word: 'Orange',
        image: '🍊',
        pronunciation: '/ˈɒr.ɪndʒ/',
        sentence: 'I eat an orange.',
        description: 'A round, orange fruit that is sweet and juicy.'
      },
      {
        word: 'Octopus',
        image: '🐙',
        pronunciation: '/ˈɒk.tə.pəs/',
        sentence: 'The octopus has eight arms.',
        description: 'A sea animal with eight long arms.'
      },
      {
        word: 'Ostrich',
        image: '🐦',
        pronunciation: '/ˈɒs.trɪtʃ/',
        sentence: 'The ostrich cannot fly.',
        description: 'A big bird that can run very fast but cannot fly.'
      },
      {
        word: 'Ocean',
        image: '🌊',
        pronunciation: '/ˈəʊ.ʃən/',
        sentence: 'The ocean is big and blue.',
        description: 'A very big body of water with lots of fish.'
      },
      {
        word: 'Onion',
        image: '🧅',
        pronunciation: '/ˈʌn.jən/',
        sentence: 'The onion makes me cry.',
        description: 'A round, smelly vegetable you can eat in salads.'
      },
      {
        word: 'Olive',
        image: '🫒',
        pronunciation: '/ˈɒl.ɪv/',
        sentence: 'I eat an olive.',
        description: 'A small, green or black fruit that is salty.'
      }
    ]
  },
  {
    id: 'p',
    letter: 'P',
    lowercase: 'p',
    sound: '/p/',
    phonetic: 'puh',
    description: 'P is for Penguin! P is for Pig!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Penguin',
        image: '🐧',
        pronunciation: '/ˈpeŋ.ɡwɪn/',
        sentence: 'The penguin waddles on ice.',
        description: 'A black and white bird that lives in cold, icy places.'
      },
      {
        word: 'Pig',
        image: '🐷',
        pronunciation: '/pɪɡ/',
        sentence: 'The pig is pink and muddy.',
        description: 'A farm animal that says "oink".'
      },
      {
        word: 'Pizza',
        image: '🍕',
        pronunciation: '/ˈpiːt.sə/',
        sentence: 'I like to eat pizza.',
        description: 'A circle of dough with cheese and toppings on top.'
      },
      {
        word: 'Panda',
        image: '🐼',
        pronunciation: '/ˈpæn.də/',
        sentence: 'The panda eats bamboo.',
        description: 'A black and white bear from China.'
      },
      {
        word: 'Pumpkin',
        image: '🎃',
        pronunciation: '/ˈpʌmp.kɪn/',
        sentence: 'The pumpkin is big and round.',
        description: 'A big, orange vegetable that grows in the ground.'
      },
      {
        word: 'Pencil',
        image: '✏️',
        pronunciation: '/ˈpen.səl/',
        sentence: 'I write with a pencil.',
        description: 'A long, thin tool you use to write or draw.'
      },
      {
        word: 'Parrot',
        image: '🦜',
        pronunciation: '/ˈpær.ət/',
        sentence: 'The parrot is colorful and talks.',
        description: 'A bird that can copy human words.'
      }
    ]
  },
  {
    id: 'q',
    letter: 'Q',
    lowercase: 'q',
    sound: '/kw/',
    phonetic: 'k-wuh',
    description: 'Q is for Queen! Q is for Quack!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Queen',
        image: '👸',
        pronunciation: '/kwiːn/',
        sentence: 'The queen is kind and powerful.',
        description: 'A woman who rules a kingdom with a crown.'
      },
      {
        word: 'Quack',
        image: '🦆',
        pronunciation: '/kwæk/',
        sentence: 'The duck says quack quack.',
        description: 'The sound a duck makes.'
      },
      {
        word: 'Quiet',
        image: '🤫',
        pronunciation: '/ˈkwaɪ.ət/',
        sentence: 'Please be quiet in the library.',
        description: 'When there is no sound or very little sound.'
      },
      {
        word: 'Quilt',
        image: '🛏️',
        pronunciation: '/kwɪlt/',
        sentence: 'The quilt is warm and cozy.',
        description: 'A warm blanket made of different pieces of cloth.'
      },
      {
        word: 'Question',
        image: '❓',
        pronunciation: '/ˈkwes.tʃən/',
        sentence: 'I have a question for you.',
        description: 'A sentence that asks you to answer.'
      },
      {
        word: 'Quick',
        image: '🏃',
        pronunciation: '/kwɪk/',
        sentence: 'The rabbit is quick.',
        description: 'Happening very fast.'
      },
      {
        word: 'Quail',
        image: '🐦',
        pronunciation: '/kweɪl/',
        sentence: 'The quail is a small bird.',
        description: 'A small bird that is hunted and eaten.'
      }
    ]
  },
  {
    id: 'r',
    letter: 'R',
    lowercase: 'r',
    sound: '/r/',
    phonetic: 'ruh',
    description: 'R is for Rabbit! R is for Rainbow!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Rabbit',
        image: '🐰',
        pronunciation: '/ˈræb.ɪt/',
        sentence: 'The rabbit eats carrots.',
        description: 'A small, furry animal with long ears.'
      },
      {
        word: 'Rainbow',
        image: '🌈',
        pronunciation: '/ˈreɪn.bəʊ/',
        sentence: 'The rainbow has many colors.',
        description: 'A colorful arch in the sky after rain.'
      },
      {
        word: 'Robot',
        image: '🤖',
        pronunciation: '/ˈrəʊ.bɒt/',
        sentence: 'The robot is made of metal.',
        description: 'A machine that can do things on its own.'
      },
      {
        word: 'Rocket',
        image: '🚀',
        pronunciation: '/ˈrɒk.ɪt/',
        sentence: 'The rocket goes to space.',
        description: 'A big machine that travels into outer space.'
      },
      {
        word: 'Rose',
        image: '🌹',
        pronunciation: '/rəʊz/',
        sentence: 'The rose is red and beautiful.',
        description: 'A sweet-smelling flower with thorns.'
      },
      {
        word: 'River',
        image: '🏞️',
        pronunciation: '/ˈrɪv.ər/',
        sentence: 'The river is full of water.',
        description: 'A long line of water that flows across the land.'
      },
      {
        word: 'Rain',
        image: '☔',
        pronunciation: '/reɪn/',
        sentence: 'The rain is falling from the sky.',
        description: 'Water drops that fall from clouds.'
      }
    ]
  },
  {
    id: 's',
    letter: 'S',
    lowercase: 's',
    sound: '/s/',
    phonetic: 'sss',
    description: 'S is for Sun! S is for Star!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Sun',
        image: '☀️',
        pronunciation: '/sʌn/',
        sentence: 'The sun is bright and warm.',
        description: 'A giant, bright star in the sky that gives us light.'
      },
      {
        word: 'Star',
        image: '⭐',
        pronunciation: '/stɑːr/',
        sentence: 'The star twinkles in the sky.',
        description: 'A small, shiny light in the sky at night.'
      },
      {
        word: 'Snake',
        image: '🐍',
        pronunciation: '/sneɪk/',
        sentence: 'The snake slithers on the ground.',
        description: 'A long, legless reptile with a forked tongue.'
      },
      {
        word: 'Squirrel',
        image: '🐿️',
        pronunciation: '/ˈskwɪr.əl/',
        sentence: 'The squirrel climbs up the tree.',
        description: 'A cute, bushy-tailed animal that loves acorns.'
      },
      {
        word: 'Starfish',
        image: '⭐',
        pronunciation: '/ˈstɑːr.fɪʃ/',
        sentence: 'The starfish is in the sea.',
        description: 'A star-shaped animal that lives in the ocean.'
      },
      {
        word: 'Socks',
        image: '🧦',
        pronunciation: '/sɒks/',
        sentence: 'I wear socks on my feet.',
        description: 'Soft clothes you wear on your feet inside shoes.'
      },
      {
        word: 'Ship',
        image: '🚢',
        pronunciation: '/ʃɪp/',
        sentence: 'The ship sails on the sea.',
        description: 'A big boat that travels on the water.'
      }
    ]
  },
  {
    id: 't',
    letter: 'T',
    lowercase: 't',
    sound: '/t/',
    phonetic: 'tuh',
    description: 'T is for Turtle! T is for Tree!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Turtle',
        image: '🐢',
        pronunciation: '/ˈtɜːr.təl/',
        sentence: 'The turtle is slow and has a shell.',
        description: 'A reptile with a shell on its back that moves slowly.'
      },
      {
        word: 'Tree',
        image: '🌳',
        pronunciation: '/triː/',
        sentence: 'The tree is tall and green.',
        description: 'A tall plant with a trunk and many leaves.'
      },
      {
        word: 'Tiger',
        image: '🐯',
        pronunciation: '/ˈtaɪ.ɡər/',
        sentence: 'The tiger has orange and black stripes.',
        description: 'A big, striped cat that is very fast and strong.'
      },
      {
        word: 'Tent',
        image: '⛺',
        pronunciation: '/tent/',
        sentence: 'We sleep in a tent in the woods.',
        description: 'A small shelter made of cloth and poles for camping.'
      },
      {
        word: 'Train',
        image: '🚂',
        pronunciation: '/treɪn/',
        sentence: 'The train goes choo-choo!',
        description: 'A series of connected cars that move on a track.'
      },
      {
        word: 'Tulip',
        image: '🌷',
        pronunciation: '/ˈtjuː.lɪp/',
        sentence: 'The tulip is a red flower.',
        description: 'A cup-shaped flower that grows in springtime.'
      },
      {
        word: 'Toast',
        image: '🍞',
        pronunciation: '/toʊst/',
        sentence: 'I eat toast for breakfast.',
        description: 'Bread that has been toasted until golden brown.'
      }
    ]
  },
  {
    id: 'u',
    letter: 'U',
    lowercase: 'u',
    sound: '/ʌ/',
    phonetic: 'uh',
    description: 'U is for Umbrella! U is for Unicorn!',
    difficulty: 1,
    category: 'vowels',
    words: [
      {
        word: 'Umbrella',
        image: '☂️',
        pronunciation: '/ʌmˈbrel.ə/',
        sentence: 'I hold my umbrella when it rains.',
        description: 'A thing you open up to keep dry under the rain.'
      },
      {
        word: 'Unicorn',
        image: '🦄',
        pronunciation: '/ˈjuː.nɪ.kɔːrn/',
        sentence: 'The unicorn is a magical horse.',
        description: 'A make-believe horse with a horn on its head.'
      },
      {
        word: 'Up',
        image: '⬆️',
        pronunciation: '/ʌp/',
        sentence: 'I look up at the sky.',
        description: 'To be above something or toward the sky.'
      },
      {
        word: 'Under',
        image: '⬇️',
        pronunciation: '/ˈʌn.dər/',
        sentence: 'The cat is under the table.',
        description: 'When something is below another thing.'
      },
      {
        word: 'Ukulele',
        image: '🪕',
        pronunciation: '/ˌjuː.kəˈleɪ.li/',
        sentence: 'I play the ukulele.',
        description: 'A small, four-stringed instrument from Hawaii.'
      },
      {
        word: 'Universe',
        image: '🌌',
        pronunciation: '/ˈjuː.nɪ.vɜːrs/',
        sentence: 'The universe is vast and mysterious.',
        description: 'Everything that exists, including stars and planets.'
      },
      {
        word: 'Utensil',
        image: '🍴',
        pronunciation: '/juːˈten.səl/',
        sentence: 'I use a utensil to eat.',
        description: 'A tool you use in the kitchen to eat or cook.'
      }
    ]
  },
  {
    id: 'v',
    letter: 'V',
    lowercase: 'v',
    sound: '/v/',
    phonetic: 'vuh',
    description: 'V is for Violin! V is for Volcano!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Violin',
        image: '🎻',
        pronunciation: '/ˌvaɪ.əˈlɪn/',
        sentence: 'I play the violin.',
        description: 'A wooden instrument with strings that you use a bow on.'
      },
      {
        word: 'Volcano',
        image: '🌋',
        pronunciation: '/vɒlˈkeɪ.nəʊ/',
        sentence: 'The volcano erupted hot lava.',
        description: 'A mountain that can erupt and spray hot lava.'
      },
      {
        word: 'Vulture',
        image: '🦅',
        pronunciation: '/ˈvʌl.tʃər/',
        sentence: 'The vulture flies high in the sky.',
        description: 'A big bird that eats dead animals.'
      },
      {
        word: 'Van',
        image: '🚐',
        pronunciation: '/væn/',
        sentence: 'We ride in the van.',
        description: 'A big vehicle that can carry people or things.'
      },
      {
        word: 'Vegetable',
        image: '🥗',
        pronunciation: '/ˈvedʒ.tə.bəl/',
        sentence: 'I eat vegetables for lunch.',
        description: 'Healthy food that grows in the ground like carrots.'
      },
      {
        word: 'Vest',
        image: '🧥',
        pronunciation: '/vest/',
        sentence: 'I wear a vest on cold days.',
        description: 'A piece of clothing that covers the chest and has no arms.'
      },
      {
        word: 'Voices',
        image: '🗣️',
        pronunciation: '/ˈvɔɪ.sɪz/',
        sentence: 'We use our voices to talk.',
        description: 'The sound that comes from your mouth when you speak.'
      }
    ]
  },
  {
    id: 'w',
    letter: 'W',
    lowercase: 'w',
    sound: '/w/',
    phonetic: 'wuh',
    description: 'W is for Whale! W is for Wheel!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Whale',
        image: '🐋',
        pronunciation: '/weɪl/',
        sentence: 'The whale is the biggest animal in the ocean.',
        description: 'The largest animal that lives in the sea.'
      },
      {
        word: 'Wheel',
        image: '🛞',
        pronunciation: '/wiːl/',
        sentence: 'The wheel is round and turns.',
        description: 'A round part of a car or bike that rolls on the ground.'
      },
      {
        word: 'Watermelon',
        image: '🍉',
        pronunciation: '/ˈwɔː.tərˌmel.ən/',
        sentence: 'I eat juicy watermelon.',
        description: 'A big, green fruit with red, sweet inside.'
      },
      {
        word: 'Wizard',
        image: '🧙',
        pronunciation: '/ˈwɪz.ərd/',
        sentence: 'The wizard casts a magic spell.',
        description: 'A person with magical powers from make-believe stories.'
      },
      {
        word: 'Wind',
        image: '🌬️',
        pronunciation: '/wɪnd/',
        sentence: 'The wind blows the leaves away.',
        description: 'Air that moves and makes things blow around.'
      },
      {
        word: 'Watch',
        image: '⌚',
        pronunciation: '/wɒtʃ/',
        sentence: 'I look at my watch to tell the time.',
        description: 'A small thing on your wrist that tells the time.'
      },
      {
        word: 'Worm',
        image: '🐛',
        pronunciation: '/wɜːrm/',
        sentence: 'The worm lives in the soil.',
        description: 'A tiny, wiggly creature that lives in the dirt.'
      }
    ]
  },
  {
    id: 'x',
    letter: 'X',
    lowercase: 'x',
    sound: '/ks/',
    phonetic: 'ks',
    description: 'X is a letter that can make different sounds. It can sound like /ks/, as in box, or like /z/, as in xylophone!',
    difficulty: 2,
    category: 'consonants',
    words: [
      {
        word: 'Xylophone',
        image: '🎼',
        pronunciation: '/ˈzaɪ.lə.fəʊn/',
        sentence: 'I play the xylophone.',
        description: 'A musical instrument with wooden bars you hit with mallets.'
      },
      {
        word: 'X-ray',
        image: '🩻',
        pronunciation: '/ˈeks.reɪ/',
        sentence: 'The doctor takes an X-ray of my bones.',
        description: 'A special picture that shows the inside of your body.'
      },
      {
        word: 'X-mas',
        image: '🎄',
        pronunciation: '/ˈkrɪs.məs/',
        sentence: 'X-mas means Christmas time!',
        description: 'A holiday where we give gifts and celebrate with family.'
      },
      {
        word: 'Xerox',
        image: '📠',
        pronunciation: '/ˈzɪər.ɒks/',
        sentence: 'I make a Xerox copy of my drawing.',
        description: 'A machine that copies papers and pictures.'
      },
      {
        word: 'Xenopus',
        image: '🐸',
        pronunciation: '/ˈzen.ə.pəs/',
        sentence: 'The Xenopus is a type of frog.',
        description: 'A small, water-dwelling frog from Africa.'
      }
    ]
  },
  {
    id: 'y',
    letter: 'Y',
    lowercase: 'y',
    sound: '/j/',
    phonetic: 'yuh',
    description: 'Y is for Yak! Y is for Yoyo!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Yak',
        image: '🐂',
        pronunciation: '/jæk/',
        sentence: 'The yak has thick, furry hair.',
        description: 'A big, hairy animal from the mountains that carries things.'
      },
      {
        word: 'Yoyo',
        image: '🪀',
        pronunciation: '/ˈjoʊ.joʊ/',
        sentence: 'I play with my yoyo.',
        description: 'A toy that spins up and down on a string.'
      },
      {
        word: 'Yellow',
        image: '💛',
        pronunciation: '/ˈjel.əʊ/',
        sentence: 'The sun is yellow.',
        description: 'A bright color, like the sun or a lemon.'
      },
      {
        word: 'Yogurt',
        image: '🫙',
        pronunciation: '/ˈjoʊ.ɡərt/',
        sentence: 'I eat yogurt for breakfast.',
        description: 'A creamy, white food that is made from milk.'
      },
      {
        word: 'Yarn',
        image: '🧶',
        pronunciation: '/jɑːrn/',
        sentence: 'I use yarn to knit.',
        description: 'A long, thin piece of fiber used to make clothes.'
      },
      {
        word: 'Yawn',
        image: '🥱',
        pronunciation: '/jɔːn/',
        sentence: 'I yawn when I am tired.',
        description: 'The sound and action you make when you are sleepy.'
      },
      {
        word: 'Year',
        image: '📅',
        pronunciation: '/jɪər/',
        sentence: 'There are 365 days in a year.',
        description: 'A long time that equals 12 months.'
      }
    ]
  },
  {
    id: 'z',
    letter: 'Z',
    lowercase: 'z',
    sound: '/z/',
    phonetic: 'zzz',
    description: 'Z is for Zebra! Z is for Zero!',
    difficulty: 1,
    category: 'consonants',
    words: [
      {
        word: 'Zebra',
        image: '🦓',
        pronunciation: '/ˈzeb.rə/',
        sentence: 'The zebra has black and white stripes.',
        description: 'An animal like a horse with black and white stripes.'
      },
      {
        word: 'Zero',
        image: '0️⃣',
        pronunciation: '/ˈzɪə.rəʊ/',
        sentence: 'Zero means nothing.',
        description: 'The number 0. It means nothing.'
      },
      {
        word: 'Zoo',
        image: '🦁',
        pronunciation: '/zuː/',
        sentence: 'We go to the zoo to see animals.',
        description: 'A place where many animals live for you to see.'
      },
      {
        word: 'Zipper',
        image: '🔗',
        pronunciation: '/ˈzɪp.ər/',
        sentence: 'I zip up my zipper.',
        description: 'A thing that opens and closes bags and clothes.'
      },
      {
        word: 'Zigzag',
        image: '〰️',
        pronunciation: '/ˈzɪɡ.zæɡ/',
        sentence: 'The path goes zigzag.',
        description: 'A line that goes left, then right, then left again.'
      },
      {
        word: 'Zoom',
        image: '🚀',
        pronunciation: '/zuːm/',
        sentence: 'The car zooms down the road.',
        description: 'To move very fast or to make something bigger.'
      },
      {
        word: 'Zombie',
        image: '🧟',
        pronunciation: '/ˈzɒm.bi/',
        sentence: 'The zombie is a make-believe monster.',
        description: 'A make-believe creature from scary stories.'
      }
    ]
  }
];

const getLetterPosition = (word, letterId) => {
  const index = word.toLowerCase().indexOf(letterId);
  if (index === 0) return 'beginning';
  if (index === word.length - 1) return 'end';
  return 'middle';
};

export const ALPHABET_DATA = BASE_ALPHABET_DATA.map((letter) => ({
  ...letter,
  words: [...letter.words, ...getExtraAlphabetWords(letter.id)].map((word) => ({
    ...word,
    letterPosition: getLetterPosition(word.word, letter.id),
  })),
}));

/**
 * Get letter by ID
 */
export const getLetterById = (id) => {
  return ALPHABET_DATA.find(letter => letter.id === id);
};

/**
 * Get letters by category
 */
export const getLettersByCategory = (category) => {
  return ALPHABET_DATA.filter(letter => letter.category === category);
};

/**
 * Get letters by difficulty
 */
export const getLettersByDifficulty = (difficulty) => {
  return ALPHABET_DATA.filter(letter => letter.difficulty === difficulty);
};

/**
 * Search letters and vocabulary
 */
export const searchAlphabet = (query) => {
  const lowerQuery = query.toLowerCase();
  
  const letterResults = ALPHABET_DATA.filter(letter => 
    letter.letter.toLowerCase().includes(lowerQuery) ||
    letter.lowercase.includes(lowerQuery) ||
    letter.description.toLowerCase().includes(lowerQuery)
  );
  
  const wordResults = ALPHABET_DATA.filter(letter =>
    letter.words.some(word =>
      word.word.toLowerCase().includes(lowerQuery) ||
      word.sentence.toLowerCase().includes(lowerQuery) ||
      word.description.toLowerCase().includes(lowerQuery)
    )
  );
  
  // Combine and deduplicate
  const combined = [...letterResults, ...wordResults];
  return [...new Set(combined)];
};

/**
 * Get vocabulary words for a letter
 */
export const getVocabularyForLetter = (letterId) => {
  const letter = getLetterById(letterId);
  return letter ? letter.words : [];
};

/**
 * Get all vocabulary words
 */
export const getAllVocabulary = () => {
  const allWords = [];
  ALPHABET_DATA.forEach(letter => {
    letter.words.forEach(word => {
      allWords.push({
        ...word,
        letter: letter.letter,
        letterId: letter.id
      });
    });
  });
  return allWords;
};