import { appendFile, readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

export const videoIds = [
  'sockUWocWgg',
  'EZkIn8p4dfw',
  '4ZUzLFe8w4o',
  'Iw9TmVkCTwo',
  'Hew2_rU1Ecg',
  '6_DXC8wth5Q',
  'uPfzhgsQxYo',
  '-10Jbr0btYo',
];

export const channelHandles = ['@TheWardenEd', '@LogozRockz', '@IslandSMPMC'];
const outputPath = new URL('../data/youtube-media.json', import.meta.url);

function parseCount(value) {
  if (typeof value !== 'string' || !/^\d+$/.test(value)) return null;
  const count = Number(value);
  return Number.isSafeInteger(count) ? count : null;
}

async function fetchResource(fetchImpl, resource, parameters, apiKey) {
  const query = new URLSearchParams({ ...parameters, key: apiKey });
  const response = await fetchImpl(`https://www.googleapis.com/youtube/v3/${resource}?${query}`);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error?.message || `YouTube API returned ${response.status}`);
  }
  return result;
}

export async function fetchYoutubeMedia(apiKey, fetchImpl = fetch) {
  if (!apiKey) throw new Error('YOUTUBE_API_KEY is required to fetch YouTube statistics.');

  const [videoResult, ...channelResults] = await Promise.all([
    fetchResource(fetchImpl, 'videos', {
      part: 'snippet,statistics',
      id: videoIds.join(','),
    }, apiKey),
    ...channelHandles.map((forHandle) => fetchResource(fetchImpl, 'channels', {
      part: 'snippet,statistics',
      forHandle,
    }, apiKey)),
  ]);
  const videoById = new Map((videoResult.items ?? []).map((video) => [video.id, video]));
  const videos = videoIds.map((id) => {
    const video = videoById.get(id);
    return {
      id,
      title: video?.snippet?.title ?? null,
      viewCount: parseCount(video?.statistics?.viewCount),
    };
  });
  const channels = channelHandles.map((handle, index) => {
    const channel = channelResults[index]?.items?.[0];
    return {
      handle,
      title: channel?.snippet?.title ?? null,
      subscriberCount: parseCount(channel?.statistics?.subscriberCount),
    };
  });
  return { fetchedAt: new Date().toISOString(), videos, channels };
}

async function updateYoutubeMedia() {
  const data = await fetchYoutubeMedia(process.env.YOUTUBE_API_KEY);
  let previous;
  try {
    previous = await readFile(outputPath, 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  if (previous) {
    const previousData = JSON.parse(previous);
    if (JSON.stringify({ ...previousData, fetchedAt: null }) === JSON.stringify({ ...data, fetchedAt: null })) {
      await appendFile(process.env.GITHUB_OUTPUT, 'changed=false\n');
      return;
    }
  }
  const current = `${JSON.stringify(data, null, 2)}\n`;
  await writeFile(outputPath, current);
  await appendFile(process.env.GITHUB_OUTPUT, 'changed=true\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  updateYoutubeMedia().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
