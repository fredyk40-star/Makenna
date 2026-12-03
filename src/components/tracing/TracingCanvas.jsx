import { useState, useRef, useCallback, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useTracing } from '../../hooks/useTracing';
import { useDrawing } from '../../hooks/useDrawing';
import { useAccessibility } from '../../context/AccessibilityContext';
import { announceToScreenReader } from '../../utils/accessibility';
import StrokeGuide from './StrokeGuide';
import StrokeAnimator from './StrokeAnimator';
import TraceValidator from './TraceValidator';
import CelebrationOverlay from './CelebrationOverlay';
import { FaUndo, FaRedo, FaEraser, FaPencilAlt, FaSave } from 'react-icons/fa';

const TracingCanvas = ({
  letter,
  caseType = 'uppercase',
  mode = 'trace', // 'trace' or 'practice'
  onComplete = null,
  onProgress = null,
  onSave = null,
  className = ''
}) => {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const completedRef = useRef(false);
  const keyboardStrokeRef = useRef(0);
  const keyboardTimersRef = useRef([]);
  const canvasConfigRef = useRef({ letter, caseType, mode });
  const { settings: accessibilitySettings } = useAccessibility();


  const {
    startTrace,
    continueTrace,
    endTrace,
    canvasEngine,
    traceResult,
    clearTrace,
    undoLast,
    redoLast,
    getEncouragementMessage,
    changeDifficulty,
    difficulty,
    animationData,
    guideData,
    liveProgress
  } = useTracing(letter, caseType, canvasRef);

  const {
    isEraser,
    color,
    colors,
    hasDrawing,
    startDrawing,
    continueDrawing,
    endDrawing,
    changeColor,
    toggleEraser,
    clearCanvas,
    undo,
    redo
  } = useDrawing(canvasRef);

  // Handle mouse/touch events
  const getCoordinates = useCallback((e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };

    const clientX = e.clientX || e.touches?.[0]?.clientX || e.changedTouches?.[0]?.clientX || 0;
    const clientY = e.clientY || e.touches?.[0]?.clientY || e.changedTouches?.[0]?.clientY || 0;

    // CanvasEngine scales its context by devicePixelRatio, so it expects CSS pixels.
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    return {
      x,
      y,
      nx: (x / rect.width) * 100,
      ny: (y / rect.height) * 100,
    };
  }, []);

  const handlePointerDown = useCallback((e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    const coords = getCoordinates(e);

    completedRef.current = false;
    setShowCelebration(false);

    if (mode === 'trace') {
      startTrace(coords.x, coords.y, coords.nx, coords.ny, {
        append: canvasEngine?.strokes?.length > 0,
      });
    } else {
      startDrawing(coords.x, coords.y);
    }
  }, [mode, startTrace, startDrawing, getCoordinates, canvasEngine]);

  const handlePointerMove = useCallback((e) => {
    e.preventDefault();
    const coords = getCoordinates(e);

    if (mode === 'trace') {
      continueTrace(coords.x, coords.y, coords.nx, coords.ny);
    } else {
      continueDrawing(coords.x, coords.y);
    }
  }, [mode, continueTrace, continueDrawing, getCoordinates]);

  useEffect(() => {
    if (mode === 'trace' && onProgress) onProgress(liveProgress);
  }, [liveProgress, mode, onProgress]);

  const captureAndSave = useCallback((extra = {}) => {
    if (!onSave || !canvasRef.current?.toDataURL) return;
    const image = canvasRef.current.toDataURL('image/png');
    if (!image) return;

    onSave({
      image,
      guide: mode === 'trace' && guideData ? guideData : [],
      letter,
      caseType,
      accuracy: traceResult?.accuracy || 0,
      ...extra,
    });
  }, [onSave, mode, guideData, letter, caseType, traceResult]);

  useEffect(() => {
    if (traceResult?.valid && !completedRef.current) {
      completedRef.current = true;
      setShowCelebration(true);
      if (onComplete) onComplete(traceResult);
      if (onSave) captureAndSave({ accuracy: traceResult.accuracy });
    }
  }, [traceResult, onComplete, onSave, captureAndSave]);

  const handlePointerUp = useCallback((e) => {
    e.preventDefault();
    if (e.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (mode === 'trace') {
      endTrace();
    } else {
      endDrawing();
    }
  }, [mode, endTrace, endDrawing]);

  const handleClear = useCallback(() => {
    if (mode === 'trace') {
      clearTrace();
    } else {
      clearCanvas();
    }
  }, [mode, clearTrace, clearCanvas]);

  const handleUndo = useCallback(() => {
    if (mode === 'trace') {
      undoLast();
    } else {
      undo();
    }
  }, [mode, undoLast, undo]);

  const handleRedo = useCallback(() => {
    if (mode === 'trace') {
      redoLast();
    } else {
      redo();
    }
  }, [mode, redoLast, redo]);

  const clearKeyboardTimers = useCallback(() => {
    keyboardTimersRef.current.forEach(timer => window.clearTimeout(timer));
    keyboardTimersRef.current = [];
  }, []);

  useEffect(() => {
    clearKeyboardTimers();
    keyboardStrokeRef.current = 0;
  }, [letter, caseType, clearKeyboardTimers]);

  useEffect(() => clearKeyboardTimers, [clearKeyboardTimers]);

  useEffect(() => {
    const previous = canvasConfigRef.current;
    if (previous.letter === letter && previous.caseType === caseType && previous.mode === mode) return;

    canvasConfigRef.current = { letter, caseType, mode };
    clearKeyboardTimers();
    keyboardStrokeRef.current = 0;
    completedRef.current = false;
    setShowCelebration(false);
    clearTrace();
    clearCanvas();
  }, [letter, caseType, mode, clearKeyboardTimers, clearTrace, clearCanvas]);

  /**
   * Keyboard/switch tracing: Enter or Space walks one guide stroke at a time.
   * Strokes are appended so the final validation sees the whole letter.
   */
  const traceNextStroke = useCallback(() => {
    if (mode !== 'trace' || !guideData?.length || !canvasRef.current) return;

    clearKeyboardTimers();
    const strokeIndex = keyboardStrokeRef.current % guideData.length;
    const stroke = guideData[strokeIndex];
    const points = stroke.points?.length
      ? stroke.points
      : [stroke.start, stroke.end].filter(Boolean);
    if (points.length < 2) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const toPosition = point => ({
      x: (point.x / 100) * rect.width,
      y: (point.y / 100) * rect.height,
      nx: point.x,
      ny: point.y,
    });

    const first = toPosition(points[0]);
    completedRef.current = false;
    setShowCelebration(false);
    startTrace(first.x, first.y, first.nx, first.ny, { append: strokeIndex > 0 });

    points.slice(1).forEach((point, index) => {
      const timer = window.setTimeout(() => {
        const next = toPosition(point);
        continueTrace(next.x, next.y, next.nx, next.ny);
      }, 45 * (index + 1));
      keyboardTimersRef.current.push(timer);
    });

    const finishTimer = window.setTimeout(() => {
      endTrace();
      keyboardStrokeRef.current += 1;
      const total = guideData.length;
      announceToScreenReader(keyboardStrokeRef.current >= total
        ? `${letter} traced. Check your result.`
        : `Stroke ${keyboardStrokeRef.current} of ${total} complete. Press Enter for the next stroke.`);
    }, 45 * points.length + 90);
    keyboardTimersRef.current.push(finishTimer);
  }, [clearKeyboardTimers, continueTrace, endTrace, guideData, letter, mode, startTrace]);

  const handleCanvasKeyDown = useCallback((event) => {
    if (['Enter', ' '].includes(event.key)) {
      event.preventDefault();
      traceNextStroke();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      clearKeyboardTimers();
      handleUndo();
    } else if (event.key === 'Escape') {
      clearKeyboardTimers();
      endTrace();
    }
  }, [clearKeyboardTimers, endTrace, handleUndo, traceNextStroke]);

  const handleCelebrationComplete = useCallback(() => {
    setShowCelebration(false);
  }, []);

  return (
    <div ref={containerRef} className={`relative flex h-full flex-col ${className}`}>
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 px-3 py-2 dark:border-gray-700">
        <div className="flex items-center gap-2">
          {/* Difficulty Selector */}
          <select
            value={difficulty}
            onChange={(e) => changeDifficulty(e.target.value)}
            className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl px-3 py-1.5 text-sm font-medium border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label="Tracing difficulty"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>

          {/* Show Guide Toggle */}
          <button
            onClick={() => setShowGuide(!showGuide)}
            className={`p-2 rounded-xl transition-colors bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 ${
              showGuide ? 'text-primary' : 'text-gray-400'
            }`}
            aria-label={showGuide ? 'Hide guide' : 'Show guide'}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.5 13.5l-4-4 4-4 4 4-4 4z" />
            </svg>
          </button>
        </div>

        <div className="flex max-w-full flex-wrap items-center justify-end gap-2 pointer-events-auto">
          {/* Color picker (practice mode only) */}
          {mode === 'practice' && (
            <div className="flex flex-wrap items-center gap-1 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-xl p-1 border border-gray-200 dark:border-gray-700 max-w-[180px] sm:max-w-none">
              {colors.slice(0, 6).map((c) => (
                <button
                  key={c}
                  onClick={() => changeColor(c)}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-full transition-transform hover:scale-110 ${
                    color === c ? 'ring-2 ring-primary ring-offset-2' : ''
                  }`}
                  style={{ backgroundColor: c }}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
          )}

          {/* Eraser Toggle */}
          {mode === 'practice' && (
            <button
              onClick={toggleEraser}
              className={`p-2 rounded-xl transition-colors bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 ${
                isEraser ? 'text-primary bg-blue-50 dark:bg-blue-900/30' : 'text-gray-600 dark:text-gray-300'
              }`}
              aria-label={isEraser ? 'Switch to pen' : 'Switch to eraser'}
            >
              {isEraser ? <FaPencilAlt className="w-4 h-4" /> : <FaEraser className="w-4 h-4" />}
            </button>
          )}

          {/* Undo/Redo */}
          <button
            onClick={handleUndo}
            className="p-2 rounded-xl transition-colors bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Undo"
          >
            <FaUndo className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            className="p-2 rounded-xl transition-colors bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
            aria-label="Redo"
          >
            <FaRedo className="w-4 h-4" />
          </button>

          {/* Clear */}
          <button
            onClick={handleClear}
            className="p-2 rounded-xl transition-colors bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30"
            aria-label="Clear canvas"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
          {onSave && ((mode === 'practice' && hasDrawing) || (mode === 'trace' && traceResult)) && (
            <button
              type="button"
              onClick={() => captureAndSave({ manual: true })}
              className="p-2 rounded-xl transition-colors bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border border-gray-200 dark:border-gray-700 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/30"
              aria-label="Save to portfolio"
            >
              <FaSave className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Canvas */}
      <div className="relative flex-1 min-h-0 p-4 sm:p-6">
        <div className="relative h-full w-full">
          <canvas
            ref={canvasRef}
            tabIndex={0}
            role="button"
            aria-roledescription="Tracing canvas"
            aria-label={`Trace ${letter}. Press Enter or Space to draw the next stroke, Backspace to undo, Escape to stop.`}
            className={`w-full h-full rounded-2xl bg-white dark:bg-gray-900 touch-none cursor-crosshair focus:outline-none focus:ring-4 focus:ring-blue-400 ${
              accessibilitySettings.switchControl ? 'adaptive-focus' : ''
            }`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onKeyDown={handleCanvasKeyDown}
            style={{ touchAction: 'none' }}
          />

          {mode === 'trace' && (
            <p className="hidden md:block absolute top-20 left-4 right-4 text-center text-xs text-gray-600 dark:text-gray-300 pointer-events-none">
              Keyboard: focus the canvas, then press Enter/Space for each stroke.
            </p>
          )}

          {showGuide && guideData && mode === 'trace' && (
            <StrokeGuide
              guideData={guideData}
              letter={letter}
              caseType={caseType}
              visible={showGuide}
              className="absolute inset-0 pointer-events-none"
            />
          )}

          {animationData && mode === 'trace' && (
            <StrokeAnimator
              animationData={animationData}
              letter={letter}
              caseType={caseType}
              className="absolute inset-0 pointer-events-none"
            />
          )}
        </div>
      </div>

      {/* Trace Validator */}
      {traceResult && mode === 'trace' && (
        <div className="px-4 pb-4">
          <TraceValidator
            result={traceResult}
            message={getEncouragementMessage()}
            className=""
          />
        </div>
      )}

      {/* Celebration Overlay */}
      <AnimatePresence>
        {showCelebration && (
          <CelebrationOverlay
            letter={letter}
            onComplete={handleCelebrationComplete}
          />
        )}
      </AnimatePresence>

    </div>
  );
};

export default TracingCanvas;