import { motion } from 'framer-motion';
import { FaHome, FaExclamationTriangle } from 'react-icons/fa';
import { useVoiceGuide } from '../../context/VoiceGuideContext';

const NotFound = () => {
  const { playError } = useVoiceGuide();

  const goHome = () => {
    playError();
    window.location.assign('/');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-cyan-50 to-teal-100 dark:from-slate-950 dark:via-slate-900 dark:to-teal-950 p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md rounded-3xl glassmorphism p-8 text-center"
      >
        <FaExclamationTriangle className="text-5xl text-amber-500 mx-auto mb-4" aria-hidden="true" />
        <h1 className="font-baloo text-3xl font-bold text-gray-800 dark:text-white mb-3">
          Oops! Page not found
        </h1>
        <p className="text-gray-600 dark:text-gray-300 mb-6">
          The page you are looking for is not here yet. Let&apos;s get you back to learning!
        </p>
        <button
          type="button"
          onClick={goHome}
          className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-primary text-white font-semibold hover:bg-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <FaHome /> Back to Home
        </button>
      </motion.div>
    </div>
  );
};

export default NotFound;
