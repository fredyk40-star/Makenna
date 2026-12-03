import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaGlobeEurope } from 'react-icons/fa';
import { useChildAccount } from '../../context/useChildAccount';
import VoiceButton from '../../components/audio/VoiceButton';
import { ScienceProgressService } from '../../services/ScienceProgressService';

const SolarSystem = () => {
  const { childId } = useChildAccount();
  const [selectedPlanet, setSelectedPlanet] = useState(null);
  const [visitedPlanets, setVisitedPlanets] = useState(() => new Set());
  const [completionMessage, setCompletionMessage] = useState('');
  const [quizPassed, setQuizPassed] = useState(false);
  const [quizMessage, setQuizMessage] = useState('');
  const completed = ScienceProgressService.getProgress(childId).completedActivities.includes('solar-system');
  const planets = [
    { name: 'Mercury', color: 'bg-gray-400', fact: 'Mercury is the closest planet to the Sun.' },
    { name: 'Venus', color: 'bg-yellow-200', fact: 'Venus is the hottest planet in our solar system.' },
    { name: 'Earth', color: 'bg-blue-500', fact: 'Earth is our home and has liquid water on its surface.' },
    { name: 'Mars', color: 'bg-red-500', fact: 'Mars is called the Red Planet.' },
    { name: 'Jupiter', color: 'bg-yellow-600', fact: 'Jupiter is the largest planet in our solar system.' },
    { name: 'Saturn', color: 'bg-yellow-400', fact: 'Saturn is famous for its bright rings.' },
    { name: 'Uranus', color: 'bg-blue-200', fact: 'Uranus spins tilted on its side.' },
    { name: 'Neptune', color: 'bg-blue-800', fact: 'Neptune is far away from the Sun and looks blue.' },
  ];

  const selectPlanet = (planet) => {
    setSelectedPlanet(planet);
    setVisitedPlanets((current) => new Set([...current, planet.name]));
  };
  const completeActivity = () => {
    const saved = ScienceProgressService.completeActivity(childId, 'solar-system', {
      id: 'solar-system-planets',
      text: 'Our solar system has eight planets that orbit the Sun.',
    });
    setCompletionMessage(saved
      ? 'Amazing exploring! You visited all eight planets.'
      : 'Your progress could not be saved. Please try again.');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="space-y-8 pb-20"
    >
      <div className="flex items-center gap-4">
        <Link to="/science-lab" className="text-gray-600 dark:text-gray-300 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          <FaArrowLeft className="text-xl" />
        </Link>
        <h1 className="font-baloo text-3xl md:text-4xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
          <FaGlobeEurope />
          Our Solar System
        </h1>
      </div>

      <div className="relative h-[19rem] overflow-hidden sm:h-[27rem] lg:h-[37.5rem]">
        <div className="absolute left-1/2 top-1/2 h-[800px] w-[800px] origin-center -translate-x-1/2 -translate-y-1/2 scale-[0.34] sm:scale-[0.51] lg:scale-[0.72]">
          <div className="absolute left-1/2 top-1/2 flex h-48 w-48 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-yellow-400 shadow-sun">
            <span className="font-bold text-white text-2xl">Sun</span>
          </div>
          {planets.map((planet, index) => (
            <motion.div
              key={planet.name}
              className="absolute inset-0"
              animate={{
                rotate: 360,
              }}
              transition={{
                repeat: Infinity,
                duration: 20 + index * 10,
                ease: "linear",
              }}
              style={{
                transformOrigin: 'center center',
              }}
            >
              <div
                className="absolute left-1/2 top-1/2 h-8 w-8 rounded-full"
                style={{
                  transform: `translate(-50%, -50%) translate(${120 + index * 40}px) rotate(${index * 45}deg)`,
                }}
              >
                <div
                  className={`w-full h-full rounded-full ${planet.color} shadow-planet`}
                  title={planet.name}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
       <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-10">
        {planets.map((planet) => (
        <button
          key={planet.name}
          type="button"
          onClick={() => selectPlanet(planet)}
          aria-pressed={selectedPlanet?.name === planet.name}
          className={`flex items-center gap-3 rounded-lg p-3 text-left shadow-soft ${
            selectedPlanet?.name === planet.name
              ? 'bg-indigo-100 dark:bg-indigo-900/50'
              : 'bg-white dark:bg-gray-800'
          }`}
        >
          <div className={`h-6 w-6 rounded-full ${planet.color}`} aria-hidden="true" />
          <span className="font-semibold text-gray-700 dark:text-gray-200">{planet.name}</span>
          {visitedPlanets.has(planet.name) && <span className="ml-auto text-green-600" aria-label="Explored">✓</span>}
        </button>
        ))}
      </div>
      <p className="text-center text-sm font-semibold text-indigo-700 dark:text-indigo-300" role="status">
        {visitedPlanets.size} of {planets.length} planets explored
      </p>
      {selectedPlanet && (
        <section className="flex flex-col items-center gap-3 rounded-2xl bg-white p-5 text-center shadow-soft dark:bg-gray-800">
        <h2 className="font-baloo text-2xl font-bold text-gray-800 dark:text-white">{selectedPlanet.name}</h2>
        <p className="text-gray-600 dark:text-gray-300">{selectedPlanet.fact}</p>
        <VoiceButton
          text={`${selectedPlanet.name}. ${selectedPlanet.fact}`}
          label={`Listen to the ${selectedPlanet.name} fact`}
        />
        </section>
      )}
      <section className="rounded-2xl bg-white dark:bg-gray-800 p-5 shadow-soft">
        <h2 className="font-baloo text-xl font-bold text-gray-800 dark:text-white">
          Quick check: Which planet is our home?
        </h2>
        <VoiceButton
          text="Quick check. Which planet is our home?"
          label="Listen to the planet question"
          size="small"
          className="mt-3"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {['Earth', 'Mars', 'Saturn'].map((answer) => (
            <button
              key={answer}
              type="button"
              onClick={() => {
                if (answer !== 'Earth') {
                  setQuizMessage('Not quite. Explore the planet facts and try again.');
                  return;
                }
                setQuizPassed(true);
                setQuizMessage('Correct! Earth is our home.');
              }}
              className="rounded-xl bg-indigo-100 px-4 py-2 font-semibold text-indigo-800 hover:bg-indigo-200 dark:bg-indigo-900/40 dark:text-indigo-200"
            >
              {answer}
            </button>
          ))}
        </div>
        {quizMessage && <p className="mt-3 text-sm text-gray-600 dark:text-gray-300" role="status">{quizMessage}</p>}
      </section>
      <section className="rounded-2xl bg-white dark:bg-gray-800 p-5 text-center shadow-soft">
        {completed ? (
        <p className="font-semibold text-green-700 dark:text-green-300">You have completed this activity!</p>
        ) : (
        <button
          type="button"
          onClick={completeActivity}
          disabled={visitedPlanets.size < planets.length || !quizPassed}
          className="rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          I explored all eight planets and answered the question
        </button>
        )}
        {completionMessage && <p className="mt-3 text-sm text-gray-600 dark:text-gray-300" role="status">{completionMessage}</p>}
      </section>
    </motion.div>
  );
};

export default SolarSystem;
