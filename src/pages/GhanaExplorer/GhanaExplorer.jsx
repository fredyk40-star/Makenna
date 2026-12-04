import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaBookOpen, FaDownload, FaExternalLinkAlt, FaMapMarkedAlt } from 'react-icons/fa';
import { GHANA_REGIONS_DATA, GHANAIAN_CLOTHS } from '../../data/ghanaData';
import { useChildAccount } from '../../context/useChildAccount';
import VoiceButton from '../../components/audio/VoiceButton';
import { GhanaProgressService } from '../../services/GhanaProgressService';

const GhanaExplorer = () => {
  const { childId } = useChildAccount();
  const [activeRegion, setActiveRegion] = useState(null);
  const [viewedRegions, setViewedRegions] = useState(
    () => GhanaProgressService.getProgress(childId).viewedRegions,
  );

  useEffect(() => {
    setViewedRegions(GhanaProgressService.getProgress(childId).viewedRegions);
  }, [childId]);

  const regions = Object.entries(GHANA_REGIONS_DATA);
  const openRegion = (regionId, region) => {
    setActiveRegion(region);
    const saved = GhanaProgressService.markViewed(childId, regionId);
    if (saved) setViewedRegions(GhanaProgressService.getProgress(childId).viewedRegions);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 pb-20"
    >
      <div className="flex items-center gap-4">
        <Link to="/" className="text-gray-600 dark:text-gray-300 p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
          <FaArrowLeft className="text-xl" />
        </Link>
        <h1 className="font-baloo text-3xl md:text-4xl font-bold text-gray-800 dark:text-white flex items-center gap-3">
          <FaMapMarkedAlt />
          Ghana Explorer
        </h1>
      </div>

      <p className="text-center text-gray-600 dark:text-gray-300">
        Tap a region to hear a fun fact and mark it as explored.
      </p>
      <p className="text-center text-sm font-semibold text-emerald-700 dark:text-emerald-300" role="status">
        {viewedRegions.length} of {regions.length} regions explored
      </p>

      <section
        aria-labelledby="adinkra-guide-title"
        className="rounded-3xl bg-amber-50 dark:bg-gray-800 border border-amber-200 dark:border-gray-700 p-5 md:p-6 space-y-4"
      >
        <div className="flex items-start gap-3">
          <span className="text-3xl" aria-hidden="true">🧵</span>
          <div>
            <h2 id="adinkra-guide-title" className="font-baloo text-2xl font-bold text-gray-800 dark:text-white">
              Discover Adinkra Symbols
            </h2>
            <p className="text-gray-700 dark:text-gray-300 mt-1">
              Adinkra cloth uses symbols to share ideas and wisdom. Explore the guide with a grown-up, then choose a symbol to learn about.
            </p>
          </div>
        </div>

        <ul className="flex flex-wrap gap-2" aria-label="Examples of Adinkra symbols in the guide">
          {GHANAIAN_CLOTHS.adinkra.symbols.map((symbol) => (
            <li
              key={symbol}
              className="rounded-full bg-white dark:bg-gray-700 px-3 py-1 text-sm font-semibold text-amber-900 dark:text-amber-100"
            >
              {symbol}
            </li>
          ))}
        </ul>

        <div className="rounded-2xl bg-white/80 dark:bg-gray-900/50 p-4">
          <h3 className="font-baloo font-bold text-gray-800 dark:text-white">Your symbol detective challenge</h3>
          <ol className="list-decimal list-inside mt-2 space-y-1 text-sm text-gray-700 dark:text-gray-300">
            <li>Pick one symbol from the guide.</li>
            <li>Find out what idea or wisdom it represents.</li>
            <li>Tell someone how you could use that idea in your life.</li>
          </ol>
        </div>

        <details className="group">
          <summary className="cursor-pointer rounded-xl bg-amber-600 px-4 py-3 font-bold text-white hover:bg-amber-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">
            <FaBookOpen className="mr-2 inline" aria-hidden="true" />
            Read the Adinkra symbols guide
          </summary>
          <div className="mt-3 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
            <iframe
              src="/adinkra-symbols-and-meanings.pdf#view=FitH"
              title="Adinkra symbols and meanings guide"
              className="h-[65vh] min-h-96 w-full"
              loading="lazy"
            />
          </div>
        </details>

        <div className="flex flex-wrap gap-3">
          <a
            href="/adinkra-symbols-and-meanings.pdf"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-gray-700 px-4 py-2 font-semibold text-amber-900 dark:text-amber-100 hover:bg-amber-100 dark:hover:bg-gray-600"
          >
            Open full guide <FaExternalLinkAlt aria-hidden="true" />
          </a>
          <a
            href="/adinkra-symbols-and-meanings.pdf"
            download
            className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-gray-700 px-4 py-2 font-semibold text-amber-900 dark:text-amber-100 hover:bg-amber-100 dark:hover:bg-gray-600"
          >
            Download guide <FaDownload aria-hidden="true" />
          </a>
        </div>
        <p className="text-xs text-gray-600 dark:text-gray-400">
          If the preview does not open on your device, use Open full guide or Download guide.
        </p>
      </section>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {regions.map(([key, region], index) => (
          <motion.button
            key={key}
            onClick={() => openRegion(key, region)}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            className="relative p-4 bg-white dark:bg-gray-800 rounded-2xl shadow-soft text-center"
            aria-label={`${region.name}, capital ${region.capital}${viewedRegions.includes(key) ? ', explored' : ''}`}
          >
            {viewedRegions.includes(key) && (
              <span className="absolute right-2 top-2 text-sm" aria-label="Explored">✓</span>
            )}
            <div className="text-4xl mb-2">{region.icon}</div>
            <h3 className="font-baloo text-lg font-bold text-gray-800 dark:text-white">{region.name}</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">{region.capital}</p>
          </motion.button>
        ))}
      </div>
      
      <AnimatePresence>
        {activeRegion && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50"
            onClick={() => setActiveRegion(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl max-w-sm w-full text-center"
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-labelledby="ghana-region-title"
            >
              <div className="text-6xl mx-auto mb-4">{activeRegion.icon}</div>
              <h2 id="ghana-region-title" className="font-baloo text-2xl font-bold text-gray-800 dark:text-white">
                {activeRegion.name}
              </h2>
              <h3 className="font-semibold text-gray-500 dark:text-gray-400 mb-4">
                Capital: {activeRegion.capital}
              </h3>
              <p className="text-gray-600 dark:text-gray-300" id="region-fact">
                {activeRegion.fact}
              </p>
              <VoiceButton
                text={`${activeRegion.name}. Its capital is ${activeRegion.capital}. ${activeRegion.fact}`}
                label={`Listen to the ${activeRegion.name} fact`}
                className="mt-4"
              />
               <button 
                onClick={() => setActiveRegion(null)} 
                className="mt-6 bg-blue-500 text-white px-6 py-2 rounded-full font-bold font-baloo"
                >
                Close
                </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default GhanaExplorer;
