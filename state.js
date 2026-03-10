// ===== STATE MANAGER =====
// Shared application state persisted to localStorage

import { loadState, saveState } from './storage.js';

export const STATE_KEY = 'koalaCalm8';

export const DEFAULTS = {
  coins: 0,
  streak: 0,
  goalHours: 2,
  goalMinutes: 30,
  checkins: [],           // Array of check-in records
  ownedItems: [],         // Array of owned shop item IDs
  todayCheckedIn: null,   // DateString of last check-in date
  goalLog: [],            // History of goal changes
  usedBonuses: [],        // Focus bonuses used today [{id, date}]
  extraMinutes: 0,        // Bonus minutes added to today's goal
  focusSessions: 0,       // Total focus sessions completed
  longestStreak: 0,       // All-time longest streak
  settings: {
    notifications: false,
    weatherLocation: 'phoenix', // default location
  },
};

export const state = loadState(STATE_KEY, DEFAULTS);

// Ensure all defaults are present (for upgrades from older versions)
Object.keys(DEFAULTS).forEach(key => {
  if (state[key] === undefined) state[key] = DEFAULTS[key];
});
if (!state.settings) state.settings = Object.assign({}, DEFAULTS.settings);

export function save() {
  // Update longest streak when saving
  if (state.streak > (state.longestStreak || 0)) {
    state.longestStreak = state.streak;
  }
  saveState(STATE_KEY, state);
}

// Check if today's check-in is already complete
export function isTodayDone() {
  return state.todayCheckedIn === new Date().toDateString();
}

// Reset daily state if it's a new day
export function checkDayReset() {
  if (state.todayCheckedIn && state.todayCheckedIn !== new Date().toDateString()) {
    state.todayCheckedIn = null;
    state.extraMinutes = 0;
    // Clear today's used bonuses
    const today = new Date().toDateString();
    state.usedBonuses = (state.usedBonuses || []).filter(b => b.date === today);
    save();
    return true; // day was reset
  }
  return false;
}
