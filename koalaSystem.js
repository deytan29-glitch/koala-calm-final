// ===== KOALA SYSTEM =====
// Manages koala animations, interactions, idle behaviors, and room decor rendering

import { state } from './state.js';
import { SHOP_ITEMS, itemSVG } from './data.js';
import { getToD } from './environmentSystem.js';

// ===== KOALA STATE =====
export const koalaState = {
  busy: false,
  mood: 'happy',
  interactCount: 0,
  lastInteract: 0,
  currentPos: 50,
  facingLeft: false,
  isAtItem: false,
  atItemId: null,
  idleSince: Date.now(),
};

// ===== HELPER: CHECK IF HOME SCREEN IS ACTIVE =====
function isHomeActive() {
  return document.getElementById('screenHome')?.classList.contains('active');
}

// ===== BLINK SYSTEM =====
let _blinkTimer = null;
export function startBlinking() {
  function doBlink() {
    const eyeL = document.getElementById('eyeL');
    const eyeR = document.getElementById('eyeR');
    if (!eyeL || !eyeR) return;

    const tod = getToD();
    const sleepy = (tod === 'night' || tod === 'evening');

    eyeL.setAttribute('ry', '0.5');
    eyeR.setAttribute('ry', '0.5');
    setTimeout(() => {
      eyeL.setAttribute('ry', sleepy ? '3.2' : '4.5');
      eyeR.setAttribute('ry', sleepy ? '3.2' : '4.5');
      // Double-blink 25% of the time
      if (Math.random() < 0.25) {
        setTimeout(() => {
          eyeL.setAttribute('ry', '0.5'); eyeR.setAttribute('ry', '0.5');
          setTimeout(() => {
            eyeL.setAttribute('ry', sleepy ? '3.2' : '4.5');
            eyeR.setAttribute('ry', sleepy ? '3.2' : '4.5');
          }, 80);
        }, 150);
      }
      // Drowsy half-blink at night
      if (sleepy && Math.random() < 0.3) {
        setTimeout(() => {
          eyeL.setAttribute('ry', '2'); eyeR.setAttribute('ry', '2');
          setTimeout(() => {
            eyeL.setAttribute('ry', '3.2'); eyeR.setAttribute('ry', '3.2');
          }, 800);
        }, 2000);
      }
    }, 100);

    const interval = (Date.now() - koalaState.lastInteract < 8000)
      ? 1800 + Math.random() * 2000
      : 2800 + Math.random() * 5000;
    _blinkTimer = setTimeout(doBlink, interval);
  }
  _blinkTimer = setTimeout(doBlink, 2000);
}

// ===== EAR TWITCHES =====
let _earTimer = null;
export function startEarTwitches() {
  function twitch() {
    if (koalaState.busy) { _earTimer = setTimeout(twitch, 5000); return; }
    const earL = document.getElementById('earLeft');
    const earR = document.getElementById('earRight');
    if (!earL) return;
    const which = Math.random();
    if (which < 0.5) {
      earL.setAttribute('rx', '13'); earL.setAttribute('ry', '13');
      setTimeout(() => { earL.setAttribute('rx', '15'); earL.setAttribute('ry', '15'); }, 180);
    } else if (which < 0.85) {
      earR.setAttribute('rx', '13'); earR.setAttribute('ry', '13');
      setTimeout(() => { earR.setAttribute('rx', '15'); earR.setAttribute('ry', '15'); }, 200);
    } else {
      earL.setAttribute('rx', '13'); earR.setAttribute('rx', '13');
      setTimeout(() => {
        earL.setAttribute('rx', '15');
        setTimeout(() => earR.setAttribute('rx', '15'), 80);
      }, 160);
    }
    _earTimer = setTimeout(twitch, 4000 + Math.random() * 8000);
  }
  _earTimer = setTimeout(twitch, 5000);
}

// ===== TAIL WAG =====
let _tailTimer = null;
export function startTailWag() {
  function wag() {
    if (koalaState.busy) { _tailTimer = setTimeout(wag, 6000); return; }
    const tail = document.getElementById('koalaTail');
    if (!tail) return;
    [25, 5, 22, 10, 15].forEach((rot, i) => {
      setTimeout(() => tail.setAttribute('transform', `rotate(${rot} 76 88)`), i * 120);
    });
    _tailTimer = setTimeout(wag, 8000 + Math.random() * 12000);
  }
  _tailTimer = setTimeout(wag, 7000);
}

// ===== IDLE ANIMATIONS =====
function doSniff() {
  if (koalaState.busy) return;
  koalaState.busy = true;
  const kb   = document.getElementById('koalaBody');
  const nose = document.getElementById('koalaNose');
  kb.classList.remove('idle'); kb.classList.add('sniffing');
  if (nose) {
    [6.2, 5, 6, 5.2, 5.5].forEach((rx, i) => setTimeout(() => nose.setAttribute('rx', rx), i * 150));
  }
  setTimeout(() => { kb.classList.remove('sniffing'); kb.classList.add('idle'); koalaState.busy = false; }, 1200);
}

function doYawn() {
  if (koalaState.busy) return;
  koalaState.busy = true;
  const kb    = document.getElementById('koalaBody');
  const mouth = document.getElementById('koalaMouth');
  const eyeL  = document.getElementById('eyeL');
  const eyeR  = document.getElementById('eyeR');
  kb.classList.remove('idle'); kb.classList.add('yawning');
  if (eyeL) eyeL.setAttribute('ry', '1.5');
  if (eyeR) eyeR.setAttribute('ry', '1.5');
  if (mouth) {
    setTimeout(() => mouth.setAttribute('d', 'M43 49 Q50 56 57 49'), 300);
    setTimeout(() => mouth.setAttribute('d', 'M42 48 Q50 59 58 48'), 600);
    setTimeout(() => mouth.setAttribute('d', 'M43 49 Q50 56 57 49'), 1800);
    setTimeout(() => mouth.setAttribute('d', 'M45 50 Q50 53.5 55 50'), 2400);
  }
  spawnEmotionBubble('😪');
  setTimeout(() => {
    if (eyeL) eyeL.setAttribute('ry', '4.5');
    if (eyeR) eyeR.setAttribute('ry', '4.5');
    kb.classList.remove('yawning'); kb.classList.add('idle');
    koalaState.busy = false;
  }, 3000);
}

function doStretch() {
  if (koalaState.busy) return;
  koalaState.busy = true;
  const kb   = document.getElementById('koalaBody');
  const armL = document.getElementById('armL');
  const armR = document.getElementById('armR');
  kb.classList.remove('idle'); kb.classList.add('stretching');
  if (armL) armL.setAttribute('transform', 'rotate(-30 26 72)');
  if (armR) armR.setAttribute('transform', 'rotate(30 74 72)');
  spawnEmotionBubble('✨');
  setTimeout(() => {
    if (armL) armL.setAttribute('transform', 'rotate(-10 26 72)');
    if (armR) armR.setAttribute('transform', 'rotate(10 74 72)');
  }, 1800);
  setTimeout(() => { kb.classList.remove('stretching'); kb.classList.add('idle'); koalaState.busy = false; }, 2500);
}

function doHeadScratch() {
  if (koalaState.busy) return;
  koalaState.busy = true;
  const kb   = document.getElementById('koalaBody');
  const armR = document.getElementById('armR');
  kb.classList.remove('idle'); kb.classList.add('head-scratch');
  if (armR) armR.setAttribute('transform', 'rotate(-20 74 72)');
  setTimeout(() => {
    if (armR) armR.setAttribute('transform', 'rotate(10 74 72)');
    kb.classList.remove('head-scratch'); kb.classList.add('idle');
    koalaState.busy = false;
  }, 1500);
}

function doLookAround() {
  if (koalaState.busy) return;
  koalaState.busy = true;
  const kb   = document.getElementById('koalaBody');
  const eyeL = document.getElementById('eyeL');
  const eyeR = document.getElementById('eyeR');
  kb.classList.remove('idle'); kb.classList.add('looking-at');
  if (eyeL) { eyeL.setAttribute('cx', '38'); eyeR.setAttribute('cx', '58'); }
  setTimeout(() => {
    if (eyeL) { eyeL.setAttribute('cx', '42'); eyeR.setAttribute('cx', '62'); }
  }, 600);
  setTimeout(() => {
    if (eyeL) { eyeL.setAttribute('cx', '40'); eyeR.setAttribute('cx', '60'); }
    kb.classList.remove('looking-at'); kb.classList.add('idle');
    koalaState.busy = false;
  }, 1500);
}

// ===== THOUGHT BUBBLES =====
export function spawnThought() {
  if (!isHomeActive() || koalaState.busy) return;
  const tod = getToD();
  let thoughts = ['🍃 So peaceful...','💤 Sleepy...','☁️ Nice clouds...','🌿 Hmm...','🎵 La la la...','📱 Stay focused!','🐨 Koala time!','🌙 Pretty sky...','☀️ Warm...','❄️ Chilly!'];
  if (tod === 'night')              thoughts = ['💤 Sleepy...','🌙 Pretty stars...','🦉 Who?','✨ Peaceful...','😴 Zzz...'];
  else if (tod === 'evening' || tod === 'golden') thoughts = ['🌅 Beautiful...','☕ Tea time?','🧡 Cozy...','🎵 Humming...'];
  else if (tod === 'morning' || tod === 'dawn')   thoughts = ['☀️ Good morning!','🌿 Fresh air!','🐦 Bird songs!','😊 New day!'];

  const text   = thoughts[Math.floor(Math.random() * thoughts.length)];
  const koala  = document.getElementById('koalaSitting');
  if (!koala) return;
  const r  = koala.getBoundingClientRect();
  const tb = document.createElement('div');
  tb.className   = 'thought-bubble';
  tb.textContent = text;
  tb.style.left  = (r.left + r.width / 2 - 30) + 'px';
  tb.style.top   = (r.top - 10) + 'px';
  document.body.appendChild(tb);
  requestAnimationFrame(() => tb.classList.add('show'));
  setTimeout(() => tb.remove(), 3200);
}

function spawnThoughtForItem(text) {
  if (!isHomeActive()) return;
  const koala = document.getElementById('koalaSitting');
  if (!koala) return;
  const r  = koala.getBoundingClientRect();
  const tb = document.createElement('div');
  tb.className   = 'thought-bubble';
  tb.textContent = text;
  tb.style.left  = (r.left + r.width / 2 - 30) + 'px';
  tb.style.top   = (r.top - 10) + 'px';
  document.body.appendChild(tb);
  requestAnimationFrame(() => tb.classList.add('show'));
  setTimeout(() => tb.remove(), 3200);
}

// ===== IDLE BEHAVIORS =====
let _idleTimer = null;
export function startIdleBehaviors() {
  function doRandom() {
    const bed = document.getElementById('bedScene');
    if (koalaState.busy || (bed && bed.classList.contains('active'))) {
      _idleTimer = setTimeout(doRandom, 4000 + Math.random() * 6000);
      return;
    }
    const timeSinceInteract = Date.now() - koalaState.lastInteract;
    const r     = Math.random();
    const tod   = getToD();
    const sleepy = (tod === 'night' || tod === 'evening');

    if (r < 0.10)      doYawn();
    else if (r < 0.18) doStretch();
    else if (r < 0.28) doLookAround();
    else if (r < 0.35) doSniff();
    else if (r < 0.42) doHeadScratch();
    else if (r < 0.50 && state.ownedItems.length > 0) doWalkToItem();
    else if (r < 0.60 && timeSinceInteract > 30000)   spawnThought();
    else if (r < 0.65 && sleepy) doYawn();

    const base = timeSinceInteract < 15000 ? 5000 : 8000;
    _idleTimer = setTimeout(doRandom, base + Math.random() * 12000);
  }
  _idleTimer = setTimeout(doRandom, 4000);
}

// ===== WALK TO ITEM =====
function doWalkToItem() {
  if (koalaState.busy || state.ownedItems.length === 0) return;
  koalaState.busy = true;

  const posItems = state.ownedItems.filter(id => {
    const item = SHOP_ITEMS.find(x => x.id === id);
    return item && item.pos;
  });
  if (!posItems.length) { koalaState.busy = false; return; }

  const targetId = posItems[Math.floor(Math.random() * posItems.length)];
  const item     = SHOP_ITEMS.find(x => x.id === targetId);
  const koala    = document.getElementById('koalaSitting');
  const kb       = document.getElementById('koalaBody');
  if (!koala || !kb) { koalaState.busy = false; return; }

  let targetLeft = null;
  if (item.pos.left)  targetLeft = parseInt(item.pos.left);
  else if (item.pos.right) targetLeft = 100 - parseInt(item.pos.right) - 10;
  if (targetLeft === null) { koalaState.busy = false; return; }

  kb.classList.remove('idle'); kb.classList.add('walking');
  koala.style.left = targetLeft + '%';
  koalaState.currentPos = targetLeft;
  if (targetLeft < 45) { koala.style.transform = 'translateX(-50%) scaleX(-1)'; koalaState.facingLeft = true; }
  else                 { koala.style.transform = 'translateX(-50%) scaleX(1)';  koalaState.facingLeft = false; }

  setTimeout(() => {
    kb.classList.remove('walking');
    koalaState.isAtItem  = true;
    koalaState.atItemId  = targetId;
    doItemInteraction(targetId, kb);
  }, 900);
}

function doItemInteraction(itemId, kb) {
  const armL = document.getElementById('armL');
  const armR = document.getElementById('armR');

  switch (itemId) {
    case 'shelf':
      kb.classList.add('reading');
      if (armL) armL.setAttribute('transform', 'rotate(15 26 72)');
      spawnEmotionBubble('📖');
      setTimeout(() => spawnThoughtForItem('📚 Good book!'), 1200);
      setTimeout(() => finishItemInteraction(kb, armL, armR), 4000);
      return;
    case 'fireplace':
      kb.classList.add('warming');
      if (armL) armL.setAttribute('transform', 'rotate(15 26 72)');
      if (armR) armR.setAttribute('transform', 'rotate(-15 74 72)');
      spawnEmotionBubble('🔥');
      setTimeout(() => spawnThoughtForItem('🧡 So warm...'), 1500);
      setTimeout(() => finishItemInteraction(kb, armL, armR), 4500);
      return;
    case 'cat':
      if (armR) armR.setAttribute('transform', 'rotate(25 74 72)');
      spawnEmotionBubble('🐱');
      setTimeout(() => spawnEmotionBubble('💕'), 800);
      setTimeout(() => spawnThoughtForItem('😻 Soft kitty!'), 1500);
      setTimeout(() => finishItemInteraction(kb, armL, armR), 3500);
      return;
    case 'plant':
    case 'succulent':
    case 'floorplant':
      kb.classList.add('sniffing');
      spawnEmotionBubble('🌿');
      setTimeout(() => spawnThoughtForItem('🌸 Smells nice!'), 800);
      setTimeout(() => { kb.classList.remove('sniffing'); finishItemInteraction(kb, armL, armR); }, 2500);
      return;
    case 'lamp':
    case 'nightlamp':
      kb.classList.add('looking-at');
      spawnEmotionBubble('💡');
      setTimeout(() => { kb.classList.remove('looking-at'); finishItemInteraction(kb, armL, armR); }, 2000);
      return;
    case 'sidetable':
      if (armR) armR.setAttribute('transform', 'rotate(-20 74 72)');
      spawnEmotionBubble('☕');
      setTimeout(() => spawnThoughtForItem('☕ Mmm, tea!'), 1000);
      setTimeout(() => finishItemInteraction(kb, armL, armR), 3000);
      return;
    case 'frame':
      kb.classList.add('looking-at');
      spawnEmotionBubble('🎨');
      setTimeout(() => spawnThoughtForItem('🖼️ Pretty!'), 1200);
      setTimeout(() => { kb.classList.remove('looking-at'); finishItemInteraction(kb, armL, armR); }, 2500);
      return;
    default: {
      const emojis = { plant:'🌿', succulent:'🌱', lamp:'💡', frame:'🎨', shelf:'📖', cat:'💕', fireplace:'🔥', floorplant:'🍃', nightlamp:'✨', sidetable:'☕', rug:'😊' };
      spawnEmotionBubble(emojis[itemId] || '💭');
      setTimeout(() => finishItemInteraction(kb, armL, armR), 2000);
    }
  }
}

function finishItemInteraction(kb, armL, armR) {
  const koala = document.getElementById('koalaSitting');
  if (!koala) return;
  kb.className = 'koala-body walking';
  if (armL) armL.setAttribute('transform', 'rotate(-10 26 72)');
  if (armR) armR.setAttribute('transform', 'rotate(10 74 72)');
  koala.style.left = '50%';
  koala.style.transform = 'translateX(-50%) scaleX(1)';
  koalaState.currentPos = 50;
  koalaState.facingLeft = false;
  koalaState.isAtItem   = false;
  koalaState.atItemId   = null;
  setTimeout(() => { kb.className = 'koala-body idle'; koalaState.busy = false; }, 900);
}

// ===== TAP INTERACTIONS =====
export function handleKoalaTap(e) {
  if (koalaState.busy) return;
  const koala = document.getElementById('koalaSitting');
  if (!koala) return;
  const rect = koala.getBoundingClientRect();
  const relY = (e.clientY - rect.top) / rect.height;

  koalaState.interactCount++;
  koalaState.lastInteract = Date.now();
  koalaState.idleSince    = Date.now();

  if (relY < 0.35)      doPetHead(e.clientX, e.clientY);
  else if (relY < 0.7)  doPokeBelly(e.clientX, e.clientY);
  else                  doTickleFeet(e.clientX, e.clientY);
}

function doPetHead(x, y) {
  koalaState.busy = true;
  const kb    = document.getElementById('koalaBody');
  const eyeL  = document.getElementById('eyeL');
  const eyeR  = document.getElementById('eyeR');
  const mouth = document.getElementById('koalaMouth');
  const bl    = document.getElementById('blushL');
  const br    = document.getElementById('blushR');
  kb.classList.remove('idle'); kb.classList.add('petted');

  if (eyeL) { eyeL.setAttribute('ry', '1.2'); eyeL.setAttribute('cy', '38'); }
  if (eyeR) { eyeR.setAttribute('ry', '1.2'); eyeR.setAttribute('cy', '38'); }
  if (mouth) mouth.setAttribute('d', 'M44 49 Q50 55 56 49');
  if (bl) { bl.setAttribute('opacity', '0.75'); bl.setAttribute('rx', '6'); }
  if (br) { br.setAttribute('opacity', '0.75'); br.setAttribute('rx', '6'); }

  for (let i = 0; i < 7; i++) {
    setTimeout(() => spawnHeart(x + (Math.random() - 0.5) * 70, y - 10 - Math.random() * 20), i * 100);
  }
  spawnEmotionBubble('😊');

  setTimeout(() => {
    if (eyeL) { eyeL.setAttribute('ry', '4.5'); eyeL.setAttribute('cy', '37'); }
    if (eyeR) { eyeR.setAttribute('ry', '4.5'); eyeR.setAttribute('cy', '37'); }
    if (mouth) mouth.setAttribute('d', 'M45 50 Q50 53.5 55 50');
    if (bl) { bl.setAttribute('opacity', '0.35'); bl.setAttribute('rx', '5'); }
    if (br) { br.setAttribute('opacity', '0.35'); br.setAttribute('rx', '5'); }
    kb.classList.remove('petted'); kb.classList.add('idle');
    koalaState.busy = false;
  }, 1600);
}

function doPokeBelly(x, y) {
  koalaState.busy = true;
  const kb    = document.getElementById('koalaBody');
  const eyeL  = document.getElementById('eyeL');
  const eyeR  = document.getElementById('eyeR');
  const mouth = document.getElementById('koalaMouth');
  const browL = document.getElementById('browL');
  const browR = document.getElementById('browR');
  kb.classList.remove('idle'); kb.classList.add('startled');

  if (eyeL) { eyeL.setAttribute('ry', '5.5'); eyeL.setAttribute('rx', '4.5'); }
  if (eyeR) { eyeR.setAttribute('ry', '5.5'); eyeR.setAttribute('rx', '4.5'); }
  if (mouth) mouth.setAttribute('d', 'M47 50 Q50 55 53 50');
  if (browL) { browL.setAttribute('opacity', '0.6'); browL.setAttribute('y1', '29'); browL.setAttribute('y2', '29.5'); }
  if (browR) { browR.setAttribute('opacity', '0.6'); browR.setAttribute('y1', '29.5'); browR.setAttribute('y2', '29'); }

  spawnEmotionBubble('😮');
  setTimeout(() => {
    for (let i = 0; i < 8; i++) setTimeout(() => spawnGiggleLine(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 30), i * 50);
    spawnEmotionBubble('🤭');
  }, 400);

  setTimeout(() => {
    if (eyeL) { eyeL.setAttribute('ry', '4.5'); eyeL.setAttribute('rx', '3.8'); }
    if (eyeR) { eyeR.setAttribute('ry', '4.5'); eyeR.setAttribute('rx', '3.8'); }
    if (mouth) mouth.setAttribute('d', 'M45 50 Q50 53.5 55 50');
    if (browL) browL.setAttribute('opacity', '0');
    if (browR) browR.setAttribute('opacity', '0');
    kb.classList.remove('startled'); kb.classList.add('idle');
    koalaState.busy = false;
  }, 1500);
}

function doTickleFeet(x, y) {
  koalaState.busy = true;
  const kb    = document.getElementById('koalaBody');
  const eyeL  = document.getElementById('eyeL');
  const eyeR  = document.getElementById('eyeR');
  const mouth = document.getElementById('koalaMouth');
  kb.classList.remove('idle'); kb.classList.add('wiggle');

  if (eyeL) eyeL.setAttribute('ry', '1');
  if (eyeR) eyeR.setAttribute('ry', '1');
  if (mouth) mouth.setAttribute('d', 'M43 49 Q50 57 57 49');

  spawnEmotionBubble('😂');
  for (let i = 0; i < 8; i++) setTimeout(() => spawnGiggleLine(x + (Math.random() - 0.5) * 60, y + (Math.random() - 0.5) * 30), i * 70);
  setTimeout(() => {
    for (let j = 0; j < 5; j++) setTimeout(() => spawnGiggleLine(x + (Math.random() - 0.5) * 50, y + (Math.random() - 0.5) * 20), j * 80);
  }, 600);

  setTimeout(() => {
    if (eyeL) eyeL.setAttribute('ry', '4.5');
    if (eyeR) eyeR.setAttribute('ry', '4.5');
    if (mouth) mouth.setAttribute('d', 'M45 50 Q50 53.5 55 50');
    kb.classList.remove('wiggle'); kb.classList.add('idle');
    koalaState.busy = false;
  }, 1800);
}

// ===== PARTICLE SPAWNERS =====
export function spawnEmotionBubble(emoji) {
  if (!isHomeActive()) return;
  const koala = document.getElementById('koalaSitting');
  if (!koala) return;
  const r  = koala.getBoundingClientRect();
  const eb = document.createElement('div');
  eb.className   = 'emotion-bubble';
  eb.textContent = emoji;
  eb.style.fontSize = '22px';
  eb.style.left  = (r.left + r.width / 2 - 14) + 'px';
  eb.style.top   = (r.top - 16) + 'px';
  document.body.appendChild(eb);
  requestAnimationFrame(() => eb.classList.add('pop'));
  setTimeout(() => eb.remove(), 2200);
}

export function spawnHeart(x, y) {
  if (!isHomeActive()) return;
  const h = document.createElement('div');
  h.className   = 'heart-particle';
  h.textContent = '❤️';
  h.style.left  = x + 'px';
  h.style.top   = y + 'px';
  h.style.setProperty('--hx', (Math.random() - 0.5) * 60 + 'px');
  h.style.setProperty('--hy', (-30 - Math.random() * 40) + 'px');
  document.body.appendChild(h);
  requestAnimationFrame(() => h.classList.add('float'));
  setTimeout(() => h.remove(), 1600);
}

export function spawnGiggleLine(x, y) {
  if (!isHomeActive()) return;
  const g = document.createElement('div');
  g.className = 'giggle-line';
  g.style.left = x + 'px';
  g.style.top  = y + 'px';
  g.style.setProperty('--gx', (Math.random() - 0.5) * 50 + 'px');
  g.style.setProperty('--gy', (Math.random() - 0.5) * 30 + 'px');
  g.style.background = ['#FFD700','#FF9800','#FFC107','#8BC34A'][Math.floor(Math.random() * 4)];
  document.body.appendChild(g);
  requestAnimationFrame(() => g.classList.add('burst'));
  setTimeout(() => g.remove(), 700);
}

// ===== KOALA REACTIONS (shop buy / celebrate) =====
export function koalaReact(type) {
  if (koalaState.busy) return;
  koalaState.busy = true;
  const kb = document.getElementById('koalaBody');
  if (!kb) return;
  kb.classList.remove('idle', 'celebrate', 'react-look');
  void kb.offsetWidth; // force reflow
  kb.classList.add('react-look');
  const emojis = { plant:'🌿', succulent:'🌱', lamp:'✨', frame:'🎨', shelf:'📚', cat:'🐱', fireplace:'🔥', floorplant:'🌿', curtains:'🪟', weather:'🌧', nightlamp:'💡', sidetable:'☕', rug:'😊' };
  spawnEmotionBubble(emojis[type] || '⭐');
  setTimeout(() => { kb.classList.remove('react-look'); kb.classList.add('idle'); koalaState.busy = false; }, 1200);
}

export function celebrate(onComplete) {
  if (koalaState.busy) { if (onComplete) onComplete(); return; }
  koalaState.busy = true;
  const kb = document.getElementById('koalaBody');
  if (!kb) { koalaState.busy = false; if (onComplete) onComplete(); return; }
  kb.classList.remove('idle'); kb.classList.add('celebrate');
  setTimeout(() => {
    kb.classList.remove('celebrate'); kb.classList.add('idle');
    koalaState.busy = false;
    if (onComplete) onComplete();
  }, 4200);
}

// ===== SLEEP STATE =====
export function showSleepState(sleeping) {
  const sit = document.getElementById('koalaSitting');
  const bed = document.getElementById('bedScene');
  if (sleeping) {
    if (sit) { sit.style.opacity = '0'; sit.style.pointerEvents = 'none'; }
    if (bed)  bed.classList.add('active');
  } else {
    if (sit) { sit.style.opacity = '1'; sit.style.pointerEvents = 'auto'; }
    if (bed)  bed.classList.remove('active');
  }
  renderDecor();
}

// ===== DECOR RENDER =====
export function renderDecor() {
  const l = document.getElementById('decorLayer');
  if (!l) return;
  l.innerHTML = '';

  const sleeping = document.getElementById('bedScene')?.classList.contains('active');

  // Rug
  if (state.ownedItems.includes('rug')) {
    const r = document.createElement('div');
    r.className = 'rug-wrap ' + (sleeping ? 'under-bed' : 'under-koala');
    r.innerHTML = '<div class="rug-shadow"></div>' + itemSVG('rug');
    setTimeout(() => r.classList.add('visible'), 100);
    l.appendChild(r);
  }

  // Curtains
  const cl = document.getElementById('curtainLeft');
  const cr = document.getElementById('curtainRight');
  if (cl && cr) {
    cl.classList.toggle('visible', state.ownedItems.includes('curtains'));
    cr.classList.toggle('visible', state.ownedItems.includes('curtains'));
  }

  // Fireplace glow
  if (state.ownedItems.includes('fireplace')) {
    document.getElementById('fireplaceGlow')?.classList.add('on');
  }

  // Lamp glow
  const tod = getToD();
  const nightLampOn  = state.ownedItems.includes('lamp')      && (tod === 'night' || tod === 'evening');
  const extraLampOn  = state.ownedItems.includes('nightlamp') && (tod === 'night' || tod === 'evening');
  document.getElementById('lampGlow')?.classList.toggle('on', nightLampOn || extraLampOn);

  // Room items
  state.ownedItems.forEach(id => {
    if (id === 'rug' || id === 'curtains' || id === 'weather') return;
    const item = SHOP_ITEMS.find(x => x.id === id);
    if (!item || !item.pos) return;
    const el = document.createElement('div');
    el.className = 'room-item';
    el.innerHTML = '<div class="item-shadow"></div>' + itemSVG(item.icon, item.pos.w || 40, item.pos.h || 40);
    el.style.bottom = item.pos.bottom;
    if (item.pos.left)  el.style.left  = item.pos.left;
    if (item.pos.right) el.style.right = item.pos.right;
    setTimeout(() => el.classList.add('visible'), 150);
    l.appendChild(el);
  });
}

// ===== INIT TOUCH/CLICK EVENTS =====
export function initKoalaEvents() {
  const koala = document.getElementById('koalaSitting');
  if (!koala) return;
  koala.addEventListener('click', handleKoalaTap);
  koala.addEventListener('touchend', e => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    handleKoalaTap({ clientX: touch.clientX, clientY: touch.clientY });
  });
}
