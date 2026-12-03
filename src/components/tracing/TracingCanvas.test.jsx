import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

const mocks = vi.hoisted(() => ({
  clearTrace: vi.fn(),
  clearCanvas: vi.fn(),
  startTrace: vi.fn(),
  continueTrace: vi.fn(),
  endTrace: vi.fn(),
  undoLast: vi.fn(),
  redoLast: vi.fn(),
  getEncouragementMessage: vi.fn(() => ''),
  changeDifficulty: vi.fn(),
  startDrawing: vi.fn(),
  continueDrawing: vi.fn(),
  endDrawing: vi.fn(),
  changeColor: vi.fn(),
  toggleEraser: vi.fn(),
  undo: vi.fn(),
  redo: vi.fn(),
}));

vi.mock('../../hooks/useTracing', () => ({
  useTracing: () => ({
    startTrace: mocks.startTrace,
    continueTrace: mocks.continueTrace,
    endTrace: mocks.endTrace,
    canvasEngine: { strokes: [] },
    traceResult: null,
    clearTrace: mocks.clearTrace,
    undoLast: mocks.undoLast,
    redoLast: mocks.redoLast,
    getEncouragementMessage: mocks.getEncouragementMessage,
    changeDifficulty: mocks.changeDifficulty,
    difficulty: 'medium',
    animationData: null,
    guideData: [{ start: { x: 50, y: 10 }, direction: 'down', order: 0 }],
    liveProgress: 0,
  }),
}));

vi.mock('../../hooks/useDrawing', () => ({
  useDrawing: () => ({
    isEraser: false,
    color: '#2563EB',
    colors: ['#2563EB'],
    hasDrawing: false,
    startDrawing: mocks.startDrawing,
    continueDrawing: mocks.continueDrawing,
    endDrawing: mocks.endDrawing,
    changeColor: mocks.changeColor,
    toggleEraser: mocks.toggleEraser,
    clearCanvas: mocks.clearCanvas,
    undo: mocks.undo,
    redo: mocks.redo,
  }),
}));

vi.mock('../../context/AccessibilityContext', () => ({
  useAccessibility: () => ({ settings: { switchControl: false } }),
}));

import TracingCanvas from './TracingCanvas';

describe('TracingCanvas', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('positions the guide overlay in the same padded drawing area as the canvas', () => {
    render(<TracingCanvas letter="A" />);

    const canvas = screen.getByRole('button', { name: /Trace A/ });
    const drawingArea = canvas.parentElement;

    expect(drawingArea).toHaveClass('relative', 'h-full', 'w-full');
    expect(drawingArea).not.toHaveClass('p-4', 'sm:p-6');
    expect(drawingArea.querySelector('.absolute.inset-0')).not.toBeNull();
  });

  it('clears trace and freehand strokes when the letter, case, or mode changes', () => {
    const { rerender } = render(<TracingCanvas letter="A" />);

    rerender(<TracingCanvas letter="A" mode="practice" />);
    expect(mocks.clearTrace).toHaveBeenCalledTimes(1);
    expect(mocks.clearCanvas).toHaveBeenCalledTimes(1);

    rerender(<TracingCanvas letter="a" caseType="lowercase" mode="practice" />);
    expect(mocks.clearTrace).toHaveBeenCalledTimes(2);
    expect(mocks.clearCanvas).toHaveBeenCalledTimes(2);
  });
});
