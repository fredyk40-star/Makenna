import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../services/CanvasEngine', () => {
  class MockCanvasEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.strokes = [];
    }

    startDraw = vi.fn();

    draw = vi.fn();

    endDraw = vi.fn();

    clear = vi.fn();

    dispose = vi.fn();
  }

  return { CanvasEngine: MockCanvasEngine };
});

import tracingEngine from '../services/TracingEngine';
import { useTracing } from './useTracing';

describe('useTracing', () => {
  it('keeps separate pointer strokes together when validating a multi-stroke letter', async () => {
    const canvasRef = { current: {} };
    const { result } = renderHook(() => useTracing('A', 'uppercase', canvasRef));
    await waitFor(() => expect(result.current.canvasEngine).not.toBeNull());

    const guideStrokes = tracingEngine.getLetterPath('A').strokes;
    act(() => {
      guideStrokes.forEach((stroke, strokeIndex) => {
        const [start, ...points] = stroke.points;
        result.current.startTrace(start.x, start.y, start.x, start.y, {
          append: strokeIndex > 0,
        });
        points.forEach(point => (
          result.current.continueTrace(point.x, point.y, point.x, point.y)
        ));
        result.current.endTrace();
      });
    });

    expect(result.current.traceResult.valid).toBe(true);
    expect(result.current.traceResult.directionCorrect).toBe(true);
    expect(result.current.traceResult.orderCorrect).toBe(true);
  });
});
