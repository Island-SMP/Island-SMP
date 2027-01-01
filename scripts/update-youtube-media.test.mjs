import test from 'node:test';
import assert from 'node:assert/strict';
import { channelHandles, fetchYoutubeMedia, videoIds } from './update-youtube-media.mjs';

test('fetches all featured videos and channels and keeps hidden subscriber counts unavailable', async () => {
  const requestedUrls = [];
  const fetchImpl = async (url) => {
    const parsed = new URL(url);
    requestedUrls.push(parsed);
    if (parsed.pathname.endsWith('/videos')) {
      return {
        ok: true,
        json: async () => ({
          items: [
            { id: videoIds[0], snippet: { title: 'Featured video' }, statistics: { viewCount: '1234' } },
            { id: videoIds[1], snippet: { title: 'No views yet' }, statistics: { viewCount: '0' } },
          ],
        }),
      };
    }
    return {
      ok: true,
      json: async () => ({
        items: [{
          snippet: { title: parsed.searchParams.get('forHandle') },
          statistics: parsed.searchParams.get('forHandle') === channelHandles[0]
            ? { subscriberCount: '250' }
            : {},
        }],
      }),
    };
  };

  const data = await fetchYoutubeMedia('test-key', fetchImpl);
  assert.equal(requestedUrls.length, 4);
  assert.equal(data.videos.length, videoIds.length);
  assert.equal(data.videos[0].viewCount, 1234);
  assert.equal(data.videos[1].viewCount, 0);
  assert.equal(data.videos[2].viewCount, null);
  assert.equal(data.channels[0].subscriberCount, 250);
  assert.equal(data.channels[1].subscriberCount, null);
  assert.ok(Number.isFinite(Date.parse(data.fetchedAt)));
});

test('reports YouTube API errors without overwriting existing stats', async () => {
  await assert.rejects(
    fetchYoutubeMedia('test-key', async () => ({
      ok: false,
      status: 403,
      json: async () => ({ error: { message: 'API key is invalid' } }),
    })),
    /API key is invalid/,
  );
});
