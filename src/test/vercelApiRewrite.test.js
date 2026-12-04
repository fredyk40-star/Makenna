import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const vercelConfig = JSON.parse(readFileSync('vercel.json', 'utf8'));

describe('Vercel API function routing', () => {
  it('keeps API function count within the Hobby plan limit', () => {
    const topLevelFunctions = readdirSync('api', { withFileTypes: true })
      .filter(entry => entry.isFile() && /\.(?:js|ts)$/.test(entry.name));

    expect(topLevelFunctions).toHaveLength(12);
  });

  it('routes legacy video asset URLs to the shared handler before the SPA rewrite', () => {
    const thumbnailRewrites = vercelConfig.rewrites.filter(
      rewrite => rewrite.source === '/api/learning-video-thumbnail',
    );
    const mediaRewrites = vercelConfig.rewrites.filter(
      rewrite => rewrite.source === '/api/learning-video-media',
    );
    const spaRewriteIndex = vercelConfig.rewrites.findIndex(rewrite => rewrite.source.startsWith('/((?!api/'));

    expect(thumbnailRewrites).toHaveLength(2);
    expect(thumbnailRewrites[0]).toMatchObject({
      has: [{ type: 'query', key: 'id', value: '(?<id>.*)' }],
      destination: '/api/learning-videos?asset=thumbnail&id=:id',
    });
    expect(thumbnailRewrites[1].destination).toBe('/api/learning-videos?asset=thumbnail');
    expect(mediaRewrites).toHaveLength(2);
    expect(mediaRewrites[0]).toMatchObject({
      has: [{ type: 'query', key: 'id', value: '(?<id>.*)' }],
      destination: '/api/learning-videos?asset=media&id=:id',
    });
    expect(mediaRewrites[1].destination).toBe('/api/learning-videos?asset=media');
    expect(Math.max(
      ...[...thumbnailRewrites, ...mediaRewrites].map(rewrite => vercelConfig.rewrites.indexOf(rewrite)),
    )).toBeLessThan(spaRewriteIndex);
  });
});
