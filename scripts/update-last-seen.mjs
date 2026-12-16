import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPOSITORY_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_FILE = resolve(REPOSITORY_ROOT, 'data/last-seen.json');
const SERVERS = [
  { key: 'islandSMP', host: 'playislandsmp.net' },
  { key: 'pvpIsland', host: 'pvpisland.apexmc.co' },
];
const STATUS_API = 'https://api.mcstatus.io/v2/status/java';

function playerName(player) {
  if (typeof player === 'string') return player.trim();
  const name = player?.name_clean ?? player?.name_raw ?? player?.name ?? player?.username;
  return typeof name === 'string' ? name.trim() : '';
}

function playerIdentity(player, name) {
  const uuidCandidate = typeof player?.uuid === 'string'
    ? player.uuid
    : typeof player?.uuid?.id === 'string'
      ? player.uuid.id
      : typeof player?.uuid?.raw === 'string'
        ? player.uuid.raw
        : typeof player?.id === 'string'
          ? player.id
          : '';
  const uuid = uuidCandidate.trim();
  return uuid ? `uuid:${uuid.toLowerCase()}` : `name:${name.toLowerCase()}`;
}

async function fetchServerPlayers({ key, host }, fetchImpl = fetch) {
  const response = await fetchImpl(`${STATUS_API}/${host}`, {
    headers: { Accept: 'application/json' },
  });
  if (!response.ok) {
    throw new Error(`Status API returned ${response.status} for ${host}`);
  }

  const status = await response.json();
  if (typeof status?.online !== 'boolean' || !status.players || typeof status.players !== 'object') {
    throw new Error(`Status API returned an invalid response for ${host}`);
  }

  const hasPlayerList = Array.isArray(status.players.list);
  const players = hasPlayerList && status.online
    ? status.players.list
      .map((player) => ({ player, name: playerName(player) }))
      .filter(({ name }) => name)
      .map(({ player, name }) => ({ id: playerIdentity(player, name), name }))
    : [];
  const reportedCount = Number(status.players.online);
  const canMarkMissingOffline = !status.online
    || reportedCount === 0
    || (hasPlayerList && Number.isFinite(reportedCount) && players.length >= reportedCount);

  return { key, players, canMarkMissingOffline };
}

async function readHistory(dataFile) {
  try {
    const content = await readFile(dataFile, 'utf8');
    const parsed = JSON.parse(content);
    if (!parsed || typeof parsed !== 'object' || !parsed.players || typeof parsed.players !== 'object') {
      throw new Error(`${dataFile} must contain a players object`);
    }
    return parsed;
  } catch (error) {
    if (error.code === 'ENOENT') return { players: {} };
    throw error;
  }
}

function ensurePlayerRecord(players, id, name) {
  const record = players[id] && typeof players[id] === 'object'
    ? players[id]
    : { name, islandSMP: { online: false, lastSeen: null }, pvpIsland: { online: false, lastSeen: null } };
  record.name = name;
  for (const { key } of SERVERS) {
    const entry = record[key];
    if (!entry || typeof entry !== 'object') {
      record[key] = { online: false, lastSeen: null };
    } else {
      record[key] = {
        online: entry.online === true,
        lastSeen: Number.isFinite(entry.lastSeen) ? entry.lastSeen : null,
      };
    }
  }
  players[id] = record;
  return record;
}

export function updateHistory(history, serverResults, now = Date.now()) {
  const players = history.players;

  for (const existing of Object.values(players)) {
    for (const { key } of SERVERS) {
      if (existing?.[key]?.online === true && !Number.isFinite(existing[key].lastSeen)) {
        existing[key].lastSeen = now;
      }
    }
  }

  for (const { key, players: onlinePlayers, canMarkMissingOffline } of serverResults) {
    const onlineIds = new Set();
    for (const player of onlinePlayers) {
      onlineIds.add(player.id);
      const record = ensurePlayerRecord(players, player.id, player.name);
      record[key].online = true;
      if (!Number.isFinite(record[key].lastSeen)) {
        record[key].lastSeen = now;
      }
    }

    if (!canMarkMissingOffline) continue;
    for (const [id, existing] of Object.entries(players)) {
      if (onlineIds.has(id)) continue;
      const record = ensurePlayerRecord(players, id, existing.name ?? id);
      if (record[key].online) {
        record[key].online = false;
        record[key].lastSeen = now;
      }
    }
  }

  return history;
}

export async function updateLastSeen({ fetchImpl = fetch, dataFile = DATA_FILE, now = Date.now() } = {}) {
  const results = await Promise.all(SERVERS.map((server) => fetchServerPlayers(server, fetchImpl)));
  const history = await readHistory(dataFile);
  const previous = JSON.stringify(history);
  updateHistory(history, results, now);
  const updated = `${JSON.stringify(history, null, 2)}\n`;
  if (previous !== JSON.stringify(history)) {
    await mkdir(dirname(dataFile), { recursive: true });
    await writeFile(dataFile, updated);
    return true;
  }
  return false;
}

const isDirectExecution = process.argv[1]
  && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isDirectExecution) {
  updateLastSeen().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
