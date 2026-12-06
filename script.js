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

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character]);
}

async function fetchServerStatus() {
  try {
    const response = await fetch('https://api.mcstatus.io/v2/status/java/islandsmp.apexmc.co', { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error('Status API unavailable');
    const data = await response.json();
    if (onlineEl) onlineEl.textContent = String(data?.players?.online ?? 0);
    if (maxEl) maxEl.textContent = String(data?.players?.max ?? 100);
    const players = Array.isArray(data?.players?.list) ? data.players.list : [];
    if (playerListEl) {
      playerListEl.innerHTML = players.length
        ? players.map((player) => {
            const name = player?.name_clean ?? player?.name_raw ?? player?.name ?? player?.username ?? player;
            const safeName = escapeHTML(name);
            return `<li><img class="online-player-avatar" src="SteveBedrock.jpeg" alt="" /><span class="online-player-name">${safeName}</span></li>`;
          }).join('')
        : '<li class="empty-state">No players online</li>';
    }
    if (playerCountEl) playerCountEl.textContent = String(players.length);
  } catch {
    if (onlineEl) onlineEl.textContent = '?';
    if (maxEl) maxEl.textContent = '100';
    if (playerListEl) playerListEl.innerHTML = '<li class="empty-state">Server status unavailable</li>';
    if (playerCountEl) playerCountEl.textContent = '0';
  }
}
fetchServerStatus();
window.setInterval(fetchServerStatus, 30000);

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
