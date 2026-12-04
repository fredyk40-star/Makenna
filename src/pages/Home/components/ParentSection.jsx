import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaLock, FaTimes, FaExclamationTriangle } from 'react-icons/fa';
import { Link } from 'react-router-dom';

import ParentZonePage from '../../../pages/ParentZone/ParentZone';
import ParentGateService from '../../../services/ParentGateService';
import { useChildAccount } from '../../../context/useChildAccount';

const ParentSection = () => {
  const { activeChild } = useChildAccount();
  const [isUnlocked, setIsUnlocked] = useState(() => ParentGateService.isUnlocked());
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [showPinInput, setShowPinInput] = useState(false);
  const pinInputRef = useRef(null);

  useEffect(() => ParentGateService.subscribe(() => {
    setIsUnlocked(ParentGateService.isUnlocked());
  }), []);

  useEffect(() => {
    if (showPinInput && pinInputRef.current) {
      pinInputRef.current.focus();
    }
  }, [showPinInput]);

  const handleUnlock = async () => {
    setError('');
    try {
      const valid = await ParentGateService.verifyChildCredential(
        activeChild?.childId || '',
        pin,
      );
      if (!valid) {
        setError(ParentGateService.getLockoutRemaining() > 0
          ? 'Too many attempts. Please wait five minutes.'
          : 'Incorrect PIN or password. Please try again.');
        setPin('');
        return;
      }
      setShowPinInput(false);
      setPin('');
    } catch (err) {
      setError(err?.message || 'Parent verification failed. Please try again.');
    }
  };

  const handleLock = () => {
    ParentGateService.lock();
    setIsUnlocked(false);
    setShowPinInput(false);
    setPin('');
    setError('');
  };

  if (!isUnlocked) {
    return (
      <section className="mt-4">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glassmorphism rounded-2xl p-4 md:p-6"
        >
          {!showPinInput ? (
            <div>
              <button
                onClick={() => setShowPinInput(true)}
                className="flex w-full min-w-0 items-center justify-center gap-2 rounded-xl p-3 text-center text-gray-600 transition-colors hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 dark:text-gray-300 dark:hover:text-blue-400"
                aria-label="Open Parent Zone"
              >
                <FaLock className="shrink-0 text-xl" aria-hidden="true" />
                <span className="min-w-0 break-words text-base font-semibold leading-tight sm:text-lg">
                  Parent Zone — grown-ups
                </span>
              </button>
              <p className="mt-1 text-center text-sm text-gray-500 dark:text-gray-400">
                Progress reports, time limits, and safety settings are protected with the learner account's PIN or password.
              </p>
            </div>
          ) : (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-4"
              role="dialog"
              aria-label="Parent zone PIN entry"
            >
              <div className="flex min-w-0 items-start gap-2">
                <h3 className="min-w-0 flex-1 break-words pt-1 text-base font-bold leading-snug text-gray-800 dark:text-white sm:text-lg">
                  Unlock grown-up settings
                </h3>
                <button
                  onClick={() => {
                    setShowPinInput(false);
                    setPin('');
                    setError('');
                  }}
                  className="shrink-0 rounded-full p-1 text-gray-400 transition-colors hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary dark:hover:text-gray-200"
                  aria-label="Close PIN entry"
                >
                  <FaTimes className="text-xl" aria-hidden="true" />
                </button>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                Use the PIN or password chosen for the learner account. This protects progress reports and adult settings; there is no separate parent PIN.
              </p>

              {error && (
                <p className="text-red-500 text-sm text-center font-medium flex items-center justify-center gap-2" role="alert">
                  <FaExclamationTriangle /> {error}
                </p>
              )}

              <input
                ref={pinInputRef}
                type="password"
                autoComplete="current-password"
                maxLength={128}
                value={pin}
                onChange={(event) => {
                  setPin(event.target.value.slice(0, 128));
                  setError('');
                }}
                placeholder="PIN or password"
                aria-label="Child PIN or password"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-center text-xl tracking-widest focus:border-primary focus:outline-none"
              />

              <button
                type="button"
                onClick={handleUnlock}
                disabled={pin.trim().length < 4}
                className="w-full py-3 rounded-xl btn-primary font-semibold disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                Unlock Parent Zone
              </button>
              <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                Forgot it? <Link to="/support" className="text-primary dark:text-blue-400 underline">Get account help</Link>.
              </p>
            </motion.div>
          )}
        </motion.div>
      </section>
    );
  }

  return (
    <section className="mt-4">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-800 rounded-2xl p-4 md:p-6"
      >
        <div className="flex items-start justify-between">
          <div className="w-full">
            <ParentZonePage />
            <button
              onClick={handleLock}
              className="mt-3 text-sm text-primary dark:text-blue-400 font-semibold hover:underline focus:outline-none focus:ring-2 focus:ring-primary rounded-lg px-2 py-1"
              aria-label="Lock Parent Zone"
            >
              Lock Parent Zone
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
};

export default ParentSection;
