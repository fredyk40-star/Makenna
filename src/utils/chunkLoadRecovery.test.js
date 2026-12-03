import { describe, expect, it } from 'vitest';
import { isChunkLoadError } from './chunkLoadRecovery';

describe('isChunkLoadError', () => {
  it('recognizes browser errors for stale lazy-loaded modules', () => {
    expect(isChunkLoadError(new Error('Failed to fetch dynamically imported module'))).toBe(true);
    expect(isChunkLoadError(new Error('Loading chunk 42 failed'))).toBe(true);
  });

  it('does not classify ordinary component errors as chunk failures', () => {
    expect(isChunkLoadError(new Error('Cannot read properties of undefined'))).toBe(false);
  });
});
