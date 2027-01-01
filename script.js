const storeLink = document.querySelector('.menu-tabs a[href="https://islandsmpmc.craftingstore.net"]');
const content = document.querySelector('main.content');

if (storeLink && content) {
  const storeTab = document.createElement('button');
  storeTab.type = 'button';
  storeTab.className = 'menu-badge menu-tab';
  storeTab.dataset.tabTarget = 'store-menu';
  storeTab.setAttribute('aria-selected', 'false');
  storeTab.setAttribute('aria-controls', 'store-menu');
  storeTab.textContent = 'Store';
  storeLink.replaceWith(storeTab);

  const storePanel = document.createElement('section');
  storePanel.id = 'store-menu';
  storePanel.className = 'tab-panel info-card reveal';
  storePanel.innerHTML = '<h2>Store</h2><p>Visit the IslandSMP store to browse available items.</p><div class="appeal-actions"><a class="appeal-action" href="https://islandsmpmc.craftingstore.net" target="_blank" rel="noopener noreferrer">Visit Store ↗</a></div>';
  content.append(storePanel);
}

const tabs = document.querySelectorAll('.menu-tab');
const panels = document.querySelectorAll('.tab-panel');
const mainNavigation = document.querySelector('.menu-tabs');
const serverPage = document.getElementById('pvpisland-menu');
const siteTitle = document.getElementById('site-title');
const siteIp = document.querySelector('#site-ip span');
const sitePort = document.getElementById('site-port');
const viewStorageKey = 'islandsmp-current-view-v1';

function saveViewState(server, tab) {
  try {
    window.localStorage.setItem(viewStorageKey, JSON.stringify({ server, tab }));
  } catch {
    // Keep navigation working if browser storage is unavailable.
  }
}

function activateTab(targetId) {
  tabs.forEach((tab) => {
    const active = tab.dataset.tabTarget === targetId;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  panels.forEach((panel) => {
    const active = panel.id === targetId;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });
  saveViewState('islandsmp', targetId);
}

tabs.forEach((tab) => tab.addEventListener('click', () => activateTab(tab.dataset.tabTarget)));

const serverPageTabs = document.querySelectorAll('.server-page-tab');
const serverPagePanels = document.querySelectorAll('.server-page-panel');
function activateServerTab(targetId) {
  serverPageTabs.forEach((tab) => {
    const active = tab.dataset.serverTab === targetId;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  serverPagePanels.forEach((panel) => {
    const active = panel.id === targetId;
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });
  const showingProfiles = targetId === 'profiles-menu';
  panels.forEach((panel) => {
    const active = showingProfiles && panel.id === 'profiles-menu';
    panel.classList.toggle('is-active', active);
    panel.hidden = !active;
  });
  tabs.forEach((tab) => {
    const active = showingProfiles && tab.dataset.tabTarget === 'profiles-menu';
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  saveViewState('pvpisland', targetId);
}
serverPageTabs.forEach((tab) => tab.addEventListener('click', () => activateServerTab(tab.dataset.serverTab)));

const serverSwitcher = document.getElementById('server-switcher');
const profileDialog = document.getElementById('player-profile-dialog');
function openDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
    return;
  }
  dialog.setAttribute('open', '');
  dialog.classList.add('dialog-fallback-open');
}

function closeDialog(dialog) {
  if (!dialog) return;
  if (dialog === profileDialog) stopProfileTimer();
  if (typeof dialog.close === 'function' && dialog.open) {
    dialog.close();
    return;
  }
  dialog.removeAttribute('open');
  dialog.classList.remove('dialog-fallback-open');
}

function selectServer(server) {
  const isPvpIsland = server === 'pvpisland';
  document.body.classList.toggle('pvp-mode', isPvpIsland);
  if (mainNavigation) mainNavigation.hidden = isPvpIsland;
  if (serverPage) serverPage.hidden = !isPvpIsland;
  if (isPvpIsland) panels.forEach((panel) => { panel.hidden = true; });
  if (siteTitle) siteTitle.textContent = isPvpIsland ? 'PvPIsland' : 'IslandSMP';
  if (siteIp) siteIp.textContent = isPvpIsland ? 'pvpisland.apexmc.co' : 'playislandsmp.net';
  if (sitePort?.querySelector('span')) sitePort.querySelector('span').textContent = isPvpIsland ? '25588' : '25756';
  if (sitePort) sitePort.hidden = false;
  if (isPvpIsland) activateServerTab('pvp-main');
  else activateTab('main-menu');
  closeDialog(serverSwitcher);
}

document.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const openButton = event.target.closest('#open-server-switcher, #pvp-open-server-switcher');
  if (openButton) {
    openDialog(serverSwitcher);
    return;
  }
  const closeButton = event.target.closest('[data-close-dialog]');
  if (closeButton) {
    closeDialog(closeButton.closest('.site-dialog'));
    return;
  }
  const serverChoice = event.target.closest('[data-select-server]');
  if (serverChoice) {
    selectServer(serverChoice.dataset.selectServer);
    return;
  }
  if (event.target === serverSwitcher || event.target === profileDialog) closeDialog(event.target);
});

function restoreViewState() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(viewStorageKey) ?? 'null');
    if (saved?.server === 'pvpisland') {
      selectServer('pvpisland');
      const target = Array.from(serverPageTabs).some((tab) => tab.dataset.serverTab === saved.tab)
        ? saved.tab
        : 'pvp-main';
      activateServerTab(target);
      return;
    }
    if (saved?.server === 'islandsmp' && Array.from(tabs).some((tab) => tab.dataset.tabTarget === saved.tab)) {
      selectServer('islandsmp');
      activateTab(saved.tab);
    }
  } catch {
    // Fall back to the default main page if stored navigation is invalid.
  }
}
restoreViewState();

const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

const onlineEl = document.getElementById('server-online');
const maxEl = document.getElementById('server-max');
const playerListEl = document.getElementById('online-player-list');
const playerCountEl = document.getElementById('online-player-count');
const pvpOnlineEl = document.getElementById('pvp-server-online');
const pvpMaxEl = document.getElementById('pvp-server-max');
const pvpPlayerListEl = document.getElementById('pvp-online-player-list');
const pvpPlayerCountEl = document.getElementById('pvp-online-player-count');
const statusRequests = new Set();
const lastSeenDataUrl = 'data/last-seen.json';
const profileDirectoryEl = document.getElementById('profile-directory-list');
const profileSearchEl = document.getElementById('profile-search');
const profileDirectoryCountEl = document.getElementById('profile-directory-count');
const livePlayerNames = { islandsmp: new Set(), pvpisland: new Set() };
const livePlayerIds = { islandsmp: new Set(), pvpisland: new Set() };
const livePlayerDisplayNames = { islandsmp: new Map(), pvpisland: new Map() };
const livePlayerListsComplete = { islandsmp: false, pvpisland: false };
try {
  window.localStorage.removeItem('islandsmp-last-seen-fallback-v1');
} catch {
  // The shared tracker remains authoritative when browser storage is unavailable.
}
let lastSeenData = null;
let activeProfilePlayer = null;
let profileTimer = null;
let lastSeenFetchPromise = null;

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

function getPlayerName(player) {
  const value = typeof player === 'string'
    ? player
    : player?.name_clean ?? player?.name_raw ?? player?.name ?? player?.username;
  return String(value ?? '').trim();
}

function getPlayerIdentity(player, name) {
  const uuidCandidate = typeof player?.uuid === 'string'
    ? player.uuid
    : typeof player?.uuid?.id === 'string'
      ? player.uuid.id
      : typeof player?.uuid?.raw === 'string'
        ? player.uuid.raw
        : typeof player?.id === 'string'
          ? player.id
          : '';
  return uuidCandidate.trim()
    ? `uuid:${uuidCandidate.trim().toLowerCase()}`
    : `name:${name.toLowerCase()}`;
}

function playerAvatarUrl(name) {
  return `https://mc-heads.net/avatar/${encodeURIComponent(name)}/64`;
}

function useFallbackAvatar(image) {
  image.onerror = () => {
    if (image.dataset.fallbackApplied) return;
    image.dataset.fallbackApplied = 'true';
    image.src = 'SteveBedrock.jpeg';
  };
}

function renderPlayerList(listElement, players) {
  if (!listElement) return;
  listElement.innerHTML = players.length
    ? players.map(({ id, name }) => `<li><button type="button" class="online-player-profile" data-player-id="${escapeHTML(id)}" data-player-name="${escapeHTML(name)}"><img class="online-player-avatar" src="${escapeHTML(playerAvatarUrl(name))}" alt="" /><span class="online-player-name">${escapeHTML(name)}</span></button></li>`).join('')
    : '<li class="empty-state">No players online</li>';
  listElement.querySelectorAll('.online-player-avatar').forEach(useFallbackAvatar);
}

function serverEntryStatus(record, server) {
  const liveServer = server === 'islandSMP' ? 'islandsmp' : 'pvpisland';
  const isLive = record?.id
    ? livePlayerIds[liveServer].has(record.id)
    : typeof record?.name === 'string' && livePlayerNames[liveServer].has(record.name.toLowerCase());
  if (isLive) return 'Online now';
  const entry = record?.[server];
  if (livePlayerListsComplete[liveServer] && entry?.online === true) {
    return Number.isFinite(entry.lastSeen) ? formatLastSeen(entry.lastSeen) : 'Unknown';
  }
  if (entry?.online === true) return 'Online now';
  return Number.isFinite(entry?.lastSeen) ? formatLastSeen(entry.lastSeen) : 'Never played';
}

function recordIsOnline(record) {
  return serverEntryStatus(record, 'islandSMP') === 'Online now'
    || serverEntryStatus(record, 'pvpIsland') === 'Online now';
}

function renderProfileDirectory() {
  if (!profileDirectoryEl) return;
  const records = Object.entries(lastSeenData?.players ?? {})
    .filter(([, record]) => record && typeof record.name === 'string')
    .map(([id, record]) => ({ ...record, id }));
  for (const [server, players] of Object.entries(livePlayerDisplayNames)) {
    for (const [id, name] of players) {
      if (!records.some((record) => record.id === id)) {
        records.push({
          id,
          name,
          islandSMP: { online: server === 'islandsmp', lastSeen: null },
          pvpIsland: { online: server === 'pvpisland', lastSeen: null },
        });
      }
    }
  }

  const query = profileSearchEl?.value.trim().toLowerCase() ?? '';
  const matchingRecords = records
    .filter((record) => record.name.toLowerCase().includes(query))
    .sort((a, b) => {
      const onlineDifference = Number(recordIsOnline(b)) - Number(recordIsOnline(a));
      if (onlineDifference) return onlineDifference;
      const latestA = Math.max(a.islandSMP?.lastSeen ?? 0, a.pvpIsland?.lastSeen ?? 0);
      const latestB = Math.max(b.islandSMP?.lastSeen ?? 0, b.pvpIsland?.lastSeen ?? 0);
      return latestB - latestA || a.name.localeCompare(b.name);
    });

  if (profileDirectoryCountEl) {
    profileDirectoryCountEl.textContent = query
      ? `${matchingRecords.length} matching player${matchingRecords.length === 1 ? '' : 's'}`
      : `${matchingRecords.length} tracked player${matchingRecords.length === 1 ? '' : 's'}`;
  }
  profileDirectoryEl.innerHTML = matchingRecords.length
    ? matchingRecords.map((record) => `<li class="profile-directory-item"><button type="button" class="profile-directory-player" data-player-id="${escapeHTML(record.id)}" data-player-name="${escapeHTML(record.name)}"><img class="online-player-avatar" src="${escapeHTML(playerAvatarUrl(record.name))}" alt="" /><span class="profile-directory-player-info"><strong>${escapeHTML(record.name)}</strong><span>IslandSMP · ${escapeHTML(serverEntryStatus(record, 'islandSMP'))}</span><span>PvPIsland · ${escapeHTML(serverEntryStatus(record, 'pvpIsland'))}</span></span><span class="profile-directory-online-dot${recordIsOnline(record) ? ' is-online' : ''}" aria-hidden="true"></span></button></li>`).join('')
    : `<li class="empty-state">${query ? 'No players match your search.' : 'No tracked players yet. Players appear here after they join.'}</li>`;
  profileDirectoryEl.querySelectorAll('.online-player-avatar').forEach(useFallbackAvatar);
}

function setPlayerOnlineList(server, players, reportedCount, listElement, countElement) {
  livePlayerNames[server] = new Set(players.map(({ name }) => name.toLowerCase()));
  livePlayerIds[server] = new Set(players.map(({ id }) => id));
  livePlayerDisplayNames[server] = new Map(players.map(({ id, name }) => [id, name]));
  livePlayerListsComplete[server] = reportedCount === 0 || players.length >= reportedCount;
  renderPlayerList(listElement, players);
  if (countElement) countElement.textContent = String(players.length);
  renderProfileDirectory();
  if (activeProfilePlayer) updatePlayerProfile(activeProfilePlayer);
}

function formatLastSeen(timestamp) {
  if (!Number.isFinite(timestamp)) return 'Unknown';
  const totalSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s ago`;
}

function findLastSeenEntry(server, playerId, playerName) {
  const players = lastSeenData?.players ?? {};
  const exactMatch = playerId ? players[playerId] : null;
  if (exactMatch?.[server]) return exactMatch[server];

  const matches = Object.values(players).filter((record) => typeof record?.name === 'string'
    && record.name.toLowerCase() === playerName.toLowerCase());
  return matches.length === 1 ? matches[0][server] : undefined;
}

function updatePlayerProfile(player) {
  const { id: playerId, name: playerName } = player;
  document.getElementById('profile-player-name').textContent = playerName;
  const displayLastSeen = (server) => {
    const liveServer = server === 'islandSMP' ? 'islandsmp' : 'pvpisland';
    const isLive = playerId
      ? livePlayerIds[liveServer].has(playerId)
      : livePlayerNames[liveServer].has(playerName.toLowerCase());
    if (isLive) return 'Online now';
    const entry = findLastSeenEntry(server, playerId, playerName);
    if (livePlayerListsComplete[liveServer] && entry?.online === true) {
      return Number.isFinite(entry.lastSeen) ? formatLastSeen(entry.lastSeen) : 'Unknown';
    }
    if (entry?.online === true) return 'Online now';
    if (!lastSeenData) return 'Unknown';
    return Number.isFinite(entry?.lastSeen) ? formatLastSeen(entry.lastSeen) : 'Never played';
  };
  document.getElementById('profile-islandsmp-last-seen').textContent = displayLastSeen('islandSMP');
  document.getElementById('profile-pvpisland-last-seen').textContent = displayLastSeen('pvpIsland');
}

function stopProfileTimer() {
  if (profileTimer !== null) {
    window.clearInterval(profileTimer);
    profileTimer = null;
  }
  activeProfilePlayer = null;
}

profileDialog?.addEventListener('close', stopProfileTimer);

async function loadLastSeenData() {
  if (lastSeenFetchPromise) return lastSeenFetchPromise;
  lastSeenFetchPromise = (async () => {
    const response = await fetch(`${lastSeenDataUrl}?t=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`Last-seen data request failed: ${response.status}`);
    lastSeenData = await response.json();
    renderProfileDirectory();
    if (activeProfilePlayer) updatePlayerProfile(activeProfilePlayer);
  })();
  try {
    await lastSeenFetchPromise;
  } finally {
    lastSeenFetchPromise = null;
  }
}

function showPlayerProfile(playerName, playerId = getPlayerIdentity(playerName, playerName)) {
  stopProfileTimer();
  activeProfilePlayer = { id: playerId, name: playerName };
  updatePlayerProfile(activeProfilePlayer);
  const avatar = document.getElementById('profile-player-avatar');
  if (avatar) {
    avatar.alt = `${playerName}'s Minecraft head`;
    avatar.onerror = () => {
      avatar.onerror = null;
      avatar.src = 'SteveBedrock.jpeg';
    };
    useFallbackAvatar(avatar);
    avatar.dataset.fallbackApplied = '';
    avatar.src = playerAvatarUrl(playerName);
  }
  openDialog(profileDialog);
  const timerPlayer = activeProfilePlayer;
  profileTimer = window.setInterval(() => {
    if (activeProfilePlayer === timerPlayer) updatePlayerProfile(timerPlayer);
  }, 1000);
  loadLastSeenData()
    .catch((error) => {
      console.error(error);
    });
}

[playerListEl, pvpPlayerListEl].forEach((listElement) => {
  listElement?.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-player-name]');
    if (button) showPlayerProfile(button.dataset.playerName, button.dataset.playerId);
  });
});
profileDirectoryEl?.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-player-name]');
  if (button) showPlayerProfile(button.dataset.playerName, button.dataset.playerId);
});
profileSearchEl?.addEventListener('input', renderProfileDirectory);

loadLastSeenData().catch((error) => console.error(error));
window.setInterval(() => {
  loadLastSeenData().catch((error) => console.error(error));
}, 60000);

async function fetchServerStatus(server, host, elements) {
  if (statusRequests.has(server)) return;
  statusRequests.add(server);
  try {
    const response = await fetch(`https://api.mcstatus.io/v2/status/java/${host}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Status API unavailable');
    const data = await response.json();
    if (elements.online) elements.online.textContent = String(data?.players?.online ?? 0);
    if (elements.max) elements.max.textContent = String(data?.players?.max ?? 100);
    if (elements.switchCount) elements.switchCount.textContent = String(data?.players?.online ?? 0);
    const playerData = Array.isArray(data?.players?.list) ? data.players.list : [];
    const players = playerData.map((player) => {
      const name = getPlayerName(player);
      return name ? { id: getPlayerIdentity(player, name), name } : null;
    }).filter(Boolean);
    setPlayerOnlineList(server, players, Number(data?.players?.online ?? 0), elements.list, elements.count);
  } catch {
    if (elements.online) elements.online.textContent = '?';
    if (elements.max) elements.max.textContent = '100';
    if (elements.switchCount) elements.switchCount.textContent = '?';
    if (elements.list) elements.list.innerHTML = '<li class="empty-state">Server status unavailable</li>';
    if (elements.count) elements.count.textContent = '0';
  } finally {
    statusRequests.delete(server);
  }
}

function refreshServerStatuses() {
  fetchServerStatus('islandsmp', 'playislandsmp.net', {
    online: onlineEl,
    max: maxEl,
    list: playerListEl,
    count: playerCountEl,
    switchCount: document.getElementById('switch-islandsmp-count'),
  });
  fetchServerStatus('pvpisland', 'pvpisland.apexmc.co', {
    online: pvpOnlineEl,
    max: pvpMaxEl,
    list: pvpPlayerListEl,
    count: pvpPlayerCountEl,
    switchCount: document.getElementById('switch-pvp-count'),
  });
}
refreshServerStatuses();
window.setInterval(refreshServerStatuses, 15000);

const canvas = document.getElementById('stars');
const context = canvas?.getContext('2d');
if (canvas && context) {
  let stars = [];
  let animationFrame;
  function setupCanvas() {
    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(200, Math.max(120, Math.floor(width / 8)));
    stars = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.2 + 0.5,
      speed: Math.random() * 0.8 + 0.35,
      alpha: Math.random() * 0.8 + 0.2,
    }));
  }
  function drawStars() {
    const dpr = window.devicePixelRatio || 1;
    const width = canvas.width / dpr;
    const height = canvas.height / dpr;
    context.clearRect(0, 0, width, height);
    stars.forEach((star) => {
      star.y += star.speed;
      if (star.y > height) { star.y = -10; star.x = Math.random() * width; }
      context.beginPath();
      context.fillStyle = `rgba(255,255,255,${star.alpha})`;
      context.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
      context.fill();
    });
    animationFrame = window.requestAnimationFrame(drawStars);
  }
  setupCanvas();
  drawStars();
  window.addEventListener('resize', () => {
    window.cancelAnimationFrame(animationFrame);
    setupCanvas();
    drawStars();
  });
}

const mediaVideoUrls = [
  { url: 'https://www.youtube.com/watch?v=sockUWocWgg', title: 'IslandSMP Featured Video' },
  { url: 'https://www.youtube.com/shorts/Hew2_rU1Ecg', title: 'The Best Minecraft Survival Server Bedrock and Java' },
  { url: 'https://www.youtube.com/shorts/6_DXC8wth5Q', title: 'IslandSMP Best Survival Server Join Today!' },
  { url: 'https://www.youtube.com/shorts/uPfzhgsQxYo', title: 'Minecraft IslandSMP Best 24/7 Economy Minecraft Server!' },
  { url: 'https://www.youtube.com/shorts/-10Jbr0btYo', title: 'IslandSMP Minecraft Server 24/7 SMP' },
  { url: 'https://www.youtube.com/shorts/Iw9TmVkCTwo', title: 'Join our new Minecraft server' },
  { url: 'https://www.youtube.com/watch?v=4ZUzLFe8w4o', title: 'Getting Started on IslandSMP!' },
  { url: 'https://www.youtube.com/watch?v=EZkIn8p4dfw', title: 'Tour of our Minecraft server' },
];
const mediaChannelCounters = [
  { name: 'TheWardenEd', id: 'UCEbzGFo3IH0nyCECBJjNJug' },
  { name: 'LogozRockz', id: 'UCbGSahRV4jloGlBXxgPsgLw' },
  { name: 'IslandSMPMC', id: 'UCzDZlCufFi3nN7VcDzoCxzA' },
];

function extractYoutubeVideoId(url) {
  try {
    const parsedUrl = new URL(url);
    if (!['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be'].includes(parsedUrl.hostname)) return null;
    const id = parsedUrl.hostname === 'youtu.be'
      ? parsedUrl.pathname.split('/').filter(Boolean)[0]
      : parsedUrl.pathname.startsWith('/shorts/')
        ? parsedUrl.pathname.split('/')[2]
        : parsedUrl.searchParams.get('v');
    return typeof id === 'string' && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function createTubeScopeFrame(id, title) {
  const frame = document.createElement('iframe');
  frame.className = 'media-livecounts-frame';
  frame.src = `https://tube-scope.com/${encodeURIComponent(id)}`;
  frame.title = title;
  frame.width = '100%';
  frame.height = '80px';
  frame.loading = 'lazy';
  frame.referrerPolicy = 'strict-origin-when-cross-origin';
  frame.setAttribute('scrolling', 'no');
  frame.setAttribute('style', 'border: 0; overflow: hidden;');
  frame.setAttribute('aria-label', title);
  return frame;
}

const mediaVideoItems = mediaVideoUrls
  .map(({ url, title }) => {
    const id = extractYoutubeVideoId(url);
    if (!id) return null;
    return {
      id,
      url,
      title,
      type: url.includes('/shorts/') ? 'short' : 'video',
    };
  })
  .filter(Boolean);

function renderLivecountCards(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const cards = items
    .slice()
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((item, index) => {
    const card = document.createElement('article');
    card.className = 'media-card media-livecounts-card';

    const link = document.createElement('a');
    link.className = 'media-card-link';
    link.href = item.url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = item.title;

    const thumbnailLink = document.createElement('a');
    thumbnailLink.className = 'media-thumbnail-link';
    thumbnailLink.href = item.url;
    thumbnailLink.target = '_blank';
    thumbnailLink.rel = 'noopener noreferrer';
    thumbnailLink.setAttribute('aria-label', `Watch ${item.title} on YouTube`);
    const thumbnail = document.createElement('img');
    thumbnail.className = 'media-thumbnail';
    thumbnail.src = `https://i.ytimg.com/vi/${encodeURIComponent(item.id)}/hqdefault.jpg`;
    thumbnail.alt = '';
    thumbnail.loading = 'lazy';
    thumbnailLink.append(thumbnail);

    const frame = createTubeScopeFrame(item.id, `${item.title} live view counter`);
    card.append(thumbnailLink, link, frame);
    return card;
  });
  container.replaceChildren(...cards);
}

renderLivecountCards('media-video-grid', mediaVideoItems.filter(({ type }) => type === 'video'));
renderLivecountCards('media-shorts-grid', mediaVideoItems.filter(({ type }) => type === 'short'));

const mediaChannelList = document.getElementById('media-channel-list');
if (mediaChannelList) {
  const sortedChannels = mediaChannelCounters.slice().sort((a, b) => a.name.localeCompare(b.name));
  mediaChannelList.replaceChildren(...sortedChannels.map((channel) => {
    const card = document.createElement('article');
    card.className = 'media-channel media-channel-livecounts';
    const avatar = document.createElement('img');
    avatar.className = 'media-channel-avatar';
    avatar.src = `https://unavatar.io/youtube/${encodeURIComponent(channel.id)}`;
    avatar.alt = `${channel.name} channel thumbnail`;
    avatar.loading = 'lazy';
    avatar.addEventListener('error', () => {
      const fallback = document.createElement('span');
      fallback.className = 'media-channel-avatar-fallback';
      fallback.setAttribute('aria-hidden', 'true');
      fallback.textContent = channel.name.slice(0, 1).toUpperCase();
      avatar.replaceWith(fallback);
    }, { once: true });
    const name = document.createElement('h4');
    name.className = 'media-channel-name';
    name.textContent = channel.name;
    const link = document.createElement('a');
    link.className = 'media-channel-link';
    link.href = `https://www.youtube.com/channel/${encodeURIComponent(channel.id)}`;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(avatar, name);
    const frame = createTubeScopeFrame(channel.id, `${name.textContent} live subscriber counter`);
    card.append(link, frame);
    return card;
  }));
}
