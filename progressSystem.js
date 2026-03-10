// ===== PROGRESS SYSTEM =====
// Renders the progress screen: streak, weekly view, history, analytics

import { state } from './state.js';

export function renderProgress() {
  _renderStreak();
  _renderWeek();
  _renderGoalLog();
  _renderHistory();
  _renderAnalytics();
}

function _renderStreak() {
  const streakNum = document.getElementById('streakNum');
  if (streakNum) streakNum.textContent = state.streak;

  const mc = document.getElementById('milestones');
  if (!mc) return;
  mc.innerHTML = '';

  [
    { d: 3,  i: '⭐', l: '3 days'   },
    { d: 7,  i: '🌟', l: '1 week'   },
    { d: 14, i: '💫', l: '2 weeks'  },
    { d: 30, i: '🏆', l: '1 month'  },
  ].forEach(m => {
    const d = document.createElement('div');
    d.className = 'milestone' + (state.streak >= m.d ? ' reached' : '');
    d.innerHTML = `<span class="milestone-icon">${m.i}</span><div class="milestone-num">${m.d}</div><div class="milestone-label">${m.l}</div>`;
    mc.appendChild(d);
  });
}

function _renderWeek() {
  const wr = document.getElementById('weekRow');
  if (!wr) return;
  wr.innerHTML = '';

  const dayNames = ['S','M','T','W','T','F','S'];
  const today    = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());

  for (let i = 0; i < 7; i++) {
    const d   = new Date(weekStart);
    d.setDate(weekStart.getDate() + i);
    const ds  = d.toDateString();
    const isT = ds === today.toDateString();
    const ci  = state.checkins.find(c => new Date(c.date).toDateString() === ds);

    let dotClass = 'day-dot';
    if (isT && !ci) dotClass += ' today';
    else if (ci &&  ci.success) dotClass += ' success';
    else if (ci && !ci.success) dotClass += ' fail';

    const col = document.createElement('div');
    col.className = 'day-col';
    col.innerHTML = `<div class="day-label">${dayNames[i]}</div><div class="${dotClass}">${ci ? (ci.success ? '✓' : '✗') : ''}</div>`;
    wr.appendChild(col);
  }
}

function _renderGoalLog() {
  const gl = document.getElementById('goalLogList');
  if (!gl) return;
  gl.innerHTML = '';

  if (!state.goalLog.length) {
    gl.innerHTML = '<div class="goal-log-empty">No goal changes yet</div>';
    return;
  }

  state.goalLog.slice().reverse().slice(0, 8).forEach(g => {
    const d  = new Date(g.date);
    const it = document.createElement('div');
    it.className = 'goal-log-item';
    it.innerHTML = `<span class="goal-log-date">${d.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</span><span class="goal-log-val">${g.hours}h ${String(g.minutes).padStart(2,'0')}m</span>`;
    gl.appendChild(it);
  });
}

function _renderHistory() {
  const hl = document.getElementById('historyList');
  if (!hl) return;
  hl.innerHTML = '';

  const recent = state.checkins.slice().reverse().slice(0, 7);
  if (!recent.length) {
    hl.innerHTML = '<div style="text-align:center;color:var(--text-light);padding:20px;font-size:13px">No check-ins yet</div>';
    return;
  }

  recent.forEach(c => {
    const d   = new Date(c.date);
    const div = document.createElement('div');
    div.className = 'history-item';
    div.innerHTML = `
      <div class="history-dot ${c.success ? 'win' : 'lose'}"></div>
      <div class="history-info">
        <div class="history-date">${d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</div>
        <div class="history-detail">${c.usedH}h ${c.usedM}m used${c.success ? ' · +' + c.reward + ' coins' : ' · no coins'}</div>
      </div>`;
    hl.appendChild(div);
  });
}

function _renderAnalytics() {
  const container = document.getElementById('analyticsSection');
  if (!container) return;

  // Weekly success rate
  const today     = new Date();
  const weekStart = new Date(today);
  weekStart.setDate(today.getDate() - today.getDay());
  const thisWeek  = state.checkins.filter(c => new Date(c.date) >= weekStart);
  const wins      = thisWeek.filter(c => c.success).length;
  const rate      = thisWeek.length > 0 ? Math.round((wins / thisWeek.length) * 100) : 0;

  // Total screen time saved (estimated)
  const totalSaved = state.checkins.reduce((acc, c) => {
    if (!c.success) return acc;
    const goal  = (state.goalHours * 60 + state.goalMinutes);
    const used  = (c.usedH || 0) * 60 + (c.usedM || 0);
    return acc + Math.max(0, goal - used);
  }, 0);
  const savedH = Math.floor(totalSaved / 60);
  const savedM = totalSaved % 60;

  container.innerHTML = `
    <div class="analytics-row">
      <div class="analytics-stat">
        <div class="analytics-val">${rate}%</div>
        <div class="analytics-label">This week</div>
      </div>
      <div class="analytics-stat">
        <div class="analytics-val">${state.longestStreak || 0}</div>
        <div class="analytics-label">Best streak</div>
      </div>
      <div class="analytics-stat">
        <div class="analytics-val">${savedH > 0 ? savedH + 'h' : savedM + 'm'}</div>
        <div class="analytics-label">Time saved</div>
      </div>
    </div>`;
}
