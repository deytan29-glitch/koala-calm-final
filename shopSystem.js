// ===== SHOP SYSTEM =====
// Manages shop rendering, item purchasing, and focus bonuses

import { state, save } from './state.js';
import { SHOP_ITEMS, FOCUS_REWARDS, shopSVG } from './data.js';
import { koalaReact, renderDecor } from './koalaSystem.js';
import { fetchWeather, updateWeatherBadge } from './environmentSystem.js';

// Callback injected from app.js to break potential circular dep
let _onGoalUIUpdate = null;
export function registerGoalUICallback(fn) { _onGoalUIUpdate = fn; }

// ===== RENDER SHOP =====
export function renderShop() {
  _renderRoomItems();
  _renderFocusRewards();
}

function _renderRoomItems() {
  const g = document.getElementById('shopGrid');
  if (!g) return;
  g.innerHTML = '';

  SHOP_ITEMS.forEach(item => {
    const owned      = state.ownedItems.includes(item.id);
    const locked     = item.requires && !state.ownedItems.includes(item.requires);
    const canAfford  = state.coins >= item.cost;

    const c = document.createElement('div');
    c.className = 'shop-card' + (owned ? ' owned' : '') + (locked ? ' locked' : '');

    c.innerHTML = (owned
      ? '<div class="shop-badge"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg></div>'
      : locked ? '<div class="shop-badge" style="background:#999;font-size:20px">🔒</div>' : '') +
      `<div class="shop-icon-wrap">${shopSVG(item.icon)}</div>` +
      `<div class="shop-item-name">${item.name}</div>` +
      `<div class="shop-item-desc">${item.desc}</div>` +
      (owned
        ? '<div style="font-size:11px;color:var(--green-dark);font-weight:700">Owned</div>'
        : locked ? `<div style="font-size:11px;color:#999;font-weight:700">Unlock Side Table first</div>`
        : `<div class="shop-item-cost"><span class="mini-coin"></span>${item.cost}</div>`);

    if (!owned && !locked && canAfford) c.onclick = () => buyItem(item);
    g.appendChild(c);
  });
}

function _renderFocusRewards() {
  const fl = document.getElementById('focusRewardsList');
  if (!fl) return;
  fl.innerHTML = '';

  const today = new Date().toDateString();
  FOCUS_REWARDS.forEach(fr => {
    const used     = (state.usedBonuses || []).some(b => b.id === fr.id && b.date === today);
    const canAfford = state.coins >= fr.cost;

    const card = document.createElement('div');
    card.className = 'focus-reward-card' + (used ? ' owned' : '') + (!used && !canAfford ? ' cant-afford' : '');
    card.innerHTML = `
      <div class="focus-reward-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" width="20" height="20">
          <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
        </svg>
      </div>
      <div class="focus-reward-info">
        <div class="focus-reward-name">${fr.name}</div>
        <div class="focus-reward-desc">${fr.desc}</div>
        <div class="focus-reward-cost">
          <span class="mini-coin"></span>${fr.cost}${used ? ' · Used today' : ''}
        </div>
      </div>`;

    if (!used && canAfford) card.onclick = () => buyBonus(fr);
    fl.appendChild(card);
  });
}

// ===== BUY ITEM =====
export function buyItem(item) {
  if (state.coins < item.cost || state.ownedItems.includes(item.id)) return;
  state.coins -= item.cost;
  state.ownedItems.push(item.id);
  save();

  document.getElementById('coinCount').textContent = state.coins;
  renderShop();
  renderDecor();
  updateShopNotif();
  koalaReact(item.id);

  if (item.id === 'weather') {
    fetchWeather();
    updateWeatherBadge();
  }
}

// ===== BUY FOCUS BONUS =====
export function buyBonus(fr) {
  const today = new Date().toDateString();
  const used  = (state.usedBonuses || []).some(b => b.id === fr.id && b.date === today);
  if (used || state.coins < fr.cost) return;

  state.coins -= fr.cost;
  if (!state.usedBonuses) state.usedBonuses = [];
  state.usedBonuses.push({ id: fr.id, date: today });
  state.extraMinutes = (state.extraMinutes || 0) + fr.minutes;
  save();

  document.getElementById('coinCount').textContent = state.coins;
  renderShop();
  updateShopNotif();

  // Update goal display via callback
  if (_onGoalUIUpdate) _onGoalUIUpdate();

  // Toast notification
  const toast = document.createElement('div');
  toast.style.cssText = 'position:fixed;bottom:90px;left:50%;transform:translateX(-50%) translateY(20px);background:#4A7ED4;color:#fff;font-size:13px;font-weight:700;padding:10px 20px;border-radius:20px;z-index:200;opacity:0;transition:all .3s;pointer-events:none';
  toast.textContent = `+${fr.minutes} min added to goal!`;
  document.body.appendChild(toast);
  requestAnimationFrame(() => { toast.style.opacity = '1'; toast.style.transform = 'translateX(-50%) translateY(0)'; });
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 300); }, 2000);
}

// ===== SHOP NOTIFICATION DOT =====
export function updateShopNotif() {
  const today = new Date().toDateString();
  const roomAffordable  = SHOP_ITEMS.some(i => !state.ownedItems.includes(i.id) && state.coins >= i.cost);
  const bonusAffordable = FOCUS_REWARDS.some(fr => {
    const used = (state.usedBonuses || []).some(b => b.id === fr.id && b.date === today);
    return !used && state.coins >= fr.cost;
  });
  document.getElementById('shopNotif')?.classList.toggle('show', roomAffordable || bonusAffordable);
}
