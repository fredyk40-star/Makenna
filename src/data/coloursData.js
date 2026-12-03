/**
 * Shapes & Colours Adventure - Colours Data
 * Ghana-friendly examples and emotional associations
 */

const STARTER_COLOURS = [
  {
    id: 'red', name: 'Red', hex: '#EF4444', emoji: '🔴', realObject: 'Mango',
    objectEmoji: '🥭', emotion: 'Exciting and bold', audioLabel: 'Red',
    description: 'Red is the colour of ripe mangoes', difficulty: 1, category: 'primary',
  },
  {
    id: 'blue', name: 'Blue', hex: '#3B82F6', emoji: '🔵', realObject: 'Sky',
    objectEmoji: '☀️', emotion: 'Calm and peaceful', audioLabel: 'Blue',
    description: 'Blue is the colour of the sky', difficulty: 1, category: 'primary',
  },
  {
    id: 'yellow', name: 'Yellow', hex: '#FBBF24', emoji: '🟡', realObject: 'Sun',
    objectEmoji: '🌞', emotion: 'Happy and bright', audioLabel: 'Yellow',
    description: 'Yellow is the colour of sunshine', difficulty: 1, category: 'primary',
  },
  {
    id: 'green', name: 'Green', hex: '#22C55E', emoji: '🟢', realObject: 'Cocoa pod',
    objectEmoji: '🌿', emotion: 'Growing and fresh', audioLabel: 'Green',
    description: 'Green is the colour of cocoa trees', difficulty: 1, category: 'primary',
  },
  {
    id: 'orange', name: 'Orange', hex: '#FB923C', emoji: '🟠', realObject: 'Orange fruit',
    objectEmoji: '🍊', emotion: 'Warm and energetic', audioLabel: 'Orange',
    description: 'Orange is the colour of oranges', difficulty: 2, category: 'secondary',
  },
  {
    id: 'purple', name: 'Purple', hex: '#A78BFA', emoji: '🟣', realObject: 'Kente cloth',
    objectEmoji: '🧶', emotion: 'Royal and creative', audioLabel: 'Purple',
    description: 'Purple is the colour of royal Kente cloth', difficulty: 2, category: 'secondary',
  },
  {
    id: 'black', name: 'Black', hex: '#1F2937', emoji: '⚫', realObject: 'Night sky',
    objectEmoji: '🌙', emotion: 'Strong and powerful', audioLabel: 'Black',
    description: 'Black is the colour of the night', difficulty: 1, category: 'neutral',
  },
  {
    id: 'white', name: 'White', hex: '#F9FAFB', emoji: '⚪', realObject: 'Clouds',
    objectEmoji: '☁️', emotion: 'Pure and clean', audioLabel: 'White',
    description: 'White is the colour of clouds', difficulty: 1, category: 'neutral',
  },
];

const COLOUR_FAMILIES = [
  { name: 'Red', hue: 0 },
  { name: 'Scarlet', hue: 8 },
  { name: 'Coral', hue: 16 },
  { name: 'Orange', hue: 25 },
  { name: 'Amber', hue: 32 },
  { name: 'Gold', hue: 44 },
  { name: 'Yellow', hue: 55 },
  { name: 'Chartreuse', hue: 80 },
  { name: 'Lime', hue: 100 },
  { name: 'Green', hue: 130 },
  { name: 'Mint', hue: 150 },
  { name: 'Teal', hue: 170 },
  { name: 'Cyan', hue: 185 },
  { name: 'Sky Blue', hue: 200 },
  { name: 'Blue', hue: 215 },
  { name: 'Navy', hue: 230 },
  { name: 'Indigo', hue: 245 },
  { name: 'Violet', hue: 265 },
  { name: 'Purple', hue: 280 },
  { name: 'Magenta', hue: 305 },
  { name: 'Pink', hue: 325 },
  { name: 'Rose', hue: 340 },
  { name: 'Brown', hue: 22 },
  { name: 'Grey', hue: 0, neutral: true },
];

const SHADE_VARIATIONS = [
  { id: 'pale', label: 'Pale', saturation: 55, lightness: 88 },
  { id: 'light', label: 'Light', saturation: 70, lightness: 78 },
  { id: 'soft', label: 'Soft', saturation: 55, lightness: 66 },
  { id: 'bright', label: 'Bright', saturation: 85, lightness: 56 },
  { id: 'deep', label: 'Deep', saturation: 80, lightness: 42 },
  { id: 'dark', label: 'Dark', saturation: 70, lightness: 28 },
  { id: 'muted', label: 'Muted', saturation: 35, lightness: 54 },
  { id: 'vivid', label: 'Vivid', saturation: 100, lightness: 48 },
  { id: 'pastel', label: 'Pastel', saturation: 45, lightness: 82 },
];

const hslToHex = (hue, saturation, lightness) => {
  const s = saturation / 100;
  const l = lightness / 100;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const x = chroma * (1 - Math.abs((hue / 60) % 2 - 1));
  const match = l - chroma / 2;
  const [red, green, blue] = hue < 60
    ? [chroma, x, 0]
    : hue < 120
      ? [x, chroma, 0]
      : hue < 180
        ? [0, chroma, x]
        : hue < 240
          ? [0, x, chroma]
          : hue < 300
            ? [x, 0, chroma]
            : [chroma, 0, x];
  const toChannel = (channel) => Math.round((channel + match) * 255).toString(16).padStart(2, '0');
  return `#${toChannel(red)}${toChannel(green)}${toChannel(blue)}`.toUpperCase();
};

const generatedColours = COLOUR_FAMILIES.flatMap((family) =>
  SHADE_VARIATIONS.map((shade) => {
    const name = `${shade.label} ${family.name}`;
    return {
      id: `${family.name.toLowerCase().replace(/\s+/g, '-')}-${shade.id}`,
      name,
      hex: hslToHex(
        family.hue,
        family.neutral ? 0 : shade.saturation,
        shade.lightness
      ),
      emoji: '🎨',
      realObject: 'paint',
      objectEmoji: '🖌️',
      emotion: `${shade.label} and ${family.name.toLowerCase()}`,
      audioLabel: name,
      description: `${name} is a shade of ${family.name.toLowerCase()}.`,
      difficulty: 2,
      category: 'advanced',
    };
  })
);

export const COLOURS_DATA = [...STARTER_COLOURS, ...generatedColours];

const shuffle = (items) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

export const getColourQuizOptions = (target) => {
  const distractors = shuffle(COLOURS_DATA.filter((colour) => colour.id !== target.id)).slice(0, 3);
  return shuffle([target, ...distractors]);
};

export const getColourTextColor = (hex) => {
  const channels = hex.match(/[0-9a-f]{2}/gi)?.map((channel) => parseInt(channel, 16) / 255);
  if (!channels || channels.length !== 3) return '#111827';
  const luminance = channels
    .map((channel) => (channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4))
    .reduce((total, channel, index) => total + channel * [0.2126, 0.7152, 0.0722][index], 0);
  return luminance > 0.179 ? '#111827' : '#FFFFFF';
};

export const getColourById = (id) => COLOURS_DATA.find(colour => colour.id === id);

export const getColoursByCategory = (category) =>
  COLOURS_DATA.filter(colour => colour.category === category);

export const searchColours = (query) => {
  const lowerQuery = String(query || '').toLowerCase();
  return COLOURS_DATA.filter(colour =>
    colour.name.toLowerCase().includes(lowerQuery) ||
    colour.realObject.toLowerCase().includes(lowerQuery) ||
    colour.emotion.toLowerCase().includes(lowerQuery)
  );
};
