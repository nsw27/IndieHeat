/* Indie Heat replaceable audio bank. Sources in docs/AUDIO-CREDITS.md. */
const GameAudio = (() => {
  const effects = {
    uiTap:       ['ui-tap', .22, .09],
    success:     ['success', .43, .19],
    perfect:     ['success', .54, .22, 1.13],
    blockedMove: ['miss', .43, .19],
    count:       ['count-in', .34, .62],
    bell:        ['bell', .62, .23],
    pinSlap:     ['pin-slap', .68, .18],
    strike:     ['strike', .71, .11],
    dropkick:   ['strike', .67, .15, .86],
    clothesline:['strike', .63, .11, 1.12],
    slam:       ['canvas', .84, .29, .91],
    mat:        ['canvas', .59, .20],
    ropes:      ['rope-grab', .49, .18],
    cheer:      ['crowd-pop', .56, .64],
  };
  const tracks = {
    title: ['menu-rock', .19],
    drive: ['menu-rock', .13],
    planner: ['week-planner', .14],
  };
  const source = file => {
    const path = 'assets/audio/'+file+'.ogg';
    return typeof OFFLINE_AUDIO === 'undefined' ? path : OFFLINE_AUDIO[path] || path;
  };
  const pools = new Map(), pending = new Set();
  let music = null, track = '', unlocked = false;
  function prime() {
    if (unlocked) return;
    unlocked = true;
    for (const [file] of Object.values(effects)) {
      if (!pools.has(file)) {
        const player = new Audio();
        player.preload = 'auto';
        player.src = source(file);
        pools.set(file, [player]);
      }
    }
  }
  function cue(name, wait, isAllowed) {
    const entry = effects[name];
    if (!entry || !unlocked) return null;
    const [file, volume, duration, rate=1] = entry;
    if (pools.get(file)?.[0].error) return null;
    const play = () => {
      if (!isAllowed()) return;
      const pool = pools.get(file);
      let player = pool.find(item => item.paused || item.ended);
      if (!player && pool.length < 3) {
        player = new Audio(source(file));
        pool.push(player);
      }
      if (!player) return;
      player.volume = volume;
      player.playbackRate = rate;
      player.currentTime = 0;
      player.play().catch(() => {});
    };
    if (wait > .026) {
      const timer = setTimeout(() => { pending.delete(timer); play(); }, wait * 1000);
      pending.add(timer);
    } else play();
    return duration;
  }
  function stopEffects() {
    for (const timer of pending) clearTimeout(timer);
    pending.clear();
    for (const pool of pools.values()) for (const player of pool) player.pause();
  }
  function soundtrack(next, allowed) {
    if (!unlocked || !allowed || !tracks[next]) {
      music?.pause();
      return;
    }
    if (track !== next) {
      music?.pause();
      track = next;
      const [file, volume] = tracks[next];
      music = new Audio(source(file));
      music.loop = true;
      music.volume = volume;
    }
    if (!music.paused) return;
    music.play().catch(() => {});
  }
  return {prime, cue, stopEffects, soundtrack};
})();
