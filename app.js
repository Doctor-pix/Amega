const defaults = {
  apps: [
    { id: 'telegram', name: 'Telegram', category: 'Мессенджер', icon: '➤', via: true },
    { id: 'chrome', name: 'Google Chrome', category: 'Браузер', icon: '◉', via: true },
    { id: 'discord', name: 'Discord', category: 'Общение', icon: '◈', via: true },
    { id: 'spotify', name: 'Spotify', category: 'Музыка', icon: '♫', via: false },
  ],
  proxies: [{ name: 'Amsterdam · NL', host: 'nl-ams.proxy.net', port: '1080', type: 'SOCKS5', flag: '🇳🇱', user: '' }],
  settings: { kill: false, defaultBlock: false, autoconnect: true, hideIp: true }
};
let data;
try { data = { ...defaults, ...JSON.parse(localStorage.getItem('amega-demo-state') || '{}') }; } catch { data = structuredClone(defaults); }
if (!Array.isArray(data.apps)) data.apps = defaults.apps;
if (!Array.isArray(data.proxies)) data.proxies = defaults.proxies;
data.settings = { ...defaults.settings, ...(data.settings || {}) };
let filter = 'all';
let toastTimeout;
const $ = (s, root = document) => root.querySelector(s);
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save() { localStorage.setItem('amega-demo-state', JSON.stringify(data)); render(); }
function proxyName() { return data.proxies[0]?.name || 'Прокси не выбран'; }
function showToast(message) {
  const el = $('#toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimeout); toastTimeout = setTimeout(() => el.classList.remove('show'), 2400);
}
function cardMarkup(app) {
  const icon = app.icon || app.name.slice(0, 1).toUpperCase();
  const cls = ['telegram','chrome','discord','spotify'].includes(app.id) ? app.id : 'generic';
  return `<article class="app-card"><div class="app-card-top"><div class="app-icon ${cls}">${esc(icon)}</div><label class="app-switch" title="${app.via ? 'Отключить' : 'Включить'} прокси для ${esc(app.name)}"><input type="checkbox" data-toggle-app="${esc(app.id)}" ${app.via ? 'checked' : ''} aria-label="Использовать прокси для ${esc(app.name)}"><span class="slider"></span></label></div><div class="app-name">${esc(app.name)}</div><div class="app-route"><i class="route-dot ${app.via ? '' : 'direct'}"></i>${app.via ? esc(proxyName()) : 'Напрямую'}</div></article>`;
}
function rowMarkup(app) {
  const icon = app.icon || app.name.slice(0, 1).toUpperCase();
  const cls = ['telegram','chrome','discord','spotify'].includes(app.id) ? app.id : 'generic';
  return `<div class="table-row"><div class="table-app"><div class="table-app-icon ${cls}">${esc(icon)}</div><div><div class="table-app-name">${esc(app.name)}</div><div class="table-app-sub">${esc(app.category || 'Приложение')}</div></div></div><div class="table-proxy"><span class="proxy-flag">${data.proxies[0]?.flag || '🌐'}</span>${app.via ? esc(proxyName()) : '—'}</div><label class="app-switch"><input type="checkbox" data-toggle-app="${esc(app.id)}" ${app.via ? 'checked' : ''} aria-label="Использовать прокси для ${esc(app.name)}"><span class="slider"></span></label><button class="row-menu" data-remove-app="${esc(app.id)}" aria-label="Удалить ${esc(app.name)}">•••</button></div>`;
}
function render() {
  const protectedCount = data.apps.filter(app => app.via).length;
  $('#apps-grid').innerHTML = data.apps.slice(0, 4).map(cardMarkup).join('') || '<div class="empty-state">Добавьте приложение, чтобы настроить его маршрут.</div>';
  $('#app-table-body').innerHTML = data.apps.map(rowMarkup).join('') || '<div class="empty-state">Список пуст — добавьте первое приложение.</div>';
  $('#app-count').textContent = data.apps.length;
  $('#filter-total').textContent = data.apps.length;
  $('#protected-count').textContent = protectedCount;
  const proxyList = $('#proxy-list');
  proxyList.innerHTML = data.proxies.map((proxy, i) => `<article class="proxy-item"><div class="proxy-flag">${proxy.flag || '🌐'}</div><div class="proxy-item-main"><strong>${esc(proxy.name)}</strong><p>${esc(proxy.type)} · ${esc(proxy.host)}:${esc(proxy.port)}</p></div><div class="proxy-item-meta"><span>ЗАДЕРЖКА</span><strong>${i === 0 ? '42 ms' : '—'}</strong></div>${i === 0 ? '<span class="connected-tag"><span class="green-dot"></span>Активен</span>' : `<button class="proxy-action" data-activate-proxy="${i}">Подключить</button>`}</article>`).join('') || '<div class="empty-state">Серверов пока нет.</div>';
  $('#kill-switch').checked = data.settings.kill;
  $('#settings-kill').checked = data.settings.kill;
  $('#default-block').checked = data.settings.defaultBlock;
  $('#autoconnect').checked = data.settings.autoconnect;
  $('#hide-ip').checked = data.settings.hideIp;
  $('#kill-status').innerHTML = data.settings.kill ? '<span class="muted-dot"></span>ВКЛЮЧЕНА' : '<span class="muted-dot"></span>ВЫКЛЮЧЕНА';
  $('.kill-panel').classList.toggle('enabled', data.settings.kill);
  applyFilters();
}
function applyFilters() {
  const query = ($('#app-search')?.value || '').trim().toLowerCase();
  $$('#app-table-body .table-row').forEach(row => {
    const app = data.apps.find(item => item.id === row.querySelector('[data-toggle-app]')?.dataset.toggleApp);
    const matchesFilter = filter === 'all' || (filter === 'on' ? app?.via : !app?.via);
    row.hidden = !matchesFilter || !app?.name.toLowerCase().includes(query);
  });
}
function $$(selector, root = document) { return [...root.querySelectorAll(selector)]; }
function go(page) {
  if (!$('#' + page + '-page')) page = 'overview';
  $$('.page').forEach(el => el.classList.toggle('active-page', el.id === page + '-page'));
  $$('.nav-link[data-page]').forEach(el => el.classList.toggle('active', el.dataset.page === page));
  const names = { overview: 'Обзор', apps: 'Приложения', proxies: 'Прокси-серверы', settings: 'Настройки' };
  $('#breadcrumb-current').textContent = names[page] || 'Обзор';
  history.replaceState(null, '', '#' + page);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
$$('.nav-link[data-page]').forEach(link => link.addEventListener('click', e => { e.preventDefault(); go(link.dataset.page); }));
$$('[data-nav]').forEach(button => button.addEventListener('click', () => go(button.dataset.nav)));
$('#apps-grid').addEventListener('change', handleAppToggle);
$('#app-table-body').addEventListener('change', handleAppToggle);
function handleAppToggle(event) {
  const id = event.target.dataset.toggleApp;
  if (!id) return;
  const app = data.apps.find(item => item.id === id);
  if (app) { app.via = event.target.checked; save(); showToast(`${app.name}: ${app.via ? 'прокси включён' : 'подключение напрямую'}`); }
}
$('#app-table-body').addEventListener('click', event => {
  const button = event.target.closest('[data-remove-app]');
  if (button) { data.apps = data.apps.filter(app => app.id !== button.dataset.removeApp); save(); showToast('Приложение удалено из списка'); }
});
$$('.filter-tab').forEach(button => button.addEventListener('click', () => {
  filter = button.dataset.filter; $$('.filter-tab').forEach(tab => tab.classList.toggle('selected', tab === button)); applyFilters();
}));
$('#app-search').addEventListener('input', applyFilters);
function setKill(value) {
  data.settings.kill = value; $('#kill-switch').checked = value; $('#settings-kill').checked = value; save();
  showToast(value ? 'Kill switch включён в настройках демо' : 'Kill switch выключен');
}
$('#kill-switch').addEventListener('change', e => setKill(e.target.checked));
$('#settings-kill').addEventListener('change', e => setKill(e.target.checked));
[['default-block','defaultBlock'],['autoconnect','autoconnect'],['hide-ip','hideIp']].forEach(([id,key]) => $('#' + id).addEventListener('change', e => { data.settings[key] = e.target.checked; save(); showToast('Настройка сохранена'); }));
$('#kill-details').addEventListener('click', () => showToast('Для реальной блокировки нужен системный агент ОС'));
$('#learn-more').addEventListener('click', () => showToast('Проверяйте DNS и IPv6 вместе с прокси-маршрутом'));
$('#help-button').addEventListener('click', () => showToast('Демо-интерфейс управления прокси'));
$('#dismiss-disclaimer').addEventListener('click', e => e.currentTarget.closest('.disclaimer').remove());

const backdrop = $('#modal-backdrop');
let modalMode = 'app';
function openModal(mode) {
  modalMode = mode; const isProxy = mode === 'proxy';
  $('#modal-kicker').textContent = isProxy ? 'НОВЫЙ СЕРВЕР' : 'НОВОЕ ПРИЛОЖЕНИЕ';
  $('#modal-title').textContent = isProxy ? 'Добавить прокси' : 'Добавить приложение';
  $('#modal-intro').textContent = isProxy ? 'Укажите адрес и параметры сервера.' : 'Добавьте приложение в список маршрутизации.';
  $('#field-name').parentElement.querySelector('.field-label').textContent = isProxy ? 'Название сервера' : 'Название';
  $('#field-name').placeholder = isProxy ? 'Например, Мой сервер' : 'Например, Signal';
  $('#proxy-fields').classList.toggle('hidden', !isProxy);
  $('#submit-modal').textContent = isProxy ? 'Добавить сервер' : 'Добавить приложение';
  $('#field-name').value = ''; $('#field-host').value = ''; $('#field-port').value = ''; $('#field-user').value = '';
  backdrop.classList.add('open'); backdrop.setAttribute('aria-hidden', 'false'); setTimeout(() => $('#field-name').focus(), 40);
}
function closeModal() { backdrop.classList.remove('open'); backdrop.setAttribute('aria-hidden', 'true'); }
$('#add-app-top').addEventListener('click', () => openModal('app'));
$('#add-app-page').addEventListener('click', () => openModal('app'));
$('#add-proxy').addEventListener('click', () => openModal('proxy'));
$('#modal-close').addEventListener('click', closeModal);
$('#cancel-modal').addEventListener('click', closeModal);
backdrop.addEventListener('click', e => { if (e.target === backdrop) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
$('#modal-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#field-name').value.trim();
  if (!name) return;
  if (modalMode === 'proxy') {
    const host = $('#field-host').value.trim(); const port = $('#field-port').value.trim();
    if (!host || !port) { showToast('Укажите адрес и порт сервера'); return; }
    if (!/^\d{1,5}$/.test(port) || +port < 1 || +port > 65535) { showToast('Введите корректный порт от 1 до 65535'); return; }
    data.proxies.push({ name, host, port, type: $('#field-type').value, flag: '🌐', user: $('#field-user').value.trim() });
    save(); closeModal(); showToast('Прокси-сервер добавлен');
  } else {
    const id = 'app-' + Date.now(); data.apps.push({ id, name, category: 'Приложение', icon: name.slice(0,1).toUpperCase(), via: !data.settings.defaultBlock });
    save(); closeModal(); showToast('Приложение добавлено в список');
  }
});
$('#proxy-list').addEventListener('click', e => {
  const button = e.target.closest('[data-activate-proxy]');
  if (button) { const [selected] = data.proxies.splice(+button.dataset.activateProxy, 1); data.proxies.unshift(selected); save(); showToast('Сервер выбран для маршрутизации'); }
});
const initialPage = location.hash.slice(1);
render();
if (['overview','apps','proxies','settings'].includes(initialPage)) go(initialPage);
