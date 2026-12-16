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
}

tabs.forEach((tab) => tab.addEventListener('click', () => activateTab(tab.dataset.tabTarget)));

const serverPageTabs = document.querySelectorAll('.server-page-tab');
const serverPagePanels = document.querySelectorAll('.server-page-panel');
serverPageTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    serverPageTabs.forEach((item) => {
      const active = item === tab;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-selected', String(active));
    });
    serverPagePanels.forEach((panel) => {
      const active = panel.id === tab.dataset.serverTab;
      panel.classList.toggle('is-active', active);
      panel.hidden = !active;
    });
  });
});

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
  if (!isPvpIsland) activateTab('main-menu');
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
let lastSeenData = null;
let activeProfilePlayerName = '';
let profileTimer = null;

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

function renderPlayerList(listElement, players) {
  if (!listElement) return;
  listElement.innerHTML = players.length
    ? players.map((name) => `<li><button type="button" class="online-player-profile" data-player-name="${escapeHTML(name)}"><img class="online-player-avatar" src="SteveBedrock.jpeg" alt="" /><span class="online-player-name">${escapeHTML(name)}</span></button></li>`).join('')
    : '<li class="empty-state">No players online</li>';
}

function setPlayerOnlineList(players, listElement, countElement) {
  renderPlayerList(listElement, players);
  if (countElement) countElement.textContent = String(players.length);
}

function formatLastSeen(timestamp) {
  if (!Number.isFinite(timestamp)) return 'Unknown';
  const totalSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s ago`;
}

function findLastSeenEntry(server, playerName) {
  const records = Object.values(lastSeenData?.players ?? {});
  const matches = records.filter((record) => typeof record?.name === 'string'
    && record.name.toLowerCase() === playerName.toLowerCase());
  matches.sort((a, b) => Number(b?.[server]?.online === true) - Number(a?.[server]?.online === true)
    || Number(b?.[server]?.lastSeen ?? 0) - Number(a?.[server]?.lastSeen ?? 0));
  return matches[0]?.[server];
}

function updatePlayerProfile(playerName) {
  document.getElementById('profile-player-name').textContent = playerName;
  const displayLastSeen = (server) => {
    const entry = findLastSeenEntry(server, playerName);
    if (entry?.online === true) return 'Online now';
    return Number.isFinite(entry?.lastSeen) ? formatLastSeen(entry.lastSeen) : 'Unknown';
  };
  document.getElementById('profile-islandsmp-last-seen').textContent = displayLastSeen('islandSMP');
  document.getElementById('profile-pvpisland-last-seen').textContent = displayLastSeen('pvpIsland');
}

function stopProfileTimer() {
  if (profileTimer !== null) {
    window.clearInterval(profileTimer);
    profileTimer = null;
  }
}

profileDialog?.addEventListener('close', stopProfileTimer);

async function loadLastSeenData() {
  const response = await fetch(`${lastSeenDataUrl}?t=${Date.now()}`, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Last-seen data request failed: ${response.status}`);
  lastSeenData = await response.json();
}

function showPlayerProfile(playerName) {
  stopProfileTimer();
  activeProfilePlayerName = playerName;
  updatePlayerProfile(playerName);
  const avatar = document.getElementById('profile-player-avatar');
  if (avatar) {
    avatar.alt = `${playerName}'s Minecraft head`;
    avatar.onerror = () => {
      avatar.onerror = null;
      avatar.src = 'SteveBedrock.jpeg';
    };
    avatar.src = `https://mc-heads.net/avatar/${encodeURIComponent(playerName)}/64`;
  }
  openDialog(profileDialog);
  profileTimer = window.setInterval(() => {
    if (activeProfilePlayerName) updatePlayerProfile(activeProfilePlayerName);
  }, 1000);
  loadLastSeenData()
    .then(() => {
      if (profileDialog?.open && activeProfilePlayerName === playerName) {
        updatePlayerProfile(playerName);
      }
    })
    .catch((error) => {
      console.error(error);
    });
}

[playerListEl, pvpPlayerListEl].forEach((listElement) => {
  listElement?.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-player-name]');
    if (button) showPlayerProfile(button.dataset.playerName);
  });
});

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
    const players = playerData.map(getPlayerName).filter(Boolean);
    setPlayerOnlineList(players, elements.list, elements.count);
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
