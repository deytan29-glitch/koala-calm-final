// ===== GOAL SYSTEM =====
// Manages goal setting, nightly check-in, rewards, and main UI updates

import { state, save, isTodayDone } from './state.js';
import { renderDecor, celebrate }    from './koalaSystem.js';
import { updateShopNotif }           from './shopSystem.js';
import { applyToD, updateWeatherBadge, transitionToNight } from './environmentSystem.js';

// ===== GOAL UI =====
export function updateGoalUI() {
  const total = state.goalHours * 60 + state.goalMinutes + (state.extraMinutes || 0);
  const h = Math.floor(total / 60);
  const m = total % 60;
  const el = document.getElementById('goalDisplay');
  if (el) el.textContent = h + 'h ' + String(m).padStart(2, '0') + 'm';
}

// ===== MAIN UI UPDATE =====
// Called whenever coins, streak, check-in state, etc. change
export function updateUI() {
  // Reset daily state if it's a new day
  if (state.todayCheckedIn && state.todayCheckedIn !== new Date().toDateString()) {
    state.todayCheckedIn  = null;
    state.extraMinutes    = 0;
    save();
  }

  document.getElementById('coinCount').textContent = state.coins;
  updateGoalUI();
  updateShopNotif();
  renderDecor();
  applyToD();
  updateWeatherBadge();

  // Streak badge
  if (state.streak >= 2) {
    const sm = document.getElementById('streakMini');
    const st = document.getElementById('streakMiniText');
    if (sm) sm.style.display = 'block';
    if (st) st.textContent = state.streak + ' day streak!';
  } else {
    const sm = document.getElementById('streakMini');
    if (sm) sm.style.display = 'none';
  }

  // Check-in button state
  const btn = document.getElementById('checkinBtn');
  if (btn) {
    if (isTodayDone()) {
      btn.disabled = true;
      btn.textContent = '✓ Done for Today';
    } else {
      btn.disabled = false;
      btn.innerHTML = '<span class="btn-shine"></span>Check In';
    }
  }
}

// ===== GOAL SHEET =====
export function openGoalSheet() {
  const gh = document.getElementById('goalHours');
  const gm = document.getElementById('goalMinutes');
  if (gh) gh.value = state.goalHours;
  if (gm) gm.value = state.goalMinutes;
  document.getElementById('goalOverlay')?.classList.add('open');
  document.getElementById('goalSheet')?.classList.add('open');
}

export function closeGoalSheet() {
  document.getElementById('goalOverlay')?.classList.remove('open');
  document.getElementById('goalSheet')?.classList.remove('open');
}

export function saveGoal() {
  const h = Math.max(0, Math.min(24, parseInt(document.getElementById('goalHours')?.value) || 0));
  const m = Math.max(0, Math.min(59, parseInt(document.getElementById('goalMinutes')?.value) || 0));

  if (h !== state.goalHours || m !== state.goalMinutes) {
    state.goalLog.push({ date: new Date().toISOString(), hours: h, minutes: m });
    if (state.goalLog.length > 20) state.goalLog = state.goalLog.slice(-20);
  }

  state.goalHours    = h;
  state.goalMinutes  = m;
  state.extraMinutes = 0;
  save();
  updateGoalUI();
  closeGoalSheet();
}

// ===== CHECK-IN SHEET =====
export function openCheckin() {
  if (isTodayDone()) return;
  ['usedHours','usedMinutes','reflectionText'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const slider = document.getElementById('diffSlider');
  const diffVal = document.getElementById('diffVal');
  if (slider) slider.value = 5;
  if (diffVal) diffVal.textContent = '5';
  document.getElementById('checkinOverlay')?.classList.add('open');
  document.getElementById('checkinSheet')?.classList.add('open');
}

export function closeCheckin() {
  document.getElementById('checkinOverlay')?.classList.remove('open');
  document.getElementById('checkinSheet')?.classList.remove('open');
}

export function submitCheckin() {
  const uH   = parseInt(document.getElementById('usedHours')?.value) || 0;
  const uM   = parseInt(document.getElementById('usedMinutes')?.value) || 0;
  const diff = parseInt(document.getElementById('diffSlider')?.value) || 5;
  const ref  = (document.getElementById('reflectionText')?.value || '').trim();

  const used = uH * 60 + uM;
  const goal = state.goalHours * 60 + state.goalMinutes + (state.extraMinutes || 0);
  const win  = used <= goal;
  let reward = 0;

  if (win) {
    reward = 10;
    state.streak++;
    // Streak bonuses
    if      (state.streak >= 30) reward += 20;
    else if (state.streak >= 14) reward += 15;
    else if (state.streak >= 7)  reward += 10;
    else if (state.streak >= 3)  reward += 5;
  } else {
    state.streak = 0;
  }

  state.coins       += reward;
  state.todayCheckedIn = new Date().toDateString();
  state.extraMinutes   = 0;
  state.checkins.push({
    date:       new Date().toISOString(),
    usedH:      uH,
    usedM:      uM,
    difficulty: diff,
    reflection: ref,
    success:    win,
    reward:     reward,
  });
  if (state.checkins.length > 30) state.checkins = state.checkins.slice(-30);
  save();
  closeCheckin();

  // Check if it's after 8pm to transition to night
  const now = new Date();
  const hour = now.getHours();
  const shouldSleep = hour >= 20; // 8pm = 20:00

  if (win) {
    playReward(reward);
    celebrate(() => { if (shouldSleep) transitionToNight(); });
  } else {
    const failMsg    = document.getElementById('failMsg');
    const failDetail = document.getElementById('failDetail');
    if (failMsg)    failMsg.textContent    = `You used ${uH}h ${uM}m of screen time, which exceeded your ${state.goalHours}h ${String(state.goalMinutes).padStart(2,'0')}m goal. No coins were awarded.`;
    if (failDetail) failDetail.textContent = 'Your streak has been reset. Tomorrow is a fresh start!';
    document.getElementById('failOverlay')?.classList.add('open');
    setTimeout(() => { if (shouldSleep) transitionToNight(); }, 500);
  }

  updateUI();
}

export function closeFail() {
  document.getElementById('failOverlay')?.classList.remove('open');
}

// ===== PANIC MODE =====
let _panicInterval  = null;
let _breathInterval = null;
let _breathIn       = true;

export function openPanic() {
  document.getElementById('panicFull')?.classList.add('open');
  let sec = 60;
  _breathIn = true;
  _updateBreath();
  _breathInterval = setInterval(_updateBreath, 4000);
  _panicInterval  = setInterval(() => {
    sec--;
    const timerEl = document.getElementById('panicTimer');
    if (timerEl) timerEl.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    if (sec <= 0) { clearInterval(_panicInterval); clearInterval(_breathInterval); }
  }, 1000);
}

function _updateBreath() {
  const lbl = document.getElementById('breathLabel');
  if (lbl) lbl.textContent = _breathIn ? 'Breathe in...' : 'Breathe out...';
  _breathIn = !_breathIn;
}

export function closePanic() {
  document.getElementById('panicFull')?.classList.remove('open');
  clearInterval(_panicInterval);
  clearInterval(_breathInterval);
}

// ===== REWARD ANIMATION =====
export function playReward(amt) {
  const ov = document.getElementById('rewardOverlay');
  const bc = document.getElementById('bigCoin');
  if (!ov || !bc) return;

  const face = document.getElementById('coinFrontFace');
  if (face) face.textContent = '+' + amt;
  ov.style.pointerEvents = 'auto';

  // Sparkles
  for (let i = 0; i < 12; i++) {
    setTimeout(() => spawnSparkle(ov), i * 80 + 200);
  }

  // Coin animation phases
  bc.className = 'big-coin phase-grow';
  setTimeout(() => { bc.className = 'big-coin phase-flip'; },  380);
  setTimeout(() => { bc.className = 'big-coin phase-hold'; },  750);
  setTimeout(() => { bc.className = 'big-coin phase-shrink'; }, 1500);
  setTimeout(() => {
    bc.className = 'big-coin';
    ov.style.pointerEvents = 'none';
    spawnMiniCoins(amt);
  }, 1900);
}

function spawnSparkle(parent) {
  const s = document.createElement('div');
  s.className = 'sparkle';
  const cx = window.innerWidth / 2, cy = window.innerHeight / 2;
  s.style.left       = (cx + (Math.random() - .5) * 180) + 'px';
  s.style.top        = (cy + (Math.random() - .5) * 180) + 'px';
  s.style.background = ['#FFD700','#FFF','#F0C850','#FFE082'][Math.random() * 4 | 0];
  s.style.transition = 'all .8s ease-out';
  parent.appendChild(s);
  requestAnimationFrame(() => {
    s.style.transform = `translate(${(Math.random()-.5)*140}px,${(Math.random()-.5)*140}px) scale(0)`;
    s.style.opacity   = '0';
  });
  setTimeout(() => s.remove(), 900);
}

function spawnConfetti() {
  const c = document.createElement('div');
  c.className  = 'confetti';
  c.style.left = Math.random() * window.innerWidth + 'px';
  c.style.top  = '-10px';
  c.style.background = ['#7CB97A','#E8B84B','#7BAFD4','#E8A0BF','#F4A261'][Math.random() * 5 | 0];
  c.style.width  = (Math.random() * 6 + 4) + 'px';
  c.style.height = (Math.random() * 6 + 4) + 'px';
  c.style.borderRadius = Math.random() > .5 ? '50%' : '2px';
  c.style.transition   = `all ${1.5 + Math.random()}s ease-out`;
  document.body.appendChild(c);
  requestAnimationFrame(() => {
    c.style.transform = `translateY(${window.innerHeight + 50}px) rotate(${Math.random() * 720}deg)`;
    c.style.opacity   = '0';
  });
  setTimeout(() => c.remove(), 2500);
}

function spawnMiniCoins(total) {
  const tgt    = document.getElementById('coinDisplay');
  if (!tgt) return;
  const tRect  = tgt.getBoundingClientRect();
  const tx = tRect.left + tRect.width / 2;
  const ty = tRect.top  + tRect.height / 2;
  const cx = window.innerWidth / 2;
  const cy = window.innerHeight / 2;
  const count  = Math.min(total, 10);
  const before = state.coins - total;

  for (let i = 0; i < 16; i++) setTimeout(spawnConfetti, i * 40);

  for (let i = 0; i < count; i++) {
    (idx => {
      const mc = document.createElement('div');
      mc.className = 'mini-fly-coin';
      const a = (idx / count) * Math.PI * 2;
      const r = 25 + Math.random() * 20;
      mc.style.left      = (cx + Math.cos(a) * r - 11) + 'px';
      mc.style.top       = (cy + Math.sin(a) * r - 11) + 'px';
      mc.style.opacity   = '0';
      mc.style.transform = 'scale(0)';
      document.body.appendChild(mc);

      setTimeout(() => {
        mc.style.transition = 'opacity .12s, transform .12s';
        mc.style.opacity    = '1';
        mc.style.transform  = 'scale(1)';
        setTimeout(() => {
          mc.style.transition = 'left .35s cubic-bezier(.2,.8,.3,1), top .35s cubic-bezier(.5,0,.7,1), transform .35s, opacity .3s';
          mc.style.left       = (tx - 11) + 'px';
          mc.style.top        = (ty - 11) + 'px';
          mc.style.transform  = 'scale(.35)';
          mc.style.opacity    = '.6';
          setTimeout(() => {
            mc.remove();
            const coinCount = document.getElementById('coinCount');
            if (coinCount) coinCount.textContent = Math.round(before + (idx + 1) * (total / count));
            const cd = document.getElementById('coinDisplay');
            if (cd) { cd.classList.remove('bounce'); void cd.offsetWidth; cd.classList.add('bounce'); }
          }, 350);
        }, 80);
      }, idx * 70);
    })(i);
  }

  setTimeout(() => {
    const cc = document.getElementById('coinCount');
    if (cc) cc.textContent = state.coins;
    updateShopNotif();
  }, count * 70 + 600);
}
