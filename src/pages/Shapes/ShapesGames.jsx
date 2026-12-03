import { motion } from 'framer-motion';
import GameHub from '../../components/games/GameHub';

const ShapesGames = () => {
  const games = [
    {
      id: 'shape-match',
      title: 'Shape Match',
      description: 'Match the shapes!',
      icon: '🔄',
      difficulty: 'easy',
      category: 'shapes',
      estimatedTime: 5,
      path: '/games/shapes/shape-match',
      locked: false
    },
    {
      id: 'find-the-shape',
      title: 'Find the Shape',
      description: 'Find all the hidden shapes!',
      icon: '🔍',
      difficulty: 'medium',
      category: 'shapes',
      estimatedTime: 8,
      path: '/games/shapes/find-the-shape',
      locked: false
    },
    {
      id: 'colour-picker',
      title: 'Colour Picker',
      description: 'Pick the right colour!',
      icon: '🎨',
      difficulty: 'easy',
      category: 'colours',
      estimatedTime: 5,
      path: '/games/shapes/colour-picker',
      locked: false
    },
    {
      id: 'shape-sorting',
      title: 'Shape Sorting',
      description: 'Sort objects by shape!',
      icon: '📥',
      difficulty: 'easy',
      category: 'shapes',
      estimatedTime: 5,
      path: '/games/shapes/shape-sorting',
      locked: false
    },
    {
      id: 'shape-memory',
      title: 'Shape Memory',
      description: 'Flip cards and find matching shapes!',
      icon: '🃏',
      difficulty: 'medium',
      category: 'memory',
      estimatedTime: 8,
      path: '/games/shapes/shape-memory',
      locked: false
    },
    {
      id: 'shape-sides',
      title: 'Shape Sides Challenge',
      description: 'Count the straight sides on each shape!',
      icon: '🔢',
      difficulty: 'medium',
      category: 'shapes',
      estimatedTime: 6,
      path: '/games/shapes/shape-sides',
      locked: false
    },
    {
      id: 'solid-shape-match',
      title: '3D Shape Explorer',
      description: 'Meet cubes, spheres, cones and more!',
      icon: '🧊',
      difficulty: 'medium',
      category: 'shapes',
      estimatedTime: 5,
      path: '/games/shapes/solid-shape-match',
      locked: false
    },
    {
      id: 'colour-shade-match',
      title: 'Colour Shade Match',
      description: 'Listen and choose a colour shade!',
      icon: '🖌️',
      difficulty: 'medium',
      category: 'colours',
      estimatedTime: 5,
      path: '/games/shapes/colour-shade-match',
      locked: false
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-6 pb-4"
    >
      <GameHub
        games={games}
        title="🎨 Shapes Games"
        subtitle="Play and learn your shapes!"
      />
    </motion.div>
  );
};

export default ShapesGames;
