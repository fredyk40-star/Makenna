import {
  FaHome,
  FaBook,
  FaGamepad,
  FaUser,
  FaCog,
} from 'react-icons/fa';

export const ROUTES = {
  HOME: '/',
  MISSION: '/mission',
  WELCOME: '/welcome',
  LEARN: '/learn',
  GAMES: '/games',
  VIDEOS: '/videos',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  PARENT_ZONE: '/parent-zone',
  TUTOR: '/tutor',
  LOGIN: '/login',
  REGISTER: '/register',
  SUPPORT: '/support',
  RESET_CREDENTIAL: '/reset-credential',
  // Developer Portal (Hidden - not in navigation)
  DEVELOPER_LOGIN: '/developer-login',
  DEVELOPER_FORGOT_PASSWORD: '/developer-forgot-password',
  DEVELOPER_RESET_PASSWORD: '/developer-reset-password',
  DEVELOPER: '/developer',
  // Teacher Portal
  TEACHER: '/teacher',
  // Alphabet Routes
  ALPHABET: '/alphabet',
  ALPHABET_LESSON: '/alphabet/lesson/:letterId',
  ALPHABET_TRACE: '/alphabet/trace/:letterId/:mode?',
  // Game Routes
  ALPHABET_GAMES: '/games/alphabet',
  ANIMAL_SAFARI: '/animal-safari',
  DRAWING: '/drawing',
  PORTFOLIO: '/portfolio',
  STICKERS: '/stickers',
  REWARDS: '/rewards',
  REVISION: '/revision',
  CAMERA_HUNT: '/camera-hunt',
  // Reading Routes
  WORD_BUILDER: '/reading/word-builder',
  SIGHT_WORDS: '/reading/sight-words',
  // Story Routes
  STORIES: '/stories',
  STORY_READER: '/story/:storyId',
  // Graduation Routes
  GRADUATION: '/graduation',

  // Bible Time Routes
  BIBLE_TIME: '/bible-time',
  BIBLE_STORY_READER: '/bible-time/:storyId',

  // Science Lab Routes
  SCIENCE_LAB: '/science-lab',
  WATER_CYCLE: '/science-lab/water-cycle',
  PARTS_OF_A_PLANT: '/science-lab/parts-of-a-plant',
  SOLAR_SYSTEM: '/science-lab/solar-system',

  // Ghana Explorer Routes
  GHANA_EXPLORER: '/ghana-explorer',
  GHANA_LANGUAGES: '/ghana-languages',

  // Numbers Routes
  NUMBERS: '/numbers',
  NUMBERS_LESSON: '/numbers/lesson/:numberId',
  NUMBERS_TRACE: '/numbers/trace/:numberId',
  NUMBERS_GAMES: '/numbers/games',
  NUMBERS_GAME: '/numbers/game/:gameId',
  NUMBERS_STORIES: '/numbers/stories',
  NUMBERS_STORY_READER: '/numbers/story/:storyId',
  NUMBERS_MASTERY: '/numbers/mastery',

  // Shapes & Colours Routes
  SHAPES: '/shapes',
  SHAPE_LESSON: '/shapes/lesson/:shapeId',
  SHAPES_GAMES: '/games/shapes',
  SHAPE_MATCH: '/games/shapes/shape-match',
  FIND_THE_SHAPE: '/games/shapes/find-the-shape',
  COLOUR_PICKER: '/games/shapes/colour-picker',
  SHAPE_SORTING: '/games/shapes/shape-sorting',
  SHAPE_MEMORY: '/games/shapes/shape-memory',
  COLOURS: '/colours',
  COLOUR_LESSON: '/colours/lesson/:colourId',

  // Maths Routes
  MATHS: '/maths',
  MATHS_ADDITION: '/maths/addition',
  MATHS_SUBTRACTION: '/maths/subtraction',
  MATHS_COUNTING: '/maths/counting',
  MATHS_COMPARE: '/maths/compare',
  // Music Routes
  MUSIC_LIBRARY: '/music',
  MUSIC_SONG: '/music/:songId',
  MUSIC_KARAOKE: '/music/karaoke/:songId',
  MUSIC_RECORD: '/music/record/:songId',
  MUSIC_GAMES: '/music/games',
};

export const NAV_ITEMS = [
  { path: ROUTES.HOME, label: 'Home', icon: FaHome, ariaLabel: 'Home' },
  { path: ROUTES.LEARN, label: 'Learn', icon: FaBook, ariaLabel: 'Learning' },
  { path: ROUTES.GAMES, label: 'Games', icon: FaGamepad, ariaLabel: 'Games' },
  { path: ROUTES.PROFILE, label: 'Profile', icon: FaUser, ariaLabel: 'Profile' },
  { path: ROUTES.SETTINGS, label: 'Settings', icon: FaCog, ariaLabel: 'Settings' },
];

export const isActiveRoute = (pathname, route) => {
  if (route === ROUTES.HOME) {
    return pathname === route;
  }
  return pathname.startsWith(route);
};