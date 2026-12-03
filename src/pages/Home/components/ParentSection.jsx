import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaLock, FaTimes, FaExclamationTriangle } from 'react-icons/fa';

import ParentZonePage from '../../../pages/ParentZone/ParentZone';
import ParentGateService from '../../../services/ParentGateService';
import { useChildAccount } from '../../../context/ChildAccountContext';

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
            <button
              onClick={() => setShowPinInput(true)}
              className="w-full flex items-center justify-center gap-3 text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-blue-400 transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-xl p-3"
              aria-label="Open Parent Zone with PIN"
            >
              <FaLock className="text-xl" aria-hidden="true" />
              <span className="font-semibold text-lg">Parent Zone (PIN required)</span>
              <span className="hidden md:inline text-sm text-gray-500 dark:text-gray-400">
                Progress, settings and recovery
              </span>
            </button>
          ) : (
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="space-y-4"
              role="dialog"
              aria-label="Parent zone PIN entry"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-gray-800 dark:text-white">Enter PIN</h3>
                <button
                  onClick={() => {
                    setShowPinInput(false);
                    setPin('');
                    setError('');
                  }}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-primary rounded-full p-1"
                  aria-label="Close PIN entry"
                >
                  <FaTimes className="text-xl" aria-hidden="true" />
                </button>
              </div>

              <div className="flex justify-center gap-3">
                {[0, 1, 2, 3].map((index) => (
                  <div
                    key={index}
                    className={`w-12 h-14 rounded-xl border-2 flex items-center justify-center text-2xl font-bold transition-colors ${
                      pin.length > index
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-gray-300 dark:border-gray-600 text-gray-400'
                    }`}
                    aria-hidden="true"
                  >
                    {pin.length > index ? '●' : ''}
                  </div>
                ))}
              </div>

              {error && (
                <p className="text-red-500 text-sm text-center font-medium flex items-center justify-center gap-2" role="alert">
                  <FaExclamationTriangle /> {error}
                </p>
              )}

              <input
                ref={pinInputRef}
                type="password"
                inputMode="numeric"
                autoComplete="off"
                maxLength={8}
                value={pin}
                onChange={(event) => {
                  const digits = event.target.value.replace(/\D/g, '');
                  setPin(digits.slice(0, 8));
                  setError('');
                }}
                placeholder="PIN or password"
                aria-label="Child PIN or password"
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-white text-center text-xl tracking-widest focus:border-primary focus:outline-none"
              />

              <button
                type="button"
                onClick={handleUnlock}
                disabled={pin.length < 4}
                className="w-full py-3 rounded-xl btn-primary font-semibold disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
              >
                Unlock Parent Zone
              </button>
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
