import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { updateHistory, updateLastSeen } from './update-last-seen.mjs';

test('records player arrival and sets lastSeen only on the online-to-offline transition', () => {
  const history = { players: {} };
  const onlineResult = [{
    key: 'islandSMP',
    players: [{ id: 'name:alex', name: 'Alex' }],
    canMarkMissingOffline: true,
  }];

  updateHistory(history, onlineResult, 1000);
  assert.deepEqual(history.players['name:alex'].islandSMP, { online: true, lastSeen: 1000 });
  assert.deepEqual(history.players['name:alex'].pvpIsland, { online: false, lastSeen: null });

  updateHistory(history, onlineResult, 1500);
  assert.deepEqual(history.players['name:alex'].islandSMP, { online: true, lastSeen: 1000 });

  updateHistory(history, [{ key: 'islandSMP', players: [], canMarkMissingOffline: true }], 2000);
  assert.deepEqual(history.players['name:alex'].islandSMP, { online: false, lastSeen: 2000 });

  updateHistory(history, [{ key: 'islandSMP', players: [], canMarkMissingOffline: true }], 3000);
  assert.deepEqual(history.players['name:alex'].islandSMP, { online: false, lastSeen: 2000 });
});

test('keeps Java and prefixed Bedrock usernames as distinct identities', () => {
  const history = { players: {} };
  updateHistory(history, [{
    key: 'islandSMP',
    players: [
      { id: 'name:alex', name: 'Alex' },
      { id: 'name:~alex', name: '~Alex' },
    ],
    canMarkMissingOffline: true,
  }], 1000);

  assert.deepEqual(Object.keys(history.players).sort(), ['name:alex', 'name:~alex']);
  assert.equal(history.players['name:~alex'].name, '~Alex');
});

test('does not mark players offline when the status API only returns a partial sample', () => {
  const history = {
    players: {
      'name:alex': {
        name: 'Alex',
        islandSMP: { online: true, lastSeen: null },
        pvpIsland: { online: false, lastSeen: null },
      },
    },
  };
  updateHistory(history, [{
    key: 'islandSMP',
    players: [],
    canMarkMissingOffline: false,
  }], 2000);

  assert.deepEqual(history.players['name:alex'].islandSMP, { online: true, lastSeen: null });
});

test('writes the data file only when tracker values change', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'island-last-seen-'));
  const dataFile = join(directory, 'last-seen.json');
  const requestedUrls = [];
  const makeFetch = () => async (url) => {
    requestedUrls.push(url);
    return {
      ok: true,
      json: async () => ({
        online: true,
        players: {
          online: 1,
          list: [{ name_clean: 'Alex' }],
        },
      }),
    };
  };

  try {
    assert.equal(await updateLastSeen({ fetchImpl: makeFetch(), dataFile, now: 1000 }), true);
    const firstContent = await readFile(dataFile, 'utf8');
    assert.equal(await updateLastSeen({ fetchImpl: makeFetch(), dataFile, now: 2000 }), false);
    assert.equal(await readFile(dataFile, 'utf8'), firstContent);
    assert.deepEqual(new Set(requestedUrls), new Set([
      'https://api.mcstatus.io/v2/status/java/playislandsmp.net',
      'https://api.mcstatus.io/v2/status/java/pvpisland.apexmc.co',
    ]));
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
