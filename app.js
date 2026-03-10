// ===== KOALA CALM — MAIN APP =====
// Wires all systems together and exposes globals for HTML onclick handlers

import { state, save, checkDayReset } from './state.js';
import { registerSleepCallback, genClouds, genStars, genFloor, genRain, genSnow,
         startShootingStars, startAmbientParticles, applyToD, fetchWeather,
         updateWeatherBadge } from './environmentSystem.js';
import { showSleepState, startBlinking, startEarTwitches, startTailWag,
         startIdleBehaviors, initKoalaEvents, renderDecor } from './koalaSystem.js';
import { renderShop, updateShopNotif, registerGoalUICallback } from './shopSystem.js';
import { renderProgress }  from './progressSystem.js';
import { updateUI, updateGoalUI, openGoalSheet, closeGoalSheet, saveGoal,
         openCheckin, closeCheckin, submitCheckin, closeFail,
         openPanic, closePanic } from './goalSystem.js';

// ===== NAVIGATION =====
export function navigate(screenId) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(screenId)?.classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.screen === screenId);
  });
  if (screenId === 'screenShop')     renderShop();
  if (screenId === 'screenProgress') renderProgress();
}

// ===== FOCUS TIMER (for focus reward sessions) =====
let _focusTimer    = null;
let _focusSeconds  = 0;

export function startFocusTimer(minutes) {
  stopFocusTimer();
  _focusSeconds = minutes * 60;

  const overlay  = document.getElementById('focusTimerOverlay');
  const label    = document.getElementById('focusTimerLabel');
  const val      = document.getElementById('focusTimerVal');
  if (overlay) overlay.classList.add('show');
  if (label)   label.textContent = 'Focus break';

  _focusTimer = setInterval(() => {
    _focusSeconds--;
    if (val) {
      const m = Math.floor(_focusSeconds / 60);
      const s = _focusSeconds % 60;
      val.textContent = m + ':' + String(s).padStart(2, '0');
    }
    if (_focusSeconds <= 0) {
      stopFocusTimer();
      state.focusSessions = (state.focusSessions || 0) + 1;
      save();
      _showFocusComplete();
    }
  }, 1000);
}

function stopFocusTimer() {
  if (_focusTimer) { clearInterval(_focusTimer); _focusTimer = null; }
  document.getElementById('focusTimerOverlay')?.classList.remove('show');
}

function _showFocusComplete() {
  const toast = document.createElement('div');
  toast.style.cssText = 'position:fixed;bottom:90px;left:50%;transform:translateX(-50%) translateY(20px);background:var(--green-dark);color:#fff;font-size:14px;font-weight:700;padding:12px 24px;border-radius:20px;z-index:200;opacity:0;transition:all .4s;pointer-events:none';
  toast.textContent = '✓ Break complete! Back to focus.';
  document.body.appendChild(toast);
  requestAnimationFrame(() => { toast.style.opacity = '1'; toast.style.transform = 'translateX(-50%) translateY(0)'; });
  setTimeout(() => { toast.style.opacity = '0'; setTimeout(() => toast.remove(), 400); }, 2500);
}

// ===== EXPOSE GLOBALS FOR HTML ONCLICK HANDLERS =====
window.navigate      = navigate;
window.openGoalSheet = openGoalSheet;
window.closeGoalSheet = closeGoalSheet;
window.saveGoal      = saveGoal;
window.openCheckin   = openCheckin;
window.closeCheckin  = closeCheckin;
window.submitCheckin = () => { submitCheckin(); };
window.closeFail     = closeFail;
window.openPanic     = openPanic;
window.closePanic    = closePanic;

// Slider live-update
window.updateDiffVal = (val) => {
  const el = document.getElementById('diffVal');
  if (el) el.textContent = val;
};

// ===== FIX SCREEN SIZING FOR DYNAMIC TOP BAR =====
function fixScreens() {
  const tb      = document.querySelector('.top-bar');
  const screens = document.querySelectorAll('.screen');
  const h       = tb ? tb.offsetHeight : 56;
  screens.forEach(s => {
    s.style.top    = h + 'px';
    s.style.height = `calc(100% - ${h}px - var(--nav-h))`;
  });
}

// ===== BOOT =====
function boot() {
  // 1. Check if we need a day reset
  checkDayReset();

  // 2. Wire up sleep state callback (breaks circular dep)
  registerSleepCallback(showSleepState);

  // 3. Wire up goalUI callback in shopSystem (breaks circular dep)
  registerGoalUICallback(updateGoalUI);

  // 4. Generate environment elements
  genStars();
  genFloor();
  genClouds();
  genRain();
  genSnow();

  // 5. Initial UI render
  updateUI();
  renderShop();
  renderProgress();

  // 6. Start koala life systems
  startBlinking();
  startEarTwitches();
  startTailWag();
  startIdleBehaviors();
  initKoalaEvents();

  // 7. Start environment systems
  startShootingStars();
  startAmbientParticles();

  // 8. Weather (if purchased)
  if (state.ownedItems.includes('weather')) fetchWeather();

  // 9. Periodic updates
  setInterval(() => { if (state.ownedItems.includes('weather')) fetchWeather(); }, 600000); // every 10 min
  setInterval(applyToD, 60000); // every minute (time of day)
  setInterval(() => { checkDayReset(); updateUI(); }, 60000); // midnight day reset check

  // 10. Screen sizing
  fixScreens();
  window.addEventListener('resize', fixScreens);

  // 11. Capacitor app lifecycle (if running in Capacitor)
  _initCapacitorListeners();

  console.log('[KoalaCalm] Boot complete');
}

// ===== CAPACITOR INTEGRATION =====
async function _initCapacitorListeners() {
  // Check if running inside Capacitor
  if (typeof window.Capacitor === 'undefined') return;

  try {
    const { App } = await import('@capacitor/app');
    App.addListener('appStateChange', ({ isActive }) => {
      if (isActive) {
        // App came to foreground — refresh state
        checkDayReset();
        updateUI();
        if (state.ownedItems.includes('weather')) fetchWeather();
      }
    });

    // Request notification permission
    if (state.settings?.notifications) {
      await _setupNotifications();
    }
  } catch (e) {
    // Not running in Capacitor — silently ignore
  }
}

async function _setupNotifications() {
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications');
    const perm = await LocalNotifications.requestPermissions();
    if (perm.display !== 'granted') return;

    // Schedule daily reminder at 8pm
    const now      = new Date();
    const reminder = new Date(now);
    reminder.setHours(20, 0, 0, 0);
    if (reminder <= now) reminder.setDate(reminder.getDate() + 1);

    await LocalNotifications.schedule({
      notifications: [{
        title: '🐨 Koala Calm',
        body: "Time for your nightly check-in! How was today's screen time?",
        id: 1,
        schedule: { at: reminder, repeats: true, every: 'day' },
        sound: null,
        smallIcon: 'ic_stat_koala',
      }]
    });
  } catch (e) {
    console.warn('[Notifications] Could not schedule:', e);
  }
}

// Start when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
