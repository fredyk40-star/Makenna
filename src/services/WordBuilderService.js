import readingEngine from './ReadingEngine';

/**
 * Word Builder Service - Manages word building activities
 */

export class WordBuilderService {
  constructor() {
    this.activeBuilds = new Map();
    this.history = new Map();
    this.loadFromStorage();
  }

  /**
   * Load data from localStorage
   */
  loadFromStorage() {
    try {
      const data = localStorage.getItem('word_builder_data');
      if (data) {
        const parsed = JSON.parse(data);
        this.history = new Map(Object.entries(parsed.history || {}));
      }
    } catch (error) {
      console.warn('Failed to load word builder data:', error);
    }
  }

  /**
   * Save data to localStorage
   */
  saveToStorage() {
    try {
      const data = {
        history: Object.fromEntries(this.history)
      };
      localStorage.setItem('word_builder_data', JSON.stringify(data));
    } catch (error) {
      console.warn('Failed to save word builder data:', error);
    }
  }

  /**
   * Create a new word building activity
   */
  createWordBuild(word, letters) {
    const id = Date.now().toString(36) + Math.random().toString(36).substr(2);
    const targetLetters = [...letters];
    
    const build = {
      id,
      word,
      letters: targetLetters,
      shuffled: this.shuffleArray(targetLetters),
      placedLetters: Array(targetLetters.length).fill(null),
      completed: false,
      completionRecorded: false,
      attempts: 0,
      time: 0,
      hints: 0,
      startTime: Date.now(),
      history: []
    };
    
    this.activeBuilds.set(id, build);
    return build;
  }

  /**
   * Submit a letter placement
   */
  submitPlacement(buildId, letterIndex, position) {
    const build = this.activeBuilds.get(buildId);
    if (
      !build
      || build.completed
      || !Number.isInteger(letterIndex)
      || !Number.isInteger(position)
      || letterIndex < 0
      || letterIndex >= build.shuffled.length
      || position < 0
      || position >= build.letters.length
      || build.shuffled[letterIndex] === null
      || build.placedLetters[position] !== null
    ) return null;
    
    const result = {
      correct: false,
      message: '',
      progress: 0
    };
    
    // Check if the letter is in the correct position
    if (build.letters[position] === build.shuffled[letterIndex]) {
      result.correct = true;
      build.placedLetters[position] = build.shuffled[letterIndex];
      build.shuffled[letterIndex] = null;
      
      const placedCount = build.placedLetters.filter(letter => letter !== null).length;
      if (placedCount === build.letters.length) {
        build.completed = true;
        result.message = 'Word completed! 🌟';
        result.progress = 100;
      } else {
        result.progress = (placedCount / build.letters.length) * 100;
        result.message = 'Great placement! Keep going!';
      }
    } else {
      result.message = 'Try another spot! 🤔';
      result.progress = (build.placedLetters.filter(letter => letter !== null).length / build.letters.length) * 100;
    }
    
    build.attempts++;
    build.history.push({
      letterIndex,
      position,
      correct: result.correct,
      timestamp: Date.now()
    });
    
    this.saveToStorage();
    return result;
  }

  /**
   * Get a hint for the current build
   */
  getHint(buildId) {
    const build = this.activeBuilds.get(buildId);
    if (!build || build.completed) return null;

    const emptyPos = build.placedLetters.findIndex(letter => letter === null);
    if (emptyPos === -1) return null;

    const correctLetter = build.letters[emptyPos];
    const letterIndex = build.shuffled.findIndex(letter => letter === correctLetter);
    if (letterIndex === -1) return null;
    build.hints++;
    const availableLetters = build.shuffled.filter(letter => letter !== null);
    
    return {
      position: emptyPos,
      letter: correctLetter,
      letterIndex,
      availableLetters: availableLetters,
      message: `Try putting '${correctLetter}' in position ${emptyPos + 1}!`
    };
  }

  /**
   * Reset a build
   */
  resetBuild(buildId) {
    const build = this.activeBuilds.get(buildId);
    if (!build) return null;
    
    build.shuffled = this.shuffleArray([...build.letters]);
    build.placedLetters = Array(build.letters.length).fill(null);
    build.completed = false;
    build.completionRecorded = false;
    build.attempts = 0;
    build.hints = 0;
    build.history = [];
    build.startTime = Date.now();
    
    this.saveToStorage();
    return build;
  }

  /**
   * Get build progress
   */
  getBuildProgress(buildId) {
    const build = this.activeBuilds.get(buildId);
    if (!build) return 0;
    
    const placed = build.placedLetters.filter(letter => letter !== null).length;
    return (placed / build.letters.length) * 100;
  }

  /**
   * Check if build is complete
   */
  isBuildComplete(buildId) {
    const build = this.activeBuilds.get(buildId);
    return build ? build.completed : false;
  }

  /**
   * Get build statistics
   */
  getBuildStats(buildId) {
    const build = this.activeBuilds.get(buildId);
    if (!build) return null;
    
    return {
      id: build.id,
      word: build.word,
      attempts: build.attempts,
      hints: build.hints,
      time: Math.floor((Date.now() - build.startTime) / 1000),
      completed: build.completed,
      history: build.history
    };
  }

  /**
   * Get word building history for a user
   */
  getHistory() {
    return Object.fromEntries(this.history);
  }

  /**
   * Record completed build
   */
  recordCompletion(buildId) {
    const build = this.activeBuilds.get(buildId);
    if (!build || !build.completed || build.completionRecorded) return null;
    
    const stats = this.getBuildStats(buildId);
    build.completionRecorded = true;
    if (!this.history.has(build.word)) {
      this.history.set(build.word, {
        word: build.word,
        attempts: 0,
        completions: 0,
        bestTime: Infinity,
        firstAttempt: Date.now()
      });
    }
    
    const record = this.history.get(build.word);
    record.attempts += build.attempts;
    record.completions++;
    if (stats.time < record.bestTime) {
      record.bestTime = stats.time;
    }
    
    this.saveToStorage();
    return stats;
  }

  /**
   * Utility: Shuffle array
   */
  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  /**
   * Get recommended words for building
   */
  getRecommendedWords(level = 'easy') {
    const allWords = [];
    const families = Object.values(readingEngine.wordFamilies);
    
    for (const family of families) {
      for (const word of family.words) {
        const difficulty = readingEngine.getWordDifficulty(word);
        if (difficulty === level || level === 'all') {
          allWords.push(word);
        }
      }
    }
    
    return allWords.slice(0, 20);
  }
}

// Singleton instance
const wordBuilderService = new WordBuilderService();
export default wordBuilderService;