/* Lens Zzz 的小屋 — Dream Archive interaction layer */
(function(){
'use strict';
if(!document.querySelector('link[data-lens-read-aloud]')){
  const readAloudCSS=document.createElement('link');readAloudCSS.rel='stylesheet';readAloudCSS.href='/Zzz/assets/css/read-aloud.css?v=20261227d';readAloudCSS.dataset.lensReadAloud='1';document.head.appendChild(readAloudCSS);
}
if(!document.querySelector('script[data-lens-read-aloud]')){
  const readAloudJS=document.createElement('script');readAloudJS.src='/Zzz/assets/js/read-aloud.js?v=20261227d';readAloudJS.async=false;readAloudJS.dataset.lensReadAloud='1';document.head.appendChild(readAloudJS);
}
const D = window.SITE_DATA || {posts:[],labels:[],site:{}};
function resolveAssetUrl(src){
  const s=String(src??'').trim();
  if(!s)return '';
  if(/^(?:https?:|data:|blob:|\/\/)/i.test(s))return s;
  let path=s.startsWith('/Zzz/')?s:('/Zzz/'+(s.startsWith('/')?s.slice(1):s));
  if(path.includes(' '))path=path.replace(/ /g,'%20');
  return path;
}
if(Array.isArray(D.posts)){
  D.posts.forEach(p=>{if(p?.cover)p.cover=resolveAssetUrl(p.cover)});
}
const $ = (s,c=document)=>c?c.querySelector(s):null;
const $$ = (s,c=document)=>c?Array.from(c.querySelectorAll(s)):[];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const perf = (() => {
  const saveData = !!navigator.connection?.saveData;
  const cores = navigator.hardwareConcurrency || 4;
  const mem = navigator.deviceMemory || 4;
  const coarse = matchMedia('(pointer: coarse)').matches;
  let tier = 'high';
  if (reduced || saveData) tier = 'reduced';
  else if (cores <= 2 || mem <= 2) tier = 'low';
  else if (coarse || cores <= 4 || mem <= 4) tier = 'medium';
  document.documentElement.dataset.perf = tier;
  return {
    tier,
    saveData,
    setTier(next) {
      if (tier === 'reduced' || tier === next) return;
      tier = next;
      this.tier = next;
      document.documentElement.dataset.perf = next;
    },
    degrade() {
      if (tier === 'high') this.setTier('medium');
      else if (tier === 'medium') this.setTier('low');
    }
  };
})();
const store = {
  get(k,f=null){try{const v=localStorage.getItem('lenszzz:'+k);return v===null?f:JSON.parse(v)}catch(e){return f}},
  set(k,v){try{localStorage.setItem('lenszzz:'+k,JSON.stringify(v))}catch(e){}}
};

/* ---------- Gesture tracking + Mobile Haptics engine ---------- */
let hasUserGesture = false;
const Haptics = (() => {
  let enabled = store.get('haptics', true) !== false;
  const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  const PATTERNS = {
    tick: 8,
    shutter: [9, 16, 6],
    page: 11,
    star: [12, 24, 20],
    unstar: 10,
    chime: [10, 20, 14, 22, 18],
    constellation: [9, 18, 12],
    awake: [14, 22, 22, 28, 30],
    sleep: [14, 22, 10],
    lock: [14, 14],
    zoom: 9,
    copy: [8, 16, 8],
    theme: [11, 18],
    close: 8,
    shake: [16, 28, 18, 28, 22],
    key: 5,
    glitch: [22, 18, 26, 18, 18]
  };
  const lastAt = Object.create(null);

  function tap(kind = 'tick'){
    if(!enabled || !hasUserGesture || !canVibrate() || document.hidden) return false;
    const now = Date.now();
    if(lastAt[kind] && now - lastAt[kind] < 55) return false;
    lastAt[kind] = now;
    try{
      return !!navigator.vibrate(PATTERNS[kind] ?? 8);
    }catch(e){return false;}
  }

  function setEnabled(next){
    enabled = !!next;
    store.set('haptics', enabled);
    if(enabled) tap('lock');
    return enabled;
  }

  return {
    tap,
    isSupported: canVibrate,
    isEnabled: () => enabled,
    setEnabled,
    toggle: () => setEnabled(!enabled)
  };
})();
window.LensHaptics = Haptics;

/* ---------- Tactile Web Audio SFX engine (35mm shutter, paper rustle, star shimmer, optical & harmonic tones) ---------- */
const SFX = (() => {
  let enabled = store.get('sfx', true) !== false;
  let ctx = null, master = null, noiseBuf = null;
  const lastAt = Object.create(null);

  function buildNoise(c){
    const len = Math.floor(c.sampleRate * 0.35);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const ch = buf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0;
    for(let i = 0; i < len; i++){
      const white = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + white * 0.029;
      b1 = 0.985 * b1 + white * 0.032;
      b2 = 0.950 * b2 + white * 0.048;
      ch[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.14) * 0.6));
    }
    return buf;
  }

  function ensureCtx(allowCreate = false){
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if(!Ctx) return null;
    if(!ctx && allowCreate){
      try{
        ctx = new Ctx();
        const comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -16;
        comp.knee.value = 18;
        comp.ratio.value = 4;
        const lpf = ctx.createBiquadFilter();
        lpf.type = 'lowpass';
        lpf.frequency.value = 4600;
        master = ctx.createGain();
        master.gain.value = enabled ? 0.55 : 0;
        master.connect(lpf);
        lpf.connect(comp);
        comp.connect(ctx.destination);
        noiseBuf = buildNoise(ctx);
      }catch(e){ctx = null; master = null;}
    }
    if(ctx && ctx.state === 'suspended' && allowCreate){
      try{ctx.resume().catch(()=>{});}catch(e){}
    }
    return ctx;
  }

  function tone(freq0, freq1, dur, type = 'sine', vol = 0.05, delay = 0){
    if(!ctx || !master || ctx.state !== 'running') return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, freq0), t0);
    if(freq1 && freq1 !== freq0){
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq1), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.012, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  function noise(f0, f1, dur, q = 1.8, vol = 0.04, delay = 0){
    if(!ctx || !master || !noiseBuf || ctx.state !== 'running') return;
    const t0 = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = noiseBuf;
    const filt = ctx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.Q.value = q;
    filt.frequency.setValueAtTime(Math.max(80, f0), t0);
    if(f1 && f1 !== f0) filt.frequency.exponentialRampToValueAtTime(Math.max(80, f1), t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t0 + Math.min(0.014, dur * 0.28));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filt);
    filt.connect(g);
    g.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.02);
  }

  function play(kind, opts){
    if(!opts?.noHaptic) Haptics.tap(kind);
    if(!enabled) return;
    const now = Date.now();
    if(lastAt[kind] && now - lastAt[kind] < 42) return;
    lastAt[kind] = now;
    const c = ensureCtx(true);
    if(!c || c.state !== 'running') return;
    try{
      switch(kind){
        case 'shutter':
          noise(2100, 950, 0.032, 2.4, 0.058, 0);
          tone(135, 58, 0.038, 'triangle', 0.055, 0);
          noise(1400, 720, 0.022, 2.0, 0.032, 0.024);
          break;
        case 'tick':
          tone(640, 290, 0.024, 'triangle', 0.036, 0);
          break;
        case 'page':
          noise(980, 390, 0.115, 1.3, 0.038, 0);
          tone(280, 420, 0.09, 'sine', 0.02, 0.01);
          break;
        case 'star':
          tone(987.77, 1046.5, 0.16, 'sine', 0.044, 0);
          tone(1567.98, 1567.98, 0.22, 'sine', 0.032, 0.055);
          break;
        case 'unstar':
          tone(783.99, 523.25, 0.12, 'sine', 0.03, 0);
          break;
        case 'chime':
          tone(523.25, 523.25, 0.26, 'sine', 0.034, 0);
          tone(659.25, 659.25, 0.28, 'sine', 0.028, 0.045);
          tone(783.99, 783.99, 0.34, 'sine', 0.024, 0.095);
          break;
        case 'constellation':
          tone(880, 1174.66, 0.15, 'sine', 0.032, 0);
          break;
        case 'awake':
          tone(220, 329.63, 0.34, 'sine', 0.038, 0);
          tone(440, 659.25, 0.42, 'sine', 0.026, 0.045);
          tone(880, 880, 0.32, 'triangle', 0.014, 0.1);
          break;
        case 'sleep':
          tone(440, 246.94, 0.28, 'sine', 0.032, 0);
          tone(293.66, 196, 0.3, 'sine', 0.022, 0.04);
          break;
        case 'lock':
          noise(1900, 1200, 0.018, 3.0, 0.03, 0);
          tone(480, 740, 0.055, 'triangle', 0.034, 0);
          break;
        case 'zoom':
          noise(1300, 2200, 0.045, 2.2, 0.022, 0);
          tone(520, 790, 0.075, 'sine', 0.026, 0);
          break;
        case 'copy':
          tone(880, 880, 0.075, 'sine', 0.028, 0);
          tone(1318.51, 1318.51, 0.12, 'sine', 0.026, 0.055);
          break;
        case 'theme':
          noise(1100, 520, 0.04, 1.8, 0.026, 0);
          tone(340, 560, 0.07, 'triangle', 0.03, 0);
          break;
        case 'close':
          noise(860, 320, 0.075, 1.2, 0.022, 0);
          tone(440, 260, 0.08, 'sine', 0.02, 0);
          break;
        case 'shake':
          tone(659.25, 783.99, 0.18, 'sine', 0.032, 0);
          tone(987.77, 1174.66, 0.22, 'sine', 0.028, 0.05);
          tone(1318.51, 1567.98, 0.26, 'sine', 0.024, 0.105);
          break;
        case 'key':
          tone(760, 1040, 0.03, 'square', 0.016, 0);
          break;
        case 'glitch':
          noise(2400, 620, 0.09, 3.2, 0.042, 0);
          tone(190, 92, 0.085, 'sawtooth', 0.022, 0.008);
          break;
        default:
          tone(520, 360, 0.025, 'sine', 0.03, 0);
      }
    }catch(e){}
  }

  function unlock(){
    hasUserGesture = true;
    const c = ensureCtx(true);
    if(c && master && c.state === 'running'){
      master.gain.setTargetAtTime(enabled ? 0.55 : 0, c.currentTime, 0.02);
    }
    return c;
  }

  function setEnabled(next){
    enabled = !!next;
    store.set('sfx', enabled);
    if(ctx && master){
      try{master.gain.setTargetAtTime(enabled ? 0.55 : 0, ctx.currentTime, 0.02);}catch(e){}
    }
    if(enabled) play('tick', { noHaptic: true });
    return enabled;
  }

  return {
    play,
    unlock,
    isEnabled: () => enabled,
    setEnabled,
    toggle: () => setEnabled(!enabled)
  };
})();
window.LensSFX = SFX;

(() => {
  const armGesture = () => {
    hasUserGesture = true;
    if(SFX.isEnabled()) SFX.unlock();
  };
  try{
    addEventListener('pointerdown', armGesture, { once: true, passive: true });
    addEventListener('keydown', armGesture, { once: true, passive: true });
  }catch(e){}
})();

/* ---------- Mobile Gyroscope & Accelerometer Sensor Engine (iOS 13+ permission-safe, landscape-aware, battery-light) ---------- */
const Sensors = (() => {
  const hasOrientation = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
  const hasMotion = typeof window !== 'undefined' && 'DeviceMotionEvent' in window;
  const needsPermission = typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function';
  const motionNeedsPermission = typeof DeviceMotionEvent !== 'undefined' && typeof DeviceMotionEvent.requestPermission === 'function';
  const isTouchLike = matchMedia('(pointer: coarse)').matches || (typeof navigator !== 'undefined' && (navigator.maxTouchPoints || 0) > 0);
  const supported = hasOrientation || hasMotion;

  let enabled = store.get('gyro', true) !== false;
  let active = false;
  let live = false;
  let permissionState = needsPermission ? 'prompt' : 'auto';
  let rawBeta = null, rawGamma = null;
  let baseBeta = null, baseGamma = null;
  let tx = 0, ty = 0, raf = 0;
  let lastShakeAt = 0, shakePeaks = 0, lastPeakAt = 0;
  const subs = new Set();
  const uiSyncers = new Set();

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const deadzone = (v, dz = 0.028) => Math.abs(v) < dz ? 0 : (v - Math.sign(v) * dz) / (1 - dz);

  function getScreenAngle(){
    try{
      const a = screen?.orientation?.angle ?? (typeof window.orientation === 'number' ? window.orientation : 0);
      return ((a % 360) + 360) % 360;
    }catch(e){return 0;}
  }

  function writeCssVars(vx, vy){
    const root = document.documentElement;
    if(!root?.style) return;
    if(!live || !active || !enabled || reduced){
      root.style.setProperty('--gyro-x', '0');
      root.style.setProperty('--gyro-y', '0');
      root.style.setProperty('--gyro-px', '0px');
      root.style.setProperty('--gyro-py', '0px');
      root.style.setProperty('--gyro-deg-x', '0deg');
      root.style.setProperty('--gyro-deg-y', '0deg');
      return;
    }
    root.style.setProperty('--gyro-x', vx.toFixed(4));
    root.style.setProperty('--gyro-y', vy.toFixed(4));
    root.style.setProperty('--gyro-px', (vx * 16).toFixed(1) + 'px');
    root.style.setProperty('--gyro-py', (vy * 12).toFixed(1) + 'px');
    root.style.setProperty('--gyro-deg-x', (-vy * 9.5).toFixed(2) + 'deg');
    root.style.setProperty('--gyro-deg-y', (vx * 9.5).toFixed(2) + 'deg');
  }

  function notify(){
    raf = 0;
    writeCssVars(tx, ty);
    const snap = { x: tx, y: ty, live: live && active && enabled };
    subs.forEach(fn => {
      try{ fn(snap); }catch(e){}
    });
  }

  function scheduleNotify(){
    if(!raf && !document.hidden) raf = requestAnimationFrame(notify);
  }

  function onOrientation(e){
    if(!enabled || reduced || document.hidden) return;
    const beta = e?.beta, gamma = e?.gamma;
    if(typeof beta !== 'number' || typeof gamma !== 'number' || !Number.isFinite(beta) || !Number.isFinite(gamma)) return;
    rawBeta = beta;
    rawGamma = gamma;
    if(!live){
      live = true;
      baseBeta = beta;
      baseGamma = gamma;
      document.documentElement.dataset.gyro = 'live';
      syncAllUI();
    }
    if(baseBeta === null) baseBeta = beta;
    if(baseGamma === null) baseGamma = gamma;

    // Wrap beta & gamma discontinuities around +-180, keep differences smooth
    let dBeta = beta - baseBeta;
    let dGamma = gamma - baseGamma;
    if(dBeta > 180) dBeta -= 360;
    else if(dBeta < -180) dBeta += 360;
    if(dGamma > 180) dGamma -= 360;
    else if(dGamma < -180) dGamma += 360;

    const ang = getScreenAngle();
    let rx = dGamma, ry = dBeta;
    if(ang === 90){ rx = dBeta; ry = -dGamma; }
    else if(ang === 270){ rx = -dBeta; ry = dGamma; }
    else if(ang === 180){ rx = -dGamma; ry = -dBeta; }

    const nx = deadzone(clamp(rx / 28, -1, 1));
    const ny = deadzone(clamp(ry / 28, -1, 1));
    const prevX = tx, prevY = ty;
    tx += (nx - tx) * 0.24;
    ty += (ny - ty) * 0.24;
    if(Math.abs(tx) < 0.002 && nx === 0) tx = 0;
    if(Math.abs(ty) < 0.002 && ny === 0) ty = 0;
    if(Math.abs(tx - prevX) > 0.0015 || Math.abs(ty - prevY) > 0.0015){
      scheduleNotify();
    }
  }

  function triggerShakeAction(){
    if(reduced || document.hidden) return;
    const blocking = !!($('#content-warning.open') || $('#world-mg-overlay.open') || $('#command-palette.open') || $('#side-drawer.open') || $('.image-lightbox.open') || $('#egg-overlay.open'));
    if(blocking) return;
    const activeTag = document.activeElement?.tagName;
    if(activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

    if(($('#world-specimen-modal.open') || $('.world-gallery-all')) && window.LensWorlds?.randomSpecimen){
      SFX.play('shake');
      window.LensWorlds.randomSpecimen();
      toast('晃动了标本匣 · 随机抽取一件馆藏 ✦', 2000);
      return;
    }

    const starfield = $('#archive-starfield');
    if(starfield && !starfield.hidden && typeof window.LensStarJumpRandom === 'function'){
      SFX.play('shake');
      window.LensStarJumpRandom();
      return;
    }

    if($('.post-page')){
      SFX.play('shake');
      window.burst?.(innerWidth / 2, innerHeight * 0.42);
      toast('摇落了一捧夜色星尘 ✦（正在阅读，不会打断页面）', 2200);
      return;
    }

    if($('#lost-signal-canvas')){
      SFX.play('shake');
      window.burst?.(innerWidth / 2, innerHeight * 0.42);
      toast('晃动信号源 · 星尘已重新校准 ✦', 2000);
      return;
    }

    SFX.play('shake');
    window.burst?.(innerWidth / 2, innerHeight * 0.42);
    toast('晃了晃记忆瓶 · 随机拾取一片梦 ✦', 2000);
    if(typeof window.LensRandomPost === 'function'){
      setTimeout(() => window.LensRandomPost(), 260);
    }
  }

  function onMotion(e){
    if(!enabled || reduced || document.hidden) return;
    const acc = e?.acceleration;
    let mag = 0;
    if(acc && Number.isFinite(acc.x) && Number.isFinite(acc.y) && Number.isFinite(acc.z)){
      mag = Math.hypot(acc.x, acc.y, acc.z);
      if(mag < 17.5) return;
    }else{
      const ag = e?.accelerationIncludingGravity;
      if(!ag || !Number.isFinite(ag.x) || !Number.isFinite(ag.y) || !Number.isFinite(ag.z)) return;
      mag = Math.abs(Math.hypot(ag.x, ag.y, ag.z) - 9.81);
      if(mag < 15.5) return;
    }
    const now = Date.now();
    if(now - lastShakeAt < 2600) return;
    if(now - lastPeakAt > 480) shakePeaks = 1;
    else if(now - lastPeakAt >= 90) shakePeaks++;
    lastPeakAt = now;
    if(shakePeaks >= 2){
      shakePeaks = 0;
      lastShakeAt = now;
      triggerShakeAction();
    }
  }

  function attachListeners(){
    if(active || !supported || reduced) return;
    active = true;
    try{
      if(hasOrientation) addEventListener('deviceorientation', onOrientation, { passive: true });
      if(hasMotion) addEventListener('devicemotion', onMotion, { passive: true });
    }catch(e){}
    document.documentElement.dataset.gyro = live ? 'live' : 'armed';
    syncAllUI();
  }

  function detachListeners(){
    if(!active) return;
    active = false;
    cancelAnimationFrame(raf); raf = 0;
    try{
      if(hasOrientation) removeEventListener('deviceorientation', onOrientation);
      if(hasMotion) removeEventListener('devicemotion', onMotion);
    }catch(e){}
    tx = 0; ty = 0;
    writeCssVars(0, 0);
    subs.forEach(fn => { try{ fn({ x: 0, y: 0, live: false }); }catch(e){} });
    document.documentElement.dataset.gyro = 'off';
    syncAllUI();
  }

  function syncAllUI(){
    uiSyncers.forEach(fn => { try{ fn(); }catch(e){} });
  }

  function calibrate(){
    if(rawBeta !== null && rawGamma !== null){
      baseBeta = rawBeta;
      baseGamma = rawGamma;
      tx = 0; ty = 0;
      scheduleNotify();
      return true;
    }
    return false;
  }

  async function requestAndEnable(){
    if(!supported) return { ok: false, reason: 'unsupported' };
    if(reduced) return { ok: false, reason: 'reduced' };
    if(needsPermission || motionNeedsPermission){
      try{
        const reqs = [];
        if(needsPermission) reqs.push(DeviceOrientationEvent.requestPermission());
        if(motionNeedsPermission) reqs.push(DeviceMotionEvent.requestPermission());
        const res = await Promise.allSettled(reqs);
        const granted = res.some(r => r.status === 'fulfilled' && r.value === 'granted');
        if(!granted){
          permissionState = 'denied';
          enabled = false;
          store.set('gyro', false);
          detachListeners();
          return { ok: false, reason: 'denied' };
        }
        permissionState = 'granted';
      }catch(e){
        permissionState = 'denied';
        return { ok: false, reason: 'error' };
      }
    }
    enabled = true;
    store.set('gyro', true);
    attachListeners();
    calibrate();
    return { ok: true, live };
  }

  function setEnabled(next){
    enabled = !!next;
    store.set('gyro', enabled);
    if(!enabled){
      detachListeners();
      return false;
    }
    if(needsPermission && permissionState !== 'granted'){
      requestAndEnable();
      return enabled;
    }
    attachListeners();
    calibrate();
    return true;
  }

  function subscribe(fn){
    if(typeof fn !== 'function') return () => {};
    subs.add(fn);
    if(live && active && enabled) fn({ x: tx, y: ty, live: true });
    return () => subs.delete(fn);
  }

  function onStateChange(fn){
    if(typeof fn !== 'function') return () => {};
    uiSyncers.add(fn);
    fn();
    return () => uiSyncers.delete(fn);
  }

  // Auto-arm quietly on Android / non-permission touch devices when user hasn't turned gyro off
  if(supported && !needsPermission && !reduced && enabled && isTouchLike){
    attachListeners();
  }

  try{
    addEventListener('orientationchange', () => {
      if(rawBeta !== null && rawGamma !== null) calibrate();
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if(document.hidden){
        cancelAnimationFrame(raf); raf = 0;
      }else if(enabled && active && live){
        calibrate();
      }
    }, { passive: true });
  }catch(e){}

  return {
    isSupported: () => supported,
    isTouchLike: () => isTouchLike,
    needsPermission: () => needsPermission || motionNeedsPermission,
    getPermissionState: () => permissionState,
    isEnabled: () => enabled,
    isActive: () => active,
    isLive: () => live,
    getTilt: () => ({ x: tx, y: ty, live: live && active && enabled }),
    calibrate,
    requestAndEnable,
    setEnabled,
    subscribe,
    onStateChange,
    syncAllUI
  };
})();
window.LensSensors = Sensors;

/* ---------- Cold-boot Dream Aperture Entrance, Full-Page Image Preloader & Homepage Choreography ---------- */
const HERO_SLIDES=[
  {src:'/Zzz/assets/covers/fallen-star-and-snake.webp',title:'陨落的星与蛇',num:'№ 41',mood:'老鸦月门',url:'/Zzz/posts/2026/12/fallen-star-and-snake/',pos:'center 48%'},
  {src:'/Zzz/assets/images/AVvXsEibQUEbUeKWao5iu2HnTxmKQmeLwniAZQC8-AunHyRN-K-cc0d65a3.webp',title:'头发',num:'№ 40',mood:'梦角线团',url:'/Zzz/posts/2026/11/blog-post_18/',pos:'center 45%'},
  {src:'/Zzz/assets/images/AVvXsEg8CG1OCsN_vm1sqi0UeJCg3A0H5ZAgx37rvlSirx4mjm-6956e618.webp',title:'鱼儿不需要做梦',num:'№ 12',mood:'晚霞空海',url:'/Zzz/posts/2025/11/blog-post_23/',pos:'center 40%'},
  {src:'/Zzz/assets/images/AVvXsEh3NHrHIZlV46XrrlyHod4vEJQmKey6vaSyNJEYB7rfom-ec01e754.webp',title:'冬日的萤火虫',num:'№ 17',mood:'冰湖微光',url:'/Zzz/posts/2025/12/blog-post_29/',pos:'center 62%'},
  {src:'/Zzz/assets/imported/5c3eal/images/Scattered thoughts and reflections on death_0.webp',title:'对死亡的杂乱想法与思考',num:'№ 03',mood:'静夜月海',url:'/Zzz/posts/2025/03/26/death-thoughts/',pos:'center 55%'},
  {src:'/Zzz/assets/imported/5c3eal/images/Tears of the Moon.webp',title:'月之泪',num:'№ 09',mood:'天穹悬梯',url:'/Zzz/posts/2025/06/17/tears-of-the-moon/',pos:'center 24%'},
  {src:'/Zzz/assets/imported/5c3eal/images/The Song of the Cat and the Bird.webp',title:'猫与鸟之歌',num:'№ 08',mood:'雪夜高塔',url:'/Zzz/posts/2025/04/28/cat-and-bird-song/',pos:'center 36%'},
  {src:'/Zzz/assets/imported/5c3eal/images/To Kara A Love Letter.webp',title:'至卡拉的情书',num:'№ 06',mood:'寒峰星雪',url:'/Zzz/posts/2025/04/04/letter-to-kara/',pos:'center 38%'},
  {src:'/Zzz/assets/images/AVvXsEj8ks6xFT-cPlVj3OcSzFWd-VqQqoXUBvDJzeX2-773YH-697b70ff.webp',title:'不要在雪地里种天线',num:'№ 16',mood:'雪原信号',url:'/Zzz/posts/2025/12/blog-post/',pos:'center 48%'},
  {src:'/Zzz/assets/images/AVvXsEg3tOofAOPWDQhV6OxQHKYV_7RZ3HyMbxMGD7qyBHh2Lq-d9d9291e.webp',title:'第4频道',num:'№ 38',mood:'雪花荧光',url:'/Zzz/posts/2026/09/4/',pos:'center 56%'},
  {src:'/Zzz/assets/images/AVvXsEhEyog1dLmVc-9ajvWhVO8UD76oO-1r-3H3bgZKHlRT5e-d7cc8186.webp',title:'一起玩捉迷藏吧',num:'№ 32',mood:'滴答旧钟',url:'/Zzz/posts/2026/07/blog-post/',pos:'center 45%'}
];

const decodedImageCache=new Map();
function normalizeImgKey(src){
  const resolved=resolveAssetUrl(src);
  if(!resolved||resolved.startsWith('data:'))return '';
  try{return new URL(resolved,location.href).href}
  catch(e){return resolved}
}
function rememberDecodedImage(key,imgObj){
  if(!key||decodedImageCache.has(key))return;
  if(decodedImageCache.size>=160){
    const firstKey=decodedImageCache.keys().next().value;
    if(firstKey)decodedImageCache.delete(firstKey);
  }
  decodedImageCache.set(key,imgObj||true);
}
function isImageReadyInDom(key,root=document){
  if(!key)return true;
  if(decodedImageCache.has(key))return true;
  const imgs=$$('img[src]',root);
  for(const el of imgs){
    if(normalizeImgKey(el.getAttribute('src'))===key&&el.complete&&el.naturalWidth>0){
      rememberDecodedImage(key,el);
      return true;
    }
  }
  return false;
}
function collectPageImageUrls(root=document,opts={}){
  const {isHome=false,isWorld=false,extraUrls=[],flipEager=false,criticalOnly=false}=opts;
  const seen=new Set(),out=[];
  const push=(raw)=>{
    const k=normalizeImgKey(raw);
    if(!k||seen.has(k))return;
    seen.add(k);out.push(k);
  };
  const scope=(root&&root.querySelectorAll)?root:document;
  const critical=['.hero-bg img','.post-hero-img img','.world-page-hero img','.world-overview-frame img'];
  critical.forEach(sel=>{
    const el=$(sel,scope);
    if(!el)return;
    if(flipEager){el.loading='eager';el.decoding='async';el.setAttribute('fetchpriority','high')}
    push(el.getAttribute('src'));
  });
  if(isHome&&!out.length&&HERO_SLIDES[0])push(HERO_SLIDES[0].src);
  if(criticalOnly)return out;
  $$('img[src]',scope).forEach(el=>push(el.getAttribute('src')));
  if(isHome)HERO_SLIDES.forEach(s=>push(s.src));
  if(isWorld&&Array.isArray(extraUrls))extraUrls.forEach(push);
  return out;
}
function preloadImagesInBackground(urls=[],root=document,signal){
  const pending=urls.filter(u=>!isImageReadyInDom(u,root));
  if(!pending.length||navigator.connection?.saveData)return;
  const run=()=>{if(!signal?.aborted)preloadImagesWithProgress(pending,{root,concurrency:2,perImageTimeout:3500,totalTimeout:20000,signal})};
  if(typeof requestIdleCallback==='function')requestIdleCallback(run,{timeout:1500});
  else setTimeout(run,400);
}
function preloadImagesWithProgress(urls=[],opts={}){
  const {root=document,onProgress,concurrency=6,perImageTimeout=15000,totalTimeout=32000,signal}=opts;
  const list=[];
  const seen=new Set();
  for(const u of urls){
    const k=normalizeImgKey(u);
    if(k&&!seen.has(k)){seen.add(k);list.push(k)}
  }
  const total=list.length;
  if(!total||typeof Image!=='function'){
    onProgress?.({loaded:total,total,failed:0,cached:total,url:''});
    return Promise.resolve({total,loaded:total,failed:0,cached:total});
  }
  const pending=[];
  let cached=0;
  for(const k of list){
    if(isImageReadyInDom(k,root))cached++;
    else pending.push(k);
  }
  let completed=cached,failed=0;
  onProgress?.({loaded:completed,total,failed,cached,url:''});
  if(!pending.length){
    return Promise.resolve({total,loaded:total,failed:0,cached});
  }
  return new Promise(resolve=>{
    let settled=false,idx=0;
    const finish=()=>{
      if(settled)return;
      settled=true;
      clearTimeout(overallTimer);
      signal?.removeEventListener?.('abort',onAbort);
      resolve({total,loaded:completed,failed,cached});
    };
    const onAbort=()=>finish();
    signal?.addEventListener?.('abort',onAbort,{once:true});
    if(signal?.aborted){finish();return}
    const overallTimer=setTimeout(()=>{
      completed=total;
      onProgress?.({loaded:completed,total,failed,cached,url:''});
      finish();
    },totalTimeout);
    const loadOne=(url)=>new Promise(res=>{
      let done=false,tId=0;
      const fin=(ok,im)=>{
        if(done)return;
        done=true;
        clearTimeout(tId);
        if(ok)rememberDecodedImage(url,im);
        if(settled){res();return}
        if(!ok)failed++;
        completed=Math.min(total,completed+1);
        onProgress?.({loaded:completed,total,failed,cached,url});
        res();
      };
      if(settled||signal?.aborted){fin(false,null);return}
      const im=new Image();
      im.decoding='async';
      const handleLoad=()=>{
        if(typeof im.decode==='function'){
          im.decode().catch(()=>{}).finally(()=>fin(true,im));
        }else fin(true,im);
      };
      im.onload=handleLoad;
      im.onerror=()=>fin(false,null);
      tId=setTimeout(()=>fin(false,null),perImageTimeout);
      im.src=url;
      if(im.complete&&im.naturalWidth>0)handleLoad();
    });
    const workerCount=Math.min(concurrency,pending.length);
    let active=workerCount;
    const next=()=>{
      if(settled||signal?.aborted||idx>=pending.length){
        active--;
        if(active<=0)finish();
        return;
      }
      const u=pending[idx++];
      loadOne(u).then(next);
    };
    for(let i=0;i<workerCount;i++)next();
  });
}

let worldsLoadPromise=null;
function ensureWorldsLoaded(){
  if(window.LensWorlds)return Promise.resolve(window.LensWorlds);
  if(!worldsLoadPromise){
    worldsLoadPromise=fetch('/Zzz/assets/js/worlds.js?v=20261227b').then(r=>{
      if(!r.ok)throw new Error('worlds '+r.status);
      return r.text();
    }).then(code=>{
      const s=document.createElement('script');
      s.textContent=code;
      document.head.appendChild(s);
      if(!window.LensWorlds)try{(0,eval)(code)}catch(e){}
      return window.LensWorlds||null;
    }).catch(()=>{worldsLoadPromise=null;return null});
  }
  return worldsLoadPromise;
}

let bootTimer=0,bootSplitTimer=0,bootDismissHandler=null,bootCanvasStop=null,bootAbortController=null;
function dismissBootCurtain(){
  if(typeof bootDismissHandler==='function')bootDismissHandler();
}
function runSiteBoot(forceReplay=false){
  const root=document.documentElement;
  if(!root)return;
  if(window.__lensBootSafety){clearTimeout(window.__lensBootSafety);window.__lensBootSafety=0}
  bootAbortController?.abort();
  bootAbortController=typeof AbortController==='function'?new AbortController():null;
  const bootSig=bootAbortController?.signal;

  const isHome=!!document.body?.classList.contains('home-view');
  const isWorld=!!document.body?.classList.contains('world-view');
  let alreadyBooted=false;
  try{alreadyBooted=sessionStorage.getItem('lenszzz:booted')==='1'}catch(e){}
  const quick=!forceReplay&&alreadyBooted;

  const createCurtain=()=>{
    let curtain=$('#site-boot-loader');
    if(!curtain&&document.body){
      curtain=document.createElement('div');
      curtain.id='site-boot-loader';
      curtain.className='boot-curtain';
      curtain.setAttribute('aria-hidden','true');
      curtain.innerHTML=`
        <canvas class="boot-canvas" id="boot-canvas" aria-hidden="true"></canvas>
        <div class="boot-blade boot-blade-top"></div>
        <div class="boot-blade boot-blade-bot"></div>
        <div class="boot-seam" aria-hidden="true"></div>
        <div class="boot-core">
          <div class="boot-seal">
            <svg viewBox="0 0 180 180" aria-hidden="true">
              <circle class="boot-ring-outer" cx="90" cy="90" r="76"/>
              <circle class="boot-ring-mid" cx="90" cy="90" r="62"/>
              <circle class="boot-ring-inner" cx="90" cy="90" r="46"/>
              <g class="boot-ticks">
                <line x1="90" y1="6" x2="90" y2="16"/>
                <line x1="90" y1="164" x2="90" y2="174"/>
                <line x1="6" y1="90" x2="16" y2="90"/>
                <line x1="164" y1="90" x2="174" y2="90"/>
              </g>
            </svg>
            <span class="boot-z">Z</span>
          </div>
          <span class="boot-kicker">DREAM ARCHIVE // EST. 2021</span>
          <p class="boot-motto"><span>梦的碎片，</span><em>散落在尘世间</em></p>
          <div class="boot-rail"><i id="boot-rail-bar"></i></div>
          <div class="boot-meta"><span id="boot-frame">IMG 00 / --</span><span id="boot-pct">000%</span></div>
          <p class="boot-status-note" id="boot-status-note">正在载入首屏图像，点任意处可进入</p>
          <button type="button" class="boot-skip" id="boot-skip">跳过等待直接进入 ↗</button>
        </div>
      `;
      document.body.prepend(curtain);
    }
    return curtain;
  };

  const startCurtainWithUrls=(urls)=>{
    if(bootSig?.aborted)return;
    const pendingInitial=urls.filter(u=>!isImageReadyInDom(u,document)).length;
    if(!isHome&&!forceReplay&&pendingInitial===0){
      delete root.dataset.boot;
      delete root.dataset.bootMode;
      return;
    }
    if(quick)root.dataset.bootMode='quick';
    else delete root.dataset.bootMode;

    const curtain=createCurtain();
    if(!curtain)return;
    clearTimeout(bootTimer);clearTimeout(bootSplitTimer);
    bootCanvasStop?.();bootCanvasStop=null;
    root.dataset.boot='loading';

    const bar=$('#boot-rail-bar',curtain),pctEl=$('#boot-pct',curtain),frameEl=$('#boot-frame',curtain),noteEl=$('#boot-status-note',curtain);
    const total=urls.length;
    const setBootProgress=(p,doneCount=0,totalCount=total)=>{
      const clamped=Math.max(0.04,Math.min(1,p));
      curtain.style.setProperty('--boot-p',clamped.toFixed(3));
      if(bar)bar.style.transform=`scaleX(${clamped.toFixed(3)})`;
      if(pctEl)pctEl.textContent=String(Math.round(clamped*100)).padStart(3,'0')+'%';
      if(frameEl){
        if(totalCount>0){
          const padW=Math.max(2,String(totalCount).length);
          frameEl.textContent=`IMG ${String(doneCount).padStart(padW,'0')} / ${String(totalCount).padStart(padW,'0')}`;
        }else{
          frameEl.textContent=`SEQ ${String(Math.round(clamped*24)).padStart(2,'0')} / 24`;
        }
      }
      if(noteEl){
        if(totalCount>0&&doneCount>=totalCount)noteEl.textContent='首屏图像已就绪 ✦';
        else if(totalCount>0)noteEl.textContent=`正在载入首屏图像 (${doneCount}/${totalCount})，点任意处可进入`;
        else noteEl.textContent='点任意处即可进入';
      }
    };

    const canvas=$('#boot-canvas',curtain);
    if(canvas&&!reduced&&perf.tier!=='low'){
      const ctx=canvas.getContext('2d');
      if(ctx){
        let w=0,h=0,raf=0;
        const dpr=Math.min(devicePixelRatio||1,1.5);
        const resize=()=>{
          w=canvas.width=Math.max(1,Math.floor(innerWidth*dpr));
          h=canvas.height=Math.max(1,Math.floor(innerHeight*dpr));
          canvas.style.width=innerWidth+'px';canvas.style.height=innerHeight+'px';
        };
        resize();
        const motes=Array.from({length:44},(_,idx)=>({
          ang:idx/44*Math.PI*2+Math.random()*.4,
          dist:(.14+Math.random()*.46)*Math.max(w,h),
          sp:.6+Math.random()*1.4,
          sz:(1.1+Math.random()*2.1)*dpr,
          azure:idx%5===0,
          a:.3+.55*Math.random()
        }));
        const draw=(ts)=>{
          if(root.dataset.boot!=='loading'){raf=0;return}
          ctx.clearRect(0,0,w,h);
          const cx=w/2,cy=h/2,t=ts*.001;
          motes.forEach(m=>{
            m.ang+=.0022*m.sp;
            m.dist=Math.max(24*dpr,m.dist-.45*dpr*m.sp);
            if(m.dist<=28*dpr)m.dist=(.26+Math.random()*.3)*Math.max(w,h);
            const x=cx+Math.cos(m.ang)*m.dist;
            const y=cy+Math.sin(m.ang)*m.dist*.68;
            ctx.beginPath();
            ctx.arc(x,y,m.sz,0,6.2832);
            ctx.fillStyle=m.azure
              ?`rgba(127,210,226,${(m.a*(.5+.4*Math.sin(t*2+m.ang))).toFixed(2)})`
              :`rgba(225,173,98,${(m.a*(.55+.4*Math.sin(t*2.4+m.ang))).toFixed(2)})`;
            ctx.fill();
          });
          raf=requestAnimationFrame(draw);
        };
        raf=requestAnimationFrame(draw);
        bootCanvasStop=()=>{cancelAnimationFrame(raf);ctx.clearRect(0,0,w,h)};
      }
    }

    let finished=false;
    const onCurtainClick=()=>finishBoot();
    const finishBoot=()=>{
      if(finished||bootSig?.aborted)return;
      finished=true;
      clearTimeout(bootTimer);
      curtain.removeEventListener('click',onCurtainClick);
      $('#boot-skip',curtain)?.removeEventListener('click',finishBoot);
      bootDismissHandler=null;
      try{sessionStorage.setItem('lenszzz:booted','1')}catch(e){}
      setBootProgress(1,total,total);
      bootCanvasStop?.();bootCanvasStop=null;
      if(reduced){
        root.dataset.boot='entered';
        delete root.dataset.bootMode;
        if(document.body?.classList.contains('home-view'))mountHomeEntrance($('#main')||document,false);
        return;
      }
      root.dataset.boot='splitting';
      SFX.play('chime');
      if(document.body?.classList.contains('home-view'))mountHomeEntrance($('#main')||document,false);
      bootSplitTimer=setTimeout(()=>{
        if(root.dataset.boot==='splitting')root.dataset.boot='entered';
        delete root.dataset.bootMode;
      },quick?420:720);
    };
    bootDismissHandler=finishBoot;
    curtain.addEventListener('click',onCurtainClick);
    $('#boot-skip',curtain)?.addEventListener('click',finishBoot,{once:true});

    const minHold=pendingInitial===0?(reduced?40:(quick?120:320)):(reduced?60:160);
    const preloadPromise=preloadImagesWithProgress(urls,{
      root:document,concurrency:2,perImageTimeout:1800,totalTimeout:2200,signal:bootSig,
      onProgress:({loaded,total:t})=>{
        if(finished||bootSig?.aborted)return;
        const p=t>0?(loaded/t):1;
        setBootProgress(p,loaded,t);
      }
    });
    const fontsReady=Promise.race([
      document.fonts?.ready?.catch?.(()=>{})||Promise.resolve(),
      new Promise(r=>setTimeout(r,450))
    ]);
    const minHoldPromise=new Promise(r=>setTimeout(r,minHold));
    Promise.all([preloadPromise,fontsReady,minHoldPromise]).then(finishBoot);
    bootTimer=setTimeout(finishBoot,2400);
  };

  if(isWorld&&!window.LensWorlds&&!forceReplay){
    const urls=collectPageImageUrls(document,{isHome:false,isWorld:true,criticalOnly:true,flipEager:true});
    if(urls.length)startCurtainWithUrls(urls);
    else{delete root.dataset.boot;delete root.dataset.bootMode}
    ensureWorldsLoaded().then(()=>{
      if(bootSig?.aborted)return;
      const all=collectPageImageUrls(document,{isHome:false,isWorld:true,extraUrls:window.LensWorlds?.getCatalogUrls?.()||[]});
      preloadImagesInBackground(all.filter(u=>!urls.includes(u)),document,bootSig);
    });
    return;
  }
  const opts={isHome,isWorld,extraUrls:isWorld?(window.LensWorlds?.getCatalogUrls?.()||[]):[]};
  const urls=collectPageImageUrls(document,{...opts,criticalOnly:true,flipEager:true});
  startCurtainWithUrls(urls);
  const all=collectPageImageUrls(document,opts);
  preloadImagesInBackground(all.filter(u=>!urls.includes(u)),document,bootSig);
}

function shuffleCopy(arr){
  const a=arr.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
let heroSlideTimer=0,heroCarouselGen=0,heroVisCleanup=null;
function stopHeroCarousel(){
  clearInterval(heroSlideTimer);heroSlideTimer=0;
  heroVisCleanup?.();heroVisCleanup=null;
  heroCarouselGen++;
}
function mountHeroCarousel(root=document){
  stopHeroCarousel();
  const hero=$('.hero',root);
  if(!hero||hero.dataset.carouselBound==='1')return;
  const bg=$('.hero-bg',hero),content=$('.hero-content',hero);
  if(!bg||!content)return;
  hero.dataset.carouselBound='1';
  const gen=heroCarouselGen;
  const SLIDE_MS=6800;
  const initialSrc=$('img',bg)?.getAttribute('src')||HERO_SLIDES[0]?.src;
  const initial=HERO_SLIDES.find(s=>normalizeImgKey(s.src)===normalizeImgKey(initialSrc))||HERO_SLIDES[0];
  const slides=initial?[initial,...shuffleCopy(HERO_SLIDES.filter(s=>s!==initial))]:shuffleCopy(HERO_SLIDES);
  let idx=0,paused=reduced,activeLayer=0;

  let imgs=$$('img',bg);
  if(!imgs.length){
    const first=document.createElement('img');first.alt='';bg.appendChild(first);imgs=[first];
  }
  if(imgs.length<2){
    const second=document.createElement('img');second.alt='';second.setAttribute('aria-hidden','true');bg.appendChild(second);imgs.push(second);
  }
  imgs[0].classList.add('is-active');
  imgs[1].classList.remove('is-active');
  imgs[1].setAttribute('aria-hidden','true');

  let dock=$('#hero-carousel-dock',hero);
  if(!dock){
    dock=document.createElement('div');
    dock.id='hero-carousel-dock';
    dock.className='hero-carousel-dock';
    dock.setAttribute('aria-label','首页封面随机轮播控制');
    dock.innerHTML=`
      <div class="hero-dock-progress" aria-hidden="true"><i id="hero-dock-bar"></i></div>
      <div class="hero-dock-meta">
        <span class="hero-dock-idx" id="hero-dock-idx">01 / ${String(slides.length).padStart(2,'0')}</span>
        <a class="hero-dock-link" id="hero-dock-link" href="${escapeHtml(slides[0].url)}" data-link></a>
      </div>
      <div class="hero-dock-actions">
        <div class="hero-dock-dots" role="tablist" aria-label="选择封面"></div>
        <button type="button" class="hero-dock-btn" id="hero-slide-prev" aria-label="上一张封面" title="上一张封面">‹</button>
        <button type="button" class="hero-dock-btn" id="hero-slide-play" aria-label="暂停或恢复自动轮播" title="暂停 / 恢复轮播" aria-pressed="${paused?'true':'false'}">${paused?'▶':'❚❚'}</button>
        <button type="button" class="hero-dock-btn" id="hero-slide-next" aria-label="下一张封面" title="下一张封面">›</button>
        <button type="button" class="hero-dock-btn" id="hero-slide-shuffle" aria-label="随机切换封面" title="随机再抽一张 ( ˘͈ ᵕ ˘͈ )">⤨</button>
      </div>
    `;
    const stats=$('.hero-stats',content);
    if(stats)stats.after(dock);else content.appendChild(dock);
  }
  dock.classList.toggle('is-paused',paused);
  dock.style.setProperty('--hero-slide-ms',SLIDE_MS+'ms');
  const idxEl=$('#hero-dock-idx',dock),linkEl=$('#hero-dock-link',dock),barEl=$('#hero-dock-bar',dock),dotsEl=$('.hero-dock-dots',dock),playBtn=$('#hero-slide-play',dock);
  if(dotsEl){
    dotsEl.innerHTML=slides.map((s,i)=>`<button type="button" class="hero-dock-dot${i===0?' is-active':''}" data-slide="${i}" role="tab" aria-selected="${i===0?'true':'false'}" aria-label="第 ${i+1} 张封面：${escapeHtml(s.title)}" title="${escapeHtml(s.num+' · '+s.title)}"></button>`).join('');
  }

  const preload=(src)=>{
    const k=normalizeImgKey(src);
    if(k&&decodedImageCache.has(k))return Promise.resolve();
    if(typeof Image!=='function')return Promise.resolve();
    return preloadImagesWithProgress([src],{concurrency:1,perImageTimeout:1400,totalTimeout:1600});
  };
  const restartBar=()=>{
    if(!barEl)return;
    barEl.classList.remove('is-running');
    void barEl.offsetWidth;
    if(!paused&&!reduced)barEl.classList.add('is-running');
  };
  const updateDock=()=>{
    const s=slides[idx];
    if(idxEl)idxEl.textContent=`${String(idx+1).padStart(2,'0')} / ${String(slides.length).padStart(2,'0')}`;
    if(linkEl){
      linkEl.setAttribute('href',s.url);
      linkEl.textContent=`COVER · ${s.num}《${s.title}》 · ${s.mood} ↗`;
    }
    $$('.hero-dock-dot',dock).forEach((d,di)=>{
      const on=di===idx;
      d.classList.toggle('is-active',on);
      d.setAttribute('aria-selected',String(on));
    });
    restartBar();
  };
  const showSlide=(nextIdx,immediate=false)=>{
    if(gen!==heroCarouselGen||!document.contains(hero))return;
    idx=(nextIdx+slides.length)%slides.length;
    const s=slides[idx];
    updateDock();
    const curImg=imgs[activeLayer];
    const nextLayer=1-activeLayer;
    const nextImg=imgs[nextLayer];
    const curSrc=curImg.getAttribute('src')||'';
    if(curSrc===s.src){
      curImg.style.setProperty('--hero-pos',s.pos||'center 40%');
      preload(slides[(idx+1)%slides.length].src);
      return;
    }
    const applyLayer=()=>{
      if(gen!==heroCarouselGen||!document.contains(hero))return;
      if(immediate){
        curImg.setAttribute('src',s.src);
        curImg.style.setProperty('--hero-pos',s.pos||'center 40%');
        curImg.classList.add('is-active');
        nextImg.classList.remove('is-active');
      }else{
        nextImg.setAttribute('src',s.src);
        nextImg.style.setProperty('--hero-pos',s.pos||'center 40%');
        nextImg.classList.add('is-active');
        curImg.classList.remove('is-active');
        activeLayer=nextLayer;
      }
      preload(slides[(idx+1)%slides.length].src);
    };
    preload(s.src).then(applyLayer);
  };
  const resetTimer=()=>{
    clearInterval(heroSlideTimer);heroSlideTimer=0;
    if(!paused&&!reduced&&!document.hidden){
      heroSlideTimer=setInterval(()=>showSlide(idx+1),SLIDE_MS);
    }
  };
  const setPaused=(val)=>{
    paused=!!val;
    dock.classList.toggle('is-paused',paused);
    if(playBtn){
      playBtn.setAttribute('aria-pressed',String(paused));
      playBtn.setAttribute('aria-label',paused?'恢复自动轮播':'暂停自动轮播');
      playBtn.textContent=paused?'▶':'❚❚';
    }
    restartBar();
    resetTimer();
  };

  $('#hero-slide-prev',dock)?.addEventListener('click',()=>{SFX.play('shutter');showSlide(idx-1);resetTimer()});
  $('#hero-slide-next',dock)?.addEventListener('click',()=>{SFX.play('shutter');showSlide(idx+1);resetTimer()});
  playBtn?.addEventListener('click',()=>{SFX.play('tick');setPaused(!paused)});
  $('#hero-slide-shuffle',dock)?.addEventListener('click',()=>{
    SFX.play('shutter');
    const pick=slides.length>1?(idx+1+Math.floor(Math.random()*(slides.length-1)))%slides.length:0;
    showSlide(pick);resetTimer();
    toast('换了一扇窗外的风景 ( ˘͈ ᵕ ˘͈ )');
  });
  dotsEl?.addEventListener('click',e=>{
    const dot=e.target.closest('.hero-dock-dot');if(!dot)return;
    SFX.play('shutter');
    showSlide(parseInt(dot.dataset.slide,10)||0);resetTimer();
  });
  dock.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'){e.preventDefault();SFX.play('shutter');showSlide(idx-1);resetTimer()}
    else if(e.key==='ArrowRight'){e.preventDefault();SFX.play('shutter');showSlide(idx+1);resetTimer()}
  });

  const onVis=()=>{
    if(gen!==heroCarouselGen)return;
    dock.classList.toggle('is-paused',paused||document.hidden);
    if(document.hidden){clearInterval(heroSlideTimer);heroSlideTimer=0}
    else resetTimer();
  };
  document.addEventListener('visibilitychange',onVis);
  heroVisCleanup=()=>document.removeEventListener('visibilitychange',onVis);

  showSlide(0,true);
  resetTimer();
}

let homeHeroAnimTimer=0,homeCountRaf=0;
function mountHomeEntrance(root=document,fromBoot=false){
  const hero=$('.hero',root);
  if(!hero)return;
  if(!$('.hero-horizon-beam',hero)){
    const beam=document.createElement('div');
    beam.className='hero-horizon-beam';
    beam.setAttribute('aria-hidden','true');
    hero.appendChild(beam);
  }
  if(reduced){
    hero.classList.remove('hero-entering');
    hero.classList.add('hero-entered');
    return;
  }
  clearTimeout(homeHeroAnimTimer);
  cancelAnimationFrame(homeCountRaf);
  if(!fromBoot){
    hero.classList.remove('hero-entering','hero-entered');
    void hero.offsetWidth;
    hero.classList.add('hero-entering');
    homeHeroAnimTimer=setTimeout(()=>{
      hero.classList.add('hero-entered');
      hero.classList.remove('hero-entering');
    },1850);
  }else{
    hero.classList.add('hero-entered');
  }
  const nums=$$('.hero-stats strong',hero).map(el=>{
    const raw=(el.dataset.target||el.textContent||'').trim();
    if(!/^\d+$/.test(raw))return null;
    el.dataset.target=raw;
    return{el,target:parseInt(raw,10)};
  }).filter(Boolean);
  if(!nums.length)return;
  const t0=performance.now()+180,dur=900;
  const step=(now)=>{
    if(!document.contains(hero)){homeCountRaf=0;return}
    const p=Math.max(0,Math.min(1,(now-t0)/dur));
    const eased=1-Math.pow(1-p,3);
    nums.forEach(item=>{
      item.el.textContent=p<1?String(Math.round(item.target*eased)):String(item.target);
    });
    if(p<1)homeCountRaf=requestAnimationFrame(step);
    else homeCountRaf=0;
  };
  homeCountRaf=requestAnimationFrame(step);
}
runSiteBoot(false);

function ensureRouteSyncHud(label){
  if(!document.body)return null;
  let hud=$('#route-sync-hud');
  if(!hud){
    hud=document.createElement('div');
    hud.id='route-sync-hud';
    hud.className='route-sync-hud';
    hud.setAttribute('aria-hidden','true');
    hud.innerHTML=`
      <svg class="route-sync-reticle" viewBox="0 0 32 32"><circle cx="16" cy="16" r="11"/></svg>
      <div class="route-sync-copy">
        <small>SIGNAL TUNING // ROUTE SYNC</small>
        <strong id="route-sync-target"></strong>
        <div class="route-sync-rail"><i id="route-sync-bar"></i></div>
        <span class="route-sync-meta" id="route-sync-meta">正在读取档案页…</span>
      </div>
    `;
    document.body.appendChild(hud);
  }
  const target=$('#route-sync-target',hud);
  if(target)target.textContent=label||'/';
  setRouteHudProgress(0,0,'正在读取档案页…');
  return hud;
}
function setRouteHudProgress(done=0,total=0,note=''){
  const hud=$('#route-sync-hud');
  if(!hud)return;
  const bar=$('#route-sync-bar',hud),meta=$('#route-sync-meta',hud);
  const ratio=total>0?Math.max(0.06,Math.min(1,done/total)):0.16;
  hud.style.setProperty('--route-img-p',ratio.toFixed(3));
  if(bar)bar.style.transform=`scaleX(${ratio.toFixed(3)})`;
  if(meta){
    if(note)meta.textContent=note;
    else if(total>0){
      const pct=Math.round(ratio*100);
      const padW=Math.max(2,String(total).length);
      meta.textContent=`首屏图像 ${String(done).padStart(padW,'0')} / ${String(total).padStart(padW,'0')} · ${pct}% · 其余后台载入`;
    }else{
      meta.textContent='正在读取档案页…';
    }
  }
}

function mountWorldExperience(main){
  if(!document.body?.classList.contains('world-view'))return;
  if(window.LensWorlds){window.LensWorlds.mount(main);return}
  ensureWorldsLoaded().then(()=>{
    if(document.body?.classList.contains('world-view'))window.LensWorlds?.mount($('#main')||main);
  }).catch(()=>{});
}
let commentsConfigPromise,activeCommentCleanup=null;
function cleanupComments(){
  if(typeof activeCommentCleanup==='function'){
    activeCommentCleanup();
    activeCommentCleanup=null;
  }
  $$('script[data-giscus-client="1"]').forEach(s=>s.remove());
}
function escapeHtml(s){
  return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}
document.addEventListener('error',e=>{
  const img=e.target;
  if(!img||img.tagName!=='IMG'||img.dataset.fallbackApplied==='1')return;
  img.dataset.fallbackApplied='1';
  const plate=img.closest?.('.cover-plate');
  if(plate){
    img.hidden=true;
    const fb=$('.no-cover',plate);
    if(fb)fb.hidden=false;
    return;
  }
  const host=img.closest?.('.card-cover,.contents-thumb,.archive-peek-media,.arch-inline-drawer,.star-inspector-thumb,.filmstrip-media,.film-frame-thumb');
  if(host){
    const raw=img.dataset.fallbackChar||img.alt||host.closest('[data-slug]')?.querySelector('a,strong')?.textContent||'Z';
    const ch=String(raw).trim().slice(0,1)||'Z';
    const fb=document.createElement('div');
    fb.className='no-cover';
    fb.setAttribute('aria-hidden','true');
    fb.innerHTML=`<span>${escapeHtml(ch)}</span>`;
    img.replaceWith(fb);
  }
},true);
async function mountComments(){
  cleanupComments();
  const host=$('#giscus-thread');if(!host)return;
  delete host.dataset.giscusLoaded;
  const setup=`<div class="comments-setup"><span class="setup-signal">◉</span><div><b>公开讨论区待绑定仓库</b><p>Giscus 将评论保存在 GitHub Discussions。启用前需有公开仓库、开启 Discussions，并将仓库 ID 与分类 ID 写入 <code>assets/js/comments-config.json</code>。</p><a href="https://giscus.app/zh-CN" target="_blank" rel="noopener">打开 Giscus 设置说明 ↗</a></div></div>`;
  if(!commentsConfigPromise)commentsConfigPromise=fetch('/Zzz/assets/js/comments-config.json?v=20261227b').then(r=>r.ok?r.json():null).catch(()=>{commentsConfigPromise=null;return null});
  const c=await commentsConfigPromise;
  if(!document.contains(host))return;
  if(!c||!c.enabled||!c.repoId||!c.categoryId){host.innerHTML=setup;return}
  const canonicalPath=(host.dataset.commentPath||location.pathname||'/').replace(/\/index\.html$/,'/');
  const backlinkUrl='https://chengtidian-cpu.github.io'+(canonicalPath.startsWith('/')?canonicalPath:'/'+canonicalPath);
  let metaBacklink=$('meta[name="giscus:backlink"]');
  if(!metaBacklink){metaBacklink=document.createElement('meta');metaBacklink.name='giscus:backlink';document.head.appendChild(metaBacklink)}
  metaBacklink.content=backlinkUrl;

  const echoKey='echoes:'+canonicalPath;
  const readEchoes=()=>{const v=store.get(echoKey,[]);return Array.isArray(v)?v:[]};
  const writeEchoes=(list)=>store.set(echoKey,list);

  const status=document.createElement('div');
  status.className='comments-setup';
  status.innerHTML=`<span class="setup-signal">◉</span><div><b>正在连接 GitHub Discussions</b><p>评论由 Giscus 实时载入；正在校验 <code>${escapeHtml(c.repo)}</code> 讨论通道…</p><div class="comments-actions-row"><a class="comments-action-btn" href="https://github.com/${escapeHtml(c.repo)}/discussions" target="_blank" rel="noopener">前往 GitHub Discussions ↗</a></div></div>`;

  const container=document.createElement('div');
  container.className='giscus';

  const echoWrap=document.createElement('div');
  echoWrap.className='local-echoes';
  echoWrap.hidden=true;

  const renderEchoes=(forceShow=false)=>{
    const list=readEchoes();
    if(!forceShow&&!list.length){echoWrap.hidden=true;return}
    echoWrap.hidden=false;
    echoWrap.innerHTML=`
      <div class="local-echoes-head">
        <b>本地回声便签（${list.length}）</b>
        <small>LOCAL ARCHIVE · SAVED IN THIS BROWSER</small>
      </div>
      <form class="local-echo-form" id="local-echo-form">
        <div class="local-echo-row">
          <input type="text" id="local-echo-author" maxlength="32" placeholder="署名（默认：路过的造梦者）" aria-label="留言署名">
          <button type="submit" class="local-echo-submit">留下回声 ✦</button>
        </div>
        <textarea id="local-echo-text" maxlength="800" placeholder="即使远端通道暂时不可用，也可以在这里给这篇文章留下一段本地回声……" aria-label="留言内容" required></textarea>
      </form>
      <div class="local-echo-list">
        ${list.map(item=>`
          <article class="comment archived-comment local-echo-item" data-echo-id="${escapeHtml(item.id)}">
            <div class="comment-head">
              <div class="comment-author"><b>${escapeHtml(item.author||'路过的造梦者')}</b><span class="comment-origin-tag">本地回声</span></div>
              <div><time>${escapeHtml(item.date)}</time> <button type="button" class="local-echo-del" data-del-echo="${escapeHtml(item.id)}" aria-label="删除此条留言">删除</button></div>
            </div>
            <p>${escapeHtml(item.text)}</p>
          </article>
        `).join('')}
      </div>
    `;
    $('#local-echo-form',echoWrap)?.addEventListener('submit',e=>{
      e.preventDefault();
      const author=($('#local-echo-author',echoWrap)?.value||'').trim()||'路过的造梦者';
      const text=($('#local-echo-text',echoWrap)?.value||'').trim();
      if(!text)return;
      const now=new Date();
      const dateStr=now.toISOString().slice(0,16).replace('T',' ');
      const next=[{id:String(Date.now())+'-'+Math.random().toString(36).slice(2,6),author,text,date:dateStr},...readEchoes()];
      writeEchoes(next);
      renderEchoes(true);
      toast('回声已保存在本地浏览器 ✦');
    });
    $$('[data-del-echo]',echoWrap).forEach(btn=>btn.addEventListener('click',()=>{
      const id=btn.dataset.delEcho;
      writeEchoes(readEchoes().filter(x=>x.id!==id));
      renderEchoes(forceShow);
      toast('已移除这条本地回声');
    }));
  };

  let settled=false,timeoutId=0,mo=null;
  const detachListeners=()=>{
    clearTimeout(timeoutId);timeoutId=0;
    mo?.disconnect();mo=null;
    removeEventListener('message',onGiscusMsg);
  };
  activeCommentCleanup=detachListeners;

  const showFallback=(reason,detail='')=>{
    if(settled||!document.contains(host))return;
    if(reason!=='timeout'){settled=true;detachListeners()}
    if(reason==='timeout'){
      clearTimeout(timeoutId);timeoutId=0;
      if(container.querySelector('iframe'))setGiscusTheme();
    }else delete host.dataset.giscusLoaded;
    container.hidden=false;
    const notInstalled=/not installed|installation/i.test(detail);
    const title=notInstalled
      ?'仓库尚未安装 Giscus 评论应用'
      :(reason==='script-error'?'无法加载 Giscus 评论组件'
      :(reason==='timeout'?'Giscus 评论连接超时'
      :'评论服务返回异常'));
    const desc=notInstalled
      ?`GitHub 仓库 <code>${escapeHtml(c.repo)}</code> 已开启 Discussions，但还需在 GitHub 安装 Giscus 应用后才能同步公开评论。在此之前，下方已为你开启本地回声便签。`
      :detail
        ?`Giscus 反馈：<code>${escapeHtml(detail)}</code>。你可以通过重试、前往 GitHub Discussions，或在下方写下本地回声便签。`
        :`无法在当前网络环境连接到 <code>giscus.app</code>（可能受预览嵌入或浏览器拦截影响）。你可以前往 GitHub Discussions 参与讨论，或使用下方的本地回声便签。`;
    status.innerHTML=`
      <span class="setup-signal">◉</span>
      <div>
        <b>${title}</b>
        <p>${desc}</p>
        <div class="comments-actions-row">
          ${notInstalled?`<a class="comments-action-btn" href="https://github.com/apps/giscus" target="_blank" rel="noopener">安装 Giscus GitHub App ↗</a>`:''}
          <a class="comments-action-btn" href="https://github.com/${escapeHtml(c.repo)}/discussions" target="_blank" rel="noopener">前往 GitHub Discussions ↗</a>
          <button type="button" class="comments-action-btn is-ghost" id="retry-giscus">重试连接 ↻</button>
        </div>
      </div>
    `;
    $('#retry-giscus',status)?.addEventListener('click',()=>{mountComments()});
    renderEchoes(true);
  };

  const markSuccess=()=>{
    if(settled)return;
    settled=true;
    detachListeners();
    host.dataset.giscusLoaded='1';
    if(status.isConnected)status.remove();
    container.hidden=false;
    setGiscusTheme();
    renderEchoes(false);
  };

  const onGiscusMsg=e=>{
    if(!document.contains(host)){detachListeners();return}
    if(e.origin!=='https://giscus.app'||!e.data||!e.data.giscus)return;
    const frame=container.querySelector('iframe');
    if(frame&&e.source&&e.source!==frame.contentWindow)return;
    const g=e.data.giscus;
    if(g.error){
      const detail=String(typeof g.error==='string'?g.error:(g.error.message||g.error));
      if(/discussion\s+(?:not\s+found|does\s+not\s+exist)|no\s+discussion\s+(?:found|exists)|no\s+matching\s+discussion/i.test(detail)){
        markSuccess();return;
      }
      showFallback('giscus-error',detail);
      return;
    }
    if(Object.prototype.hasOwnProperty.call(g,'discussion')||typeof g.resizeHeight==='number')markSuccess();
  };

  const script=document.createElement('script');
  script.src='https://giscus.app/client.js';
  script.async=false;
  script.crossOrigin='anonymous';
  script.dataset.giscusClient='1';
  const useSpecific=!!host.dataset.commentPath;
  const params={
    repo:c.repo,repoId:c.repoId,category:c.category,categoryId:c.categoryId,
    mapping:useSpecific?'specific':(c.mapping||'pathname'),
    ...(useSpecific?{term:canonicalPath}:{}),
    strict:c.strict??'0',reactionsEnabled:c.reactionsEnabled??'1',emitMetadata:c.emitMetadata??'1',
    inputPosition:c.inputPosition||'top',
    theme:document.documentElement.dataset.theme==='light'?'light':'dark_dimmed',
    lang:c.lang||'zh-CN',loading:c.loading||'eager'
  };
  Object.entries(params).forEach(([k,v])=>script.setAttribute('data-'+k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),String(v)));

  if(typeof MutationObserver==='function'){
    mo=new MutationObserver(()=>{
      const iframe=container.querySelector('iframe');
      if(iframe){
        iframe.addEventListener('load',()=>{setGiscusTheme()},{once:true});
      }
    });
    mo.observe(container,{childList:true,subtree:true});
  }
  addEventListener('message',onGiscusMsg);
  script.addEventListener('error',()=>showFallback('script-error'));
  timeoutId=setTimeout(()=>showFallback('timeout'),15000);

  host.textContent='';
  host.append(status,container,echoWrap);
  container.appendChild(script);
  renderEchoes(false);
}
function setGiscusTheme(){
  const frame=$('#giscus-thread iframe');if(!frame)return;
  try{frame.contentWindow.postMessage({giscus:{setConfig:{theme:document.documentElement.dataset.theme==='light'?'light':'dark_dimmed'} }},'https://giscus.app')}catch(e){}
}
const slugByUrl=new Map((D.posts||[]).map(p=>[p.url,p.slug]));
const postBySlug=new Map((D.posts||[]).map(p=>[p.slug,p]));
const postNumBySlug=new Map((D.posts||[]).map((p,i)=>[p.slug,(D.posts||[]).length-i]));
const POST_WARNINGS={
  '2026/12/fallen-star-and-snake':'⚠ 18+',
  '2026/09/4':'⚠ 敏感主题',
  '2026/08/blog-post_29':'⚠ 敏感主题',
  '2026/08/blog-post_28':'⚠ 18+',
  '2026/07/blog-post':'⚠ 敏感主题',
  '2026/06/blog-post_24':'⚠ 敏感主题',
  '2026/06/blog-post_21':'⚠ 敏感主题',
  '2026/05/blog-post':'⚠ 敏感主题',
  '2026/04/blog-post_34':'⚠ 敏感主题',
  '2026/04/blog-post_27':'⚠ 16+',
  '2026/01/l-47':'⚠ 敏感主题',
  '2025/12/blog-post_29':'⚠ 敏感主题',
  '2025/12/blog-post':'⚠ 敏感主题',
  '2025/11/blog-post_30':'⚠ 18+',
  '2025/11/blog-post':'⚠ 18+',
  '2025/04/26/secretly-observe':'⚠ 敏感主题',
  '2025/03/28/nssi-self-help':'⚠ 敏感主题',
  '2025/03/26/death-thoughts':'⚠ 敏感主题',
  '2024/12/29/blue-lotus':'⚠ 18+'
};
const STORY_CLUSTERS=[
  {id:'zhouzhixia',name:'《昼之下》永夜星域',slugs:['2026/06/blog-post_21','2026/01/l-47','2026/01/g-b4-44','2026/08/blog-post_28']},
  {id:'room',name:'房间与内在凝视',slugs:['2026/11/blog-post','2026/09/blog-post_18','2025/12/01','2025/07/24/writing-about-writing','2025/03/28/nssi-self-help','2025/03/26/death-thoughts']},
  {id:'spring26',name:'存在与虚无笔记群',slugs:['2026/05/blog-post','2026/04/blog-post_30','2026/04/blog-post_29','2026/04/blog-post_34','2026/04/blog-post_28']},
  {id:'snow',name:'冬雪与微光童话',slugs:['2025/12/blog-post_29','2025/12/blog-post','2025/06/17/tears-of-the-moon','2025/04/28/cat-and-bird-song','2025/04/04/letter-to-kara','2025/03/31/light-and-shadow']},
  {id:'mirror',name:'规则、凝视与异象',slugs:['2026/12/fallen-star-and-snake','2026/11/blog-post_18','2026/09/4','2026/07/blog-post','2025/11/blog-post_30','2025/04/26/secretly-observe']}
];
const CLUSTER_BY_SLUG=new Map();
STORY_CLUSTERS.forEach(cl=>cl.slugs.forEach(s=>{
  if(!CLUSTER_BY_SLUG.has(s))CLUSTER_BY_SLUG.set(s,[]);
  CLUSTER_BY_SLUG.get(s).push(cl);
}));
function getPostSignals(slug){
  const post=postBySlug.get(slug);
  const stars=new Set(store.get('stars',[]));
  const reading=store.get('reading',{});
  return{
    post,
    num:postNumBySlug.get(slug)||0,
    warning:POST_WARNINGS[slug]||'',
    clusters:CLUSTER_BY_SLUG.get(slug)||[],
    starred:stars.has(slug),
    read:(reading[slug]||0)>120
  };
}
function togglePostStar(slug){
  if(!slug)return false;
  const list=store.get('stars',[]);
  const idx=list.indexOf(slug);
  let on=false;
  if(idx>=0){list.splice(idx,1);on=false;}
  else{list.push(slug);on=true;}
  store.set('stars',list);
  return on;
}
function postCatKey(post){
  const lbs=post?.labels||[];
  if(lbs.includes('自我观察'))return 'self';
  if(lbs.includes('实验')||lbs.includes('AIGC'))return 'exp';
  if(lbs.includes('杂谈'))return 'essay';
  return 'story';
}
function normalizeRoutePath(p){
  let s=(p||'/').split('#')[0].split('?')[0].replace(/\/index\.html$/,'/');
  if(!s.endsWith('/')&&!/\.[a-z0-9]+$/i.test(s))s+='/';
  return s;
}
function syncActiveNav(path=location.pathname){
  const cur=normalizeRoutePath(path);
  $$('.drawer-nav a[href]').forEach(a=>{
    const href=normalizeRoutePath(a.getAttribute('href')||'');
    let active=href===cur;
    if(!active&&href!=='/Zzz/'&&!href.endsWith('.xml')){
      if(href==='/Zzz/worlds/'||href==='/Zzz/labels/')active=cur.startsWith(href);
    }
    a.classList.toggle('is-active',active);
    if(active)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  $$('.drawer-labels a[href]').forEach(a=>{
    let href=a.getAttribute('href')||'';
    try{href=decodeURIComponent(href)}catch(e){}
    let curDec=cur;
    try{curDec=decodeURIComponent(cur)}catch(e){}
    const active=normalizeRoutePath(href)===curDec;
    a.classList.toggle('is-active',active);
    if(active)a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
}
function syncStarBadges(root=document){
  const stars=new Set(store.get('stars',[]));
  $$('.post-card',root).forEach(card=>{
    const href=card.querySelector('a.card-link[href], a[href]')?.getAttribute('href')||'';
    const slug=slugByUrl.get(normalizeRoutePath(href));
    const starred=!!(slug&&stars.has(slug));
    card.dataset.starred=starred?'1':'0';
    const meta=card.querySelector('.card-meta');
    if(meta){
      let badge=meta.querySelector('.card-starred');
      if(starred&&!badge){
        badge=document.createElement('span');
        badge.className='card-starred';
        badge.title='已留一颗星';
        badge.textContent='★ 已加星';
        meta.appendChild(badge);
      }else if(!starred&&badge){
        badge.remove();
      }
    }
  });
  $$('.contents-row',root).forEach(row=>{
    const href=row.getAttribute('href')||row.querySelector('a[href]')?.getAttribute('href')||'';
    const slug=slugByUrl.get(normalizeRoutePath(href));
    const starred=!!(slug&&stars.has(slug));
    row.dataset.starred=starred?'1':'0';
    let badge=row.querySelector('.card-starred');
    const titleEl=row.querySelector('h3, strong')||row;
    if(starred&&!badge){
      badge=document.createElement('span');
      badge.className='card-starred';
      badge.title='已留一颗星';
      badge.textContent='★ 星标';
      titleEl.appendChild(badge);
    }else if(!starred&&badge){
      badge.remove();
    }
  });
  const starBtn=$('#filter-star-btn',root);
  if(starBtn)starBtn.textContent=`★ 已加星 (${stars.size})`;
}
function mountContents(){
  const input=$('#contents-search');if(!input||input.dataset.bound==='1')return;input.dataset.bound='1';
  const rows=$$('.contents-row'),years=$$('.contents-year'),count=$('#contents-count'),empty=$('#contents-empty');
  const filter=()=>{
    const q=input.value.trim().toLocaleLowerCase();
    const tokens=q?q.split(/\s+/).filter(Boolean):[];
    const stars=new Set(store.get('stars',[]));
    let shown=0;
    rows.forEach(row=>{
      const text=(row.dataset.search+' '+row.textContent).toLocaleLowerCase();
      const yes=tokens.every(tok=>{
        if(tok===':stars'||tok==='★'){
          const href=row.getAttribute('href')||row.querySelector('a[href]')?.getAttribute('href')||'';
          const slug=slugByUrl.get(normalizeRoutePath(href));
          return !!(slug&&stars.has(slug));
        }
        return text.includes(tok);
      });
      row.hidden=!yes;
      if(yes)shown++;
    });
    years.forEach(y=>{y.hidden=!$$('.contents-row:not([hidden])',y).length});
    if(count)count.textContent=shown+' / '+rows.length;
    if(empty)empty.hidden=shown>0;
  };
  input.addEventListener('input',filter);filter();
}
function coverPlateHtml(post){
  const ch=(post?.title||'Z').trim().slice(0,1)||'Z';
  const src=resolveAssetUrl(post?.cover||'');
  if(src)return`<span class="cover-plate"><img src="${escapeHtml(src)}" alt="" loading="lazy" decoding="async" data-fallback-char="${escapeHtml(ch)}"><span class="no-cover" hidden aria-hidden="true"><span>${escapeHtml(ch)}</span></span></span>`;
  return`<div class="no-cover" aria-hidden="true"><span>${escapeHtml(ch)}</span></div>`;
}
function matchLengthBucket(minutes,budget){
  const m=Number(minutes)||0;
  if(budget==='short')return m<=5;
  if(budget==='mid')return m>=6&&m<=15;
  if(budget==='deep')return m>=16;
  return true;
}
function mountHomeStream(main=document){
  const streamSec=$('.stream-section',main);
  const filterBar=$('.filter-bar',main);
  const grid=$('#post-grid',main);
  if(!streamSec||!filterBar||!grid||streamSec.dataset.streamBound==='1')return;
  streamSec.dataset.streamBound='1';

  if(!$('#filter-star-btn',filterBar)){
    const sb=document.createElement('button');
    sb.type='button';sb.id='filter-star-btn';sb.dataset.filter='__starred';
    sb.textContent='★ 已加星';
    filterBar.appendChild(sb);
  }
  syncStarBadges(main);

  const head=$('.section-head',streamSec);
  const headLeft=head?.firstElementChild;
  let viewSwitch=$('.stream-view-switch',streamSec);
  if(headLeft&&!viewSwitch){
    headLeft.classList.add('stream-head-left');
    viewSwitch=document.createElement('div');
    viewSwitch.className='stream-view-switch';
    viewSwitch.setAttribute('role','group');
    viewSwitch.setAttribute('aria-label','时间流视图切换');
    viewSwitch.innerHTML='<button type="button" class="view-pill is-active" data-stream-view="grid" aria-pressed="true">☷ 卡片网格</button><button type="button" class="view-pill" data-stream-view="filmstrip" aria-pressed="false">🎞 胶片底片轨</button>';
    if(head)head.appendChild(viewSwitch);
    else headLeft.appendChild(viewSwitch);
  }

  let controls=filterBar.closest('.filter-controls');
  if(!controls){
    controls=document.createElement('div');
    controls.className='filter-controls';
    if(head&&head.parentNode===streamSec){
      head.insertAdjacentElement('afterend',controls);
    }else{
      filterBar.parentNode.insertBefore(controls,filterBar);
    }
    controls.appendChild(filterBar);
  }else if(head&&controls.parentNode===head){
    head.insertAdjacentElement('afterend',controls);
  }

  let moodBar=$('.mood-bar',controls);
  if(!moodBar){
    moodBar=document.createElement('div');
    moodBar.className='mood-bar';
    moodBar.setAttribute('role','group');
    moodBar.setAttribute('aria-label','阅读状态与篇幅筛选');
    moodBar.innerHTML=[
      '<button type="button" class="mood-pill active" data-mood="all" aria-pressed="true">全部篇幅</button>',
      '<button type="button" class="mood-pill" data-mood="short" aria-pressed="false">☾ 睡前 ≤5 分</button>',
      '<button type="button" class="mood-pill" data-mood="mid" aria-pressed="false">◔ 适中 6–15 分</button>',
      '<button type="button" class="mood-pill" data-mood="deep" aria-pressed="false">🕯 长夜 16 分+</button>',
      '<button type="button" class="mood-pill" data-mood="unread" aria-pressed="false">✦ 未曾翻阅</button>',
      '<button type="button" class="mood-pill" data-safe-toggle="1" aria-pressed="false">🛡 隐去敏感预警</button>'
    ].join('');
    controls.appendChild(moodBar);
  }

  let statusRow=$('#filter-status-row',controls);
  if(!statusRow){
    statusRow=document.createElement('div');
    statusRow.id='filter-status-row';
    statusRow.className='filter-status-row';
    statusRow.innerHTML='<span class="filter-count"></span><button type="button" class="filter-reset" hidden>重置全部 ↺</button>';
    controls.appendChild(statusRow);
  }

  let streamEmpty=$('#stream-empty',streamSec);
  if(!streamEmpty){
    streamEmpty=document.createElement('div');
    streamEmpty.id='stream-empty';
    streamEmpty.className='stream-empty';
    streamEmpty.hidden=true;
    streamEmpty.innerHTML='当前筛选下暂无匹配的碎片 (｡•́︿•̀｡)<button type="button" data-stream-reset="1">重置全部条件 ↺</button>';
    grid.insertAdjacentElement('afterend',streamEmpty);
  }

  let drawerBar=$('.stream-drawer-bar',streamSec);
  if(!drawerBar){
    drawerBar=document.createElement('div');
    drawerBar.className='stream-drawer-bar';
    drawerBar.innerHTML='<span class="stream-drawer-copy"></span><button type="button" class="stream-drawer-btn"></button>';
    grid.insertAdjacentElement('afterend',drawerBar);
  }

  let filmShell=$('#home-filmstrip',streamSec);
  if(!filmShell){
    filmShell=document.createElement('div');
    filmShell.id='home-filmstrip';
    filmShell.className='filmstrip-shell';
    filmShell.hidden=true;
    filmShell.tabIndex=0;
    filmShell.setAttribute('aria-label','35毫米时间流胶片底片轨');
    drawerBar.insertAdjacentElement('afterend',filmShell);
  }

  const cards=$$('#post-grid .post-card',main);
  cards.forEach(card=>{
    const href=card.querySelector('a.card-link[href], a[href]')?.getAttribute('href')||'';
    const slug=slugByUrl.get(normalizeRoutePath(href))||'';
    const post=postBySlug.get(slug);
    card.dataset.slug=slug;
    card.dataset.minutes=String(post?.readingTime||0);
  });

  const HOME_DRAWER_LIMIT=9;
  const savedView=store.get('streamView','grid');
  let savedFilmSlug='';
  try{savedFilmSlug=sessionStorage.getItem('lenszzz:filmSlug')||'';}catch(e){}
  const state={
    view:savedView==='filmstrip'?'filmstrip':'grid',
    label:'all',
    mood:'all',
    safe:false,
    expanded:false,
    filmIdx:0
  };
  let lastReelKey=null,suppressClickUntil=0,didRestoreSavedFilm=false;

  const persistFilmSlug=(slug)=>{
    try{
      if(slug)sessionStorage.setItem('lenszzz:filmSlug',slug);
      else sessionStorage.removeItem('lenszzz:filmSlug');
    }catch(e){}
  };

  const centerReelHorizontally=(reel,btn,mode)=>{
    if(!reel||!btn||mode==='none')return;
    const cw=reel.clientWidth,sw=reel.scrollWidth;
    if(!cw||sw<=cw+2)return;
    const maxScroll=Math.max(0,sw-cw);
    const left=btn.offsetLeft,bw=btn.offsetWidth,right=left+bw;
    const cur=reel.scrollLeft;
    let target=cur;
    if(mode==='clip'){
      const pad=16;
      if(left<cur+pad)target=Math.max(0,left-pad);
      else if(right>cur+cw-pad)target=Math.min(maxScroll,right-cw+pad);
      else return;
    }else{
      target=Math.max(0,Math.min(maxScroll,left-(cw-bw)/2));
    }
    if(Math.abs(target-cur)<1.5)return;
    const useSmooth=(mode==='center-smooth'||mode==='clip')&&!reduced;
    if(useSmooth&&typeof reel.scrollTo==='function'){
      try{reel.scrollTo({left:target,behavior:'smooth'});return;}catch(e){}
    }
    reel.scrollLeft=target;
  };

  const cardMatches=(card)=>{
    const slug=card.dataset.slug||'';
    const sig=getPostSignals(slug);
    const lblOk=state.label==='all'||(state.label==='__starred'?sig.starred:(card.dataset.labels||'').split(',').includes(state.label));
    if(!lblOk)return false;
    if(state.safe&&sig.warning)return false;
    const min=Number(card.dataset.minutes||sig.post?.readingTime||0);
    if(state.mood==='unread')return !sig.read;
    if(state.mood!=='all')return matchLengthBucket(min,state.mood);
    return true;
  };

  const buildFilmStageHtml=(post,sig,idx,total)=>{
    const numStr=String(sig.num).padStart(2,'0');
    const clBadges=sig.clusters.map(c=>`<span class="filmstrip-cluster">${escapeHtml(c.name)}</span>`).join('');
    const lblBadges=(post.labels||[]).map(l=>`<span>${escapeHtml(l)}</span>`).join('');
    return`<article class="filmstrip-stage">
      <div class="filmstrip-media">
        <a class="filmstrip-media-link" href="${escapeHtml(post.url)}" data-link aria-label="显影全文：${escapeHtml(post.title)}">
          <span class="filmstrip-neg-code">NEG // № ${numStr} · ${idx+1}/${total}</span>
          ${coverPlateHtml(post)}
        </a>
      </div>
      <div class="filmstrip-copy">
        <div class="filmstrip-meta">
          <span>${escapeHtml((post.date||'').replace(/-/g,'.'))}</span>
          <span>${(post.chars||0).toLocaleString()} 字</span>
          <span>${post.readingTime||1} MIN</span>
          ${sig.read?'<span class="arch-read">曾翻阅</span>':''}
          ${sig.warning?`<span class="filmstrip-warn">${escapeHtml(sig.warning)}</span>`:''}
        </div>
        <h3><a href="${escapeHtml(post.url)}" data-link>${escapeHtml(post.title)}</a></h3>
        <p>${escapeHtml(post.excerpt||'')}</p>
        <div class="filmstrip-tags">${clBadges}${lblBadges}</div>
        <div class="filmstrip-actions">
          <div class="filmstrip-nav">
            <button type="button" data-film-step="-1" aria-label="上一张底片">‹ 上一格</button>
            <button type="button" data-film-step="1" aria-label="下一张底片">下一格 ›</button>
            <button type="button" data-film-star="${escapeHtml(post.slug)}" class="${sig.starred?'is-starred':''}" aria-pressed="${sig.starred}">${sig.starred?'★ 已加星':'☆ 留一颗星'}</button>
          </div>
          <a href="${escapeHtml(post.url)}" data-link class="btn-primary">显影全文 <span>↗</span></a>
        </div>
      </div>
    </article>`;
  };

  const bindReelControls=(reel)=>{
    if(!reel||reel.dataset.dragBound==='1')return;
    reel.dataset.dragBound='1';
    let down=false,dragMoved=false,sx=0,sl=0,pid=null,captured=false;
    reel.addEventListener('click',e=>{
      if(Date.now()<suppressClickUntil){
        e.preventDefault();
        e.stopPropagation();
      }
    },true);
    reel.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      down=true;dragMoved=false;captured=false;sx=e.clientX;sl=reel.scrollLeft;pid=e.pointerId;
    });
    reel.addEventListener('pointermove',e=>{
      if(!down)return;
      const dx=e.clientX-sx;
      if(!dragMoved&&Math.abs(dx)>5){
        dragMoved=true;
        reel.classList.add('is-dragging');
        if(pid!=null&&typeof reel.setPointerCapture==='function'){
          try{reel.setPointerCapture(pid);captured=true;}catch(err){}
        }
      }
      if(dragMoved){
        reel.scrollLeft=sl-dx;
      }
    });
    const stopDrag=()=>{
      if(down&&dragMoved){
        suppressClickUntil=Date.now()+140;
      }
      if(captured&&pid!=null&&typeof reel.releasePointerCapture==='function'){
        try{reel.releasePointerCapture(pid);}catch(err){}
      }
      down=false;dragMoved=false;captured=false;pid=null;
      reel.classList.remove('is-dragging');
    };
    reel.addEventListener('pointerup',stopDrag);
    reel.addEventListener('pointercancel',stopDrag);
    reel.addEventListener('wheel',e=>{
      if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&reel.scrollWidth>reel.clientWidth+4){
        const next=Math.max(0,Math.min(reel.scrollWidth-reel.clientWidth,reel.scrollLeft+e.deltaY));
        e.preventDefault();
        reel.scrollLeft=next;
      }
    },{passive:false});
  };

  const renderFilmStage=(matchingPosts,syncMode='center-instant')=>{
    if(!matchingPosts.length){
      lastReelKey=null;
      filmShell.innerHTML='<div class="film-empty">暂无符合当前筛选条件的底片 (｡•́︿•̀｡) · 请调整标签或篇幅</div>';
      return;
    }
    if(!didRestoreSavedFilm&&savedFilmSlug){
      const restored=matchingPosts.findIndex(p=>p.slug===savedFilmSlug);
      if(restored>=0)state.filmIdx=restored;
      didRestoreSavedFilm=true;
    }
    if(state.filmIdx>=matchingPosts.length)state.filmIdx=0;
    if(state.filmIdx<0)state.filmIdx=matchingPosts.length-1;
    const post=matchingPosts[state.filmIdx];
    const sig=getPostSignals(post.slug);
    persistFilmSlug(post.slug);

    const reelKey=matchingPosts.map(p=>p.slug).join('|');
    let stageSlot=$('.filmstrip-stage-slot',filmShell);
    let reel=$('.filmstrip-reel',filmShell);

    if(reelKey!==lastReelKey||!stageSlot||!reel){
      lastReelKey=reelKey;
      const framesHtml=matchingPosts.map((p,i)=>{
        const pSig=getPostSignals(p.slug);
        const pNum=String(pSig.num).padStart(2,'0');
        const lenPct=Math.max(10,Math.min(100,Math.round(((p.readingTime||2)/54)*100)));
        return`<button type="button" class="film-frame${i===state.filmIdx?' is-active':''}" data-film-i="${i}" aria-pressed="${i===state.filmIdx}">
          <div class="film-frame-thumb">${coverPlateHtml(p)}</div>
          <div class="film-frame-head"><span>№ ${pNum}</span><span>${escapeHtml((p.date||'').slice(2).replace(/-/g,'.'))}</span></div>
          <strong>${escapeHtml(p.title)}</strong>
          <div class="film-frame-len" title="${p.readingTime} 分钟"><i style="width:${lenPct}%"></i></div>
        </button>`;
      }).join('');

      const firstDate=(matchingPosts[0]?.date||'').slice(0,7).replace('-','.');
      const midDate=(matchingPosts[Math.floor(matchingPosts.length/2)]?.date||'').slice(0,7).replace('-','.');
      const lastDate=(matchingPosts[matchingPosts.length-1]?.date||'').slice(0,7).replace('-','.');

      filmShell.innerHTML=`
        <div class="filmstrip-stage-slot">${buildFilmStageHtml(post,sig,state.filmIdx,matchingPosts.length)}</div>
        <div class="filmstrip-reel-wrap">
          <div class="filmstrip-reel">${framesHtml}</div>
          <div class="filmstrip-ruler"><span>◀ 较近 ${escapeHtml(firstDate)}</span><span>中段 ${escapeHtml(midDate)}</span><span>较早 ${escapeHtml(lastDate)} ▶</span></div>
        </div>`;

      reel=$('.filmstrip-reel',filmShell);
      bindReelControls(reel);
    }else{
      stageSlot.innerHTML=buildFilmStageHtml(post,sig,state.filmIdx,matchingPosts.length);
      $$('.film-frame',reel).forEach((btn,i)=>{
        const on=i===state.filmIdx;
        btn.classList.toggle('is-active',on);
        btn.setAttribute('aria-pressed',String(on));
      });
    }

    const activeBtn=$('.film-frame.is-active',reel);
    centerReelHorizontally(reel,activeBtn,syncMode);
  };

  const apply=(animate=true,filmSync='center-instant')=>{
    syncStarBadges(main);
    $$('.view-pill',viewSwitch).forEach(b=>{
      const on=b.dataset.streamView===state.view;
      b.classList.toggle('is-active',on);
      b.setAttribute('aria-pressed',String(on));
    });
    $$('.filter-bar button',main).forEach(b=>{
      const on=b.dataset.filter===state.label;
      b.classList.toggle('active',on);
      b.setAttribute('aria-pressed',String(on));
    });
    $$('.mood-pill[data-mood]',moodBar).forEach(b=>{
      const on=b.dataset.mood===state.mood;
      b.classList.toggle('active',on);
      b.setAttribute('aria-pressed',String(on));
    });
    const safeBtn=$('.mood-pill[data-safe-toggle]',moodBar);
    if(safeBtn){
      safeBtn.classList.toggle('active',state.safe);
      safeBtn.setAttribute('aria-pressed',String(state.safe));
    }

    const matchingCards=[];
    cards.forEach(card=>{
      const ok=cardMatches(card);
      card.classList.toggle('filtered-out',!ok);
      card.classList.remove('drawer-collapsed');
      if(ok)matchingCards.push(card);
    });

    const hasFilter=state.label!=='all'||state.mood!=='all'||state.safe;
    if(state.view==='grid'&&!hasFilter&&!state.expanded){
      matchingCards.forEach((card,i)=>{
        if(i>=HOME_DRAWER_LIMIT)card.classList.add('drawer-collapsed');
      });
    }

    const isFilm=(state.view==='filmstrip');
    grid.hidden=isFilm||(matchingCards.length===0);
    streamEmpty.hidden=isFilm||(matchingCards.length>0);
    filmShell.hidden=!isFilm;

    const showDrawer=(!isFilm&&!hasFilter&&matchingCards.length>HOME_DRAWER_LIMIT);
    drawerBar.hidden=!showDrawer;
    if(showDrawer){
      const rest=matchingCards.length-HOME_DRAWER_LIMIT;
      const copy=$('.stream-drawer-copy',drawerBar);
      const btn=$('.stream-drawer-btn',drawerBar);
      if(copy){
        copy.textContent=state.expanded
          ?`已展开全部 ${matchingCards.length} 篇时间流碎片（按时间倒序）`
          :`当前展示最近 ${HOME_DRAWER_LIMIT} / ${matchingCards.length} 篇（其余 ${rest} 篇静候时间抽屉）`;
      }
      if(btn){
        btn.textContent=state.expanded?`收起至最近 ${HOME_DRAWER_LIMIT} 篇 ▴`:`展开其余 ${rest} 篇碎片 ▾`;
        btn.setAttribute('aria-expanded',String(state.expanded));
      }
    }

    const cnt=$('.filter-count',statusRow),rst=$('.filter-reset',statusRow);
    if(cnt){
      if(state.label==='__starred'&&matchingCards.length===0){
        cnt.textContent='暂无星标碎片 · 去任意文章末尾点「留一颗星」吧 ☆(･ω･)';
      }else if(!hasFilter){
        cnt.textContent=`共 ${cards.length} 篇时间流（含首屏推荐共 ${(D.posts||[]).length} 篇）`;
      }else{
        const parts=[];
        if(state.label!=='all')parts.push(state.label==='__starred'?'已加星':state.label);
        if(state.mood!=='all')parts.push({short:'≤5分',mid:'6–15分',deep:'16分+',unread:'未曾翻阅'}[state.mood]||state.mood);
        if(state.safe)parts.push('已隐去敏感预警');
        cnt.textContent=`筛选「${parts.join(' · ')}」· 匹配 ${matchingCards.length} / ${cards.length} 篇`;
      }
    }
    if(rst)rst.hidden=!hasFilter;

    if(isFilm){
      const matchingPosts=matchingCards.map(c=>postBySlug.get(c.dataset.slug)).filter(Boolean);
      renderFilmStage(matchingPosts,filmSync);
    }else{
      revealVisible();
      if(animate){
        const vis=matchingCards.filter(c=>!c.classList.contains('drawer-collapsed'));
        staggerFilterCards(vis);
      }
    }
    updateScrollMetrics();
  };

  viewSwitch?.addEventListener('click',e=>{
    const btn=e.target.closest('[data-stream-view]');if(!btn)return;
    const next=btn.dataset.streamView;
    if(next===state.view)return;
    SFX.play('tick');
    state.view=next;
    store.set('streamView',next);
    apply(true,'center-instant');
  });

  $$('.filter-bar button',main).forEach(btn=>btn.addEventListener('click',()=>{
    SFX.play('tick');
    state.label=btn.dataset.filter||'all';
    state.filmIdx=0;didRestoreSavedFilm=true;
    apply(true,'center-instant');
  }));

  moodBar.addEventListener('click',e=>{
    const moodBtn=e.target.closest('[data-mood]');
    if(moodBtn){
      SFX.play('tick');
      const next=moodBtn.dataset.mood||'all';
      state.mood=(next===state.mood&&next!=='all')?'all':next;
      state.filmIdx=0;didRestoreSavedFilm=true;
      apply(true,'center-instant');
      return;
    }
    const safeBtn=e.target.closest('[data-safe-toggle]');
    if(safeBtn){
      SFX.play('tick');
      state.safe=!state.safe;
      state.filmIdx=0;didRestoreSavedFilm=true;
      apply(true,'center-instant');
    }
  });

  $('.filter-reset',statusRow)?.addEventListener('click',()=>{
    SFX.play('tick');
    state.label='all';state.mood='all';state.safe=false;state.filmIdx=0;didRestoreSavedFilm=true;
    apply(true,'center-instant');
  });
  $('[data-stream-reset]',streamEmpty)?.addEventListener('click',()=>{
    SFX.play('tick');
    state.label='all';state.mood='all';state.safe=false;state.filmIdx=0;didRestoreSavedFilm=true;
    apply(true,'center-instant');
  });

  $('.stream-drawer-btn',drawerBar)?.addEventListener('click',()=>{
    SFX.play('tick');
    state.expanded=!state.expanded;
    apply(true,'none');
  });

  filmShell.addEventListener('click',e=>{
    const frame=e.target.closest('[data-film-i]');
    if(frame){
      if(Date.now()<suppressClickUntil)return;
      SFX.play('shutter');
      didRestoreSavedFilm=true;
      state.filmIdx=Number(frame.dataset.filmI)||0;
      apply(false,'clip');
      return;
    }
    const step=e.target.closest('[data-film-step]');
    if(step){
      SFX.play('shutter');
      didRestoreSavedFilm=true;
      state.filmIdx+=Number(step.dataset.filmStep)||0;
      apply(false,'center-smooth');
      return;
    }
    const starBtn=e.target.closest('[data-film-star]');
    if(starBtn){
      const on=togglePostStar(starBtn.dataset.filmStar);
      SFX.play(on?'star':'unstar');
      toast(on?'已为这篇碎片点亮星标 ★':'已移出星标收藏 ☆');
      apply(false,'none');
    }
  });

  filmShell.addEventListener('keydown',e=>{
    if(state.view!=='filmstrip')return;
    if(e.key==='ArrowLeft'){e.preventDefault();SFX.play('shutter');didRestoreSavedFilm=true;state.filmIdx--;apply(false,'center-smooth');}
    else if(e.key==='ArrowRight'){e.preventDefault();SFX.play('shutter');didRestoreSavedFilm=true;state.filmIdx++;apply(false,'center-smooth');}
  });

  apply(false,'center-instant');
}

function mountArchiveExplorer(main=document){
  const wrap=$('.archive-wrap',main);
  if(!wrap||wrap.dataset.enhanced==='1')return;
  wrap.dataset.enhanced='1';

  const posts=(D.posts||[]).slice();
  if(!posts.length)return;

  const explorer=document.createElement('div');
  explorer.className='archive-explorer';
  wrap.parentNode.insertBefore(explorer,wrap);
  explorer.appendChild(wrap);
  wrap.classList.add('has-peek');

  const yearsNav=$('.archive-years',wrap)||document.createElement('aside');
  const listHost=$('.archive-list',wrap)||document.createElement('div');
  if(!yearsNav.parentNode)wrap.prepend(yearsNav);
  if(!listHost.parentNode)wrap.appendChild(listHost);

  const peekAside=document.createElement('aside');
  peekAside.className='archive-peek';
  peekAside.id='archive-peek';
  peekAside.setAttribute('aria-label','篇目实时预览台');
  wrap.appendChild(peekAside);

  const dated=posts.map(p=>({post:p,date:p.date||''})).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.date)&&Number.isFinite(Date.parse(x.date+'T00:00:00Z')));
  const dates=dated.map(x=>x.date).sort();
  const minDate=dates[0]||new Date().toISOString().slice(0,10),maxDate=dates[dates.length-1]||minDate;
  const minMonth=minDate.slice(0,7),maxMonth=maxDate.slice(0,7);
  const [minYear,minMonthNum]=minMonth.split('-').map(Number),[maxYear,maxMonthNum]=maxMonth.split('-').map(Number);
  const years=Array.from({length:Math.max(0,maxYear-minYear+1)},(_,i)=>String(minYear+i));
  const months=[];
  for(let y=minYear;y<=maxYear;y++){
    const mStart=y===minYear?minMonthNum:1,mEnd=y===maxYear?maxMonthNum:12;
    for(let m=mStart;m<=mEnd;m++)months.push(`${y}-${String(m).padStart(2,'0')}`);
  }
  const monthCounts=new Map(months.map(m=>[m,0]));
  posts.forEach(p=>{
    const ym=(p.date||'').slice(0,7);
    if(monthCounts.has(ym))monthCounts.set(ym,monthCounts.get(ym)+1);
  });
  const maxMonthCount=Math.max(1,...monthCounts.values());

  const pulseBarsHtml=months.map(ym=>{
    const c=monthCounts.get(ym)||0;
    const h=c===0?8:Math.max(18,Math.round((c/maxMonthCount)*100));
    const ymLabel=ym.replace('-','.');
    return`<button type="button" class="pulse-cell" data-month="${ym}" data-count="${c}" ${c===0?'disabled':''} aria-label="${ymLabel}（${c} 篇）"><i style="height:${h}%"></i><span>${ymLabel} · ${c}</span></button>`;
  }).join('');

  const consoleEl=document.createElement('section');
  consoleEl.className='archive-console';
  consoleEl.setAttribute('aria-label','归档多维控制台');
  consoleEl.innerHTML=`
    <div class="archive-console-top">
      <div class="archive-view-tabs" role="tablist" aria-label="归档视图切换">
        <button type="button" class="view-pill is-active" data-arch-view="spine" role="tab" aria-selected="true">☰ 时间脊柱</button>
        <button type="button" class="view-pill" data-arch-view="constellation" role="tab" aria-selected="false">✦ 星域罗盘图</button>
      </div>
      <div class="archive-controls">
        <div class="arch-chip-group" role="group" aria-label="排序方向">
          <button type="button" class="arch-btn is-active" data-arch-sort="desc" aria-pressed="true">最新 ↓</button>
          <button type="button" class="arch-btn" data-arch-sort="asc" aria-pressed="false">最早 ↑</button>
        </div>
        <div class="arch-chip-group" role="group" aria-label="阅读时长">
          <button type="button" class="arch-btn is-active" data-arch-len="all" aria-pressed="true">全部篇幅</button>
          <button type="button" class="arch-btn" data-arch-len="short" aria-pressed="false">≤5 分</button>
          <button type="button" class="arch-btn" data-arch-len="mid" aria-pressed="false">6–15 分</button>
          <button type="button" class="arch-btn" data-arch-len="deep" aria-pressed="false">16+ 分</button>
        </div>
        <div class="arch-chip-group" role="group" aria-label="状态筛选">
          <button type="button" class="arch-btn" data-arch-flag="starred" aria-pressed="false">★ 已加星</button>
          <button type="button" class="arch-btn" data-arch-flag="unread" aria-pressed="false">✦ 未读过</button>
          <button type="button" class="arch-btn" data-arch-flag="safe" aria-pressed="false">🛡 隐去预警</button>
        </div>
      </div>
    </div>
    <div class="archive-pulse-row">
      <div class="archive-pulse-head">
        <span id="archive-summary"></span>
        <div><span>${minMonth.replace('-','.')} — ${maxMonth.replace('-','.')} 月度密度脉冲（点按直达月份）</span> <button type="button" class="archive-pulse-reset" id="archive-reset" hidden>重置全部 ↺</button></div>
      </div>
      <div class="archive-pulse-bars">${pulseBarsHtml}</div>
    </div>`;
  explorer.insertBefore(consoleEl,wrap);

  const starSection=document.createElement('section');
  starSection.className='archive-starfield-wrap';
  starSection.id='archive-starfield';
  starSection.hidden=true;
  starSection.setAttribute('aria-label','时间 × 篇幅星域罗盘');
  explorer.appendChild(starSection);

  // Precompute deterministic non-overlapping constellation coordinates
  const firstTime=Date.parse(minDate+'T00:00:00Z'),lastTime=Date.parse(maxDate+'T00:00:00Z');
  const padding=Math.max(86400000,Math.min(15*86400000,(lastTime-firstTime)*0.04));
  const tMin=firstTime-padding,tMax=lastTime+padding;
  const readingMax=Math.max(5,...posts.map(p=>Number(p.readingTime)||0));
  const logMin=Math.log1p(2),logMax=Math.log1p(readingMax+1);
  const starNodes=posts.map(p=>{
    const parsed=Date.parse((p.date||'')+'T00:00:00Z');
    const t=Number.isFinite(parsed)?parsed:firstTime;
    const nx=Math.max(0,Math.min(1,(t-tMin)/(tMax-tMin)));
    const ny=Math.max(0,Math.min(1,(Math.log1p(Math.max(2,p.readingTime||2))-logMin)/(logMax-logMin)));
    const x=78+nx*846;
    const y=62+ny*346;
    const r=Math.max(4.8,Math.min(10.8,3.6+Math.sqrt(p.chars||800)*0.048));
    return{post:p,slug:p.slug,x,y,r,cat:postCatKey(p)};
  });
  // Deterministic relaxation so dense date clusters never overlap
  for(let iter=0;iter<11;iter++){
    for(let i=0;i<starNodes.length;i++){
      for(let j=i+1;j<starNodes.length;j++){
        const a=starNodes[i],b=starNodes[j];
        let dx=b.x-a.x,dy=b.y-a.y;
        let d=Math.hypot(dx,dy);
        const minD=a.r+b.r+14;
        if(d<minD){
          if(d<0.01){dx=1;dy=0.7;d=Math.hypot(dx,dy);}
          const push=(minD-d)*0.5;
          const ux=dx/d,uy=dy/d;
          a.x=Math.max(68,Math.min(936,a.x-ux*push));
          a.y=Math.max(52,Math.min(418,a.y-uy*push));
          b.x=Math.max(68,Math.min(936,b.x+ux*push));
          b.y=Math.max(52,Math.min(418,b.y+uy*push));
        }
      }
    }
  }
  const starNodeBySlug=new Map(starNodes.map(n=>[n.slug,n]));

  const yearTickX=(iso)=>{
    const t=Date.parse(iso+'T00:00:00Z');
    return 78+((t-tMin)/(tMax-tMin))*846;
  };
  const yearTicks=years.slice(1).map(y=>({year:y,x:yearTickX(y+'-01-01')})).filter(t=>t.x>130&&t.x<860);
  const yearLines=yearTicks.map(t=>`<line class="starfield-grid-line" x1="${t.x.toFixed(1)}" y1="30" x2="${t.x.toFixed(1)}" y2="438"/>`).join('');
  const yearLabels=yearTicks.map(t=>`<text class="starfield-axis-txt" x="${t.x.toFixed(1)}" y="24">${t.year}</text>`).join('');

  // Deterministic ambient background stars + astrolabe perimeter graduation ticks
  const bgStarsHtml=Array.from({length:38},(_,i)=>{
    const sx=((i*173+41)%940)+30;
    const sy=((i*97+29)%410)+30;
    const sr=(0.65+(i%4)*0.35).toFixed(2);
    const op=(0.16+(i%5)*0.09).toFixed(2);
    return`<circle class="starfield-dust" cx="${sx}" cy="${sy}" r="${sr}" style="opacity:${op};--twinkle-d:${(2.6+(i%6)*0.7).toFixed(1)}s;--twinkle-delay:-${((i*0.43)%3).toFixed(2)}s"/>`;
  }).join('');

  const dialTicksHtml=Array.from({length:36},(_,i)=>{
    const ang=(i*10)*Math.PI/180;
    const r1=i%3===0?258:263,r2=269;
    const x1=(500+Math.cos(ang)*r1).toFixed(1),y1=(236+Math.sin(ang)*r1).toFixed(1);
    const x2=(500+Math.cos(ang)*r2).toFixed(1),y2=(236+Math.sin(ang)*r2).toFixed(1);
    return`<line class="astrolabe-tick${i%9===0?' is-major':''}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');

  const clusterChipsHtml=['<button type="button" class="star-cluster-pill is-active" data-star-cluster="all" aria-pressed="true">✦ 全部星域</button>']
    .concat(STORY_CLUSTERS.map(cl=>`<button type="button" class="star-cluster-pill" data-star-cluster="${escapeHtml(cl.id)}" aria-pressed="false">${escapeHtml(cl.name)}</button>`))
    .join('');

  starSection.innerHTML=`
    <div class="starfield-canvas-box">
      <div class="starfield-clusters" role="group" aria-label="故事星系脉络聚焦">${clusterChipsHtml}</div>
      <svg class="starfield-svg" viewBox="0 0 1000 472" role="img" aria-label="${posts.length}篇作品在时间与阅读深度上的星域罗盘图">
        <defs>
          <radialGradient id="star-nebula-glow" cx="50%" cy="50%" r="54%">
            <stop offset="0%" stop-color="rgba(201,151,79,.16)"/>
            <stop offset="56%" stop-color="rgba(127,210,226,.06)"/>
            <stop offset="100%" stop-color="transparent"/>
          </radialGradient>
        </defs>
        <circle cx="500" cy="236" r="320" fill="url(#star-nebula-glow)"/>
        <g class="starfield-dust-layer" aria-hidden="true">${bgStarsHtml}</g>
        <g class="astrolabe-rings" aria-hidden="true">
          <circle class="astrolabe-ring" cx="500" cy="236" r="104"/>
          <circle class="astrolabe-ring is-dashed" cx="500" cy="236" r="184"/>
          <circle class="astrolabe-ring" cx="500" cy="236" r="268"/>
          <circle class="astrolabe-ring is-outer" cx="500" cy="236" r="362"/>
          <line class="astrolabe-axis" x1="128" y1="236" x2="872" y2="236"/>
          <line class="astrolabe-axis" x1="500" y1="32" x2="500" y2="440"/>
          ${dialTicksHtml}
        </g>
        ${yearLines}
        <line class="starfield-grid-line" x1="56" y1="176" x2="958" y2="176"/>
        <line class="starfield-grid-line" x1="56" y1="312" x2="958" y2="312"/>
        <text class="starfield-axis-txt" x="78" y="24">${minMonth.replace('-','.')}</text>
        ${yearLabels}
        <text class="starfield-axis-txt" x="912" y="24">${maxMonth.replace('-','.')}</text>
        <text class="starfield-axis-txt" x="14" y="72">≤5分</text>
        <text class="starfield-axis-txt" x="14" y="240">10分</text>
        <text class="starfield-axis-txt" x="14" y="408">${readingMax>30?'30–'+readingMax:readingMax}分</text>
        <g class="constellation-links" id="constellation-links"></g>
        <g class="constellation-nodes" id="constellation-nodes"></g>
      </svg>
      <div class="starfield-legend">
        <div class="starfield-legend-items">
          <span><i class="star-cat-dot-story"></i> 故事系</span>
          <span><i class="star-cat-dot-self"></i> 自我观察</span>
          <span><i class="star-cat-dot-essay"></i> 杂谈随笔</span>
          <span><i class="star-cat-dot-exp"></i> 实验 / AIGC</span>
        </div>
        <span>实弧＝同主题星轨 · 虚弧＝共享标签 · 大小＝字数 · ←/→ 切换星标</span>
      </div>
    </div>
    <div class="star-inspector" id="star-inspector"></div>`;

  const state={
    view:'spine',
    sort:'desc',
    len:'all',
    starred:false,
    unread:false,
    safe:false,
    activeSlug:posts[0].slug,
    focusMonth:'',
    cluster:'all'
  };

  const curveArcPath=(a,b,dir=1)=>{
    const mx=(a.x+b.x)*0.5,my=(a.y+b.y)*0.5;
    const dx=b.x-a.x,dy=b.y-a.y;
    const len=Math.hypot(dx,dy)||1;
    const bend=Math.min(48,Math.max(14,len*0.18))*dir;
    const cx=mx+(-dy/len)*bend;
    const cy=my+(dx/len)*bend;
    return`M${a.x.toFixed(1)} ${a.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };

  const matchesPost=(post)=>{
    const sig=getPostSignals(post.slug);
    if(state.starred&&!sig.starred)return false;
    if(state.unread&&sig.read)return false;
    if(state.safe&&sig.warning)return false;
    if(!matchLengthBucket(post.readingTime,state.len))return false;
    return true;
  };

  const renderPeekCard=(slug)=>{
    const post=postBySlug.get(slug)||posts[0];
    if(!post)return;
    state.activeSlug=post.slug;
    const sig=getPostSignals(post.slug);
    const numStr=String(sig.num).padStart(2,'0');
    const clBadges=sig.clusters.map(c=>`<span class="is-cluster">${escapeHtml(c.name)}</span>`).join('');
    const lblBadges=(post.labels||[]).map(l=>`<span>${escapeHtml(l)}</span>`).join('');
    peekAside.innerHTML=`
      <div class="archive-peek-media">
        <span class="archive-peek-num">№ ${numStr}</span>
        ${coverPlateHtml(post)}
      </div>
      <div class="archive-peek-body">
        <div class="archive-peek-meta">${escapeHtml((post.date||'').replace(/-/g,'.'))} · ${(post.chars||0).toLocaleString()} 字 · ${post.readingTime||1} 分钟${sig.warning?` · ${escapeHtml(sig.warning)}`:''}</div>
        <h3>${escapeHtml(post.title)}</h3>
        <p>${escapeHtml(post.excerpt||'')}</p>
        <div class="archive-peek-tags">${clBadges}${lblBadges}</div>
        <div class="archive-peek-foot">
          <a href="${escapeHtml(post.url)}" data-link>进入阅读 ↗</a>
          <button type="button" class="archive-peek-star${sig.starred?' is-on':''}" data-peek-star="${escapeHtml(post.slug)}" aria-pressed="${sig.starred}">${sig.starred?'★ 已加星':'☆ 加星'}</button>
        </div>
      </div>`;
  };

  const getNeighbors=(slug)=>{
    const base=postBySlug.get(slug);
    if(!base)return{clusterNeighbors:[],labelNeighbors:[]};
    const clSet=new Set();
    (CLUSTER_BY_SLUG.get(slug)||[]).forEach(cl=>cl.slugs.forEach(s=>{if(s!==slug)clSet.add(s)}));
    const lblSet=new Set();
    const baseLabels=new Set(base.labels||[]);
    posts.forEach(p=>{
      if(p.slug===slug||clSet.has(p.slug))return;
      if((p.labels||[]).some(l=>baseLabels.has(l)))lblSet.add(p.slug);
    });
    return{
      clusterNeighbors:[...clSet],
      labelNeighbors:[...lblSet].slice(0,4)
    };
  };

  const renderConstellation=()=>{
    const matchingSet=new Set(posts.filter(matchesPost).map(p=>p.slug));
    const activeCluster=state.cluster!=='all'?STORY_CLUSTERS.find(c=>c.id===state.cluster):null;
    const clusterSet=activeCluster?new Set(activeCluster.slugs):null;

    if(!matchingSet.has(state.activeSlug)&&matchingSet.size){
      state.activeSlug=[...matchingSet][0];
    }
    if(clusterSet&&!clusterSet.has(state.activeSlug)){
      const firstMatch=activeCluster.slugs.find(s=>matchingSet.has(s))||activeCluster.slugs[0];
      if(firstMatch)state.activeSlug=firstMatch;
    }

    $$('.star-cluster-pill',starSection).forEach(b=>{
      const on=b.dataset.starCluster===state.cluster;
      b.classList.toggle('is-active',on);
      b.setAttribute('aria-pressed',String(on));
    });

    const selSlug=state.activeSlug;
    const {clusterNeighbors,labelNeighbors}=getNeighbors(selSlug);
    const neighborSet=new Set([...clusterNeighbors,...labelNeighbors]);

    const linksLayer=$('#constellation-links',starSection);
    const nodesLayer=$('#constellation-nodes',starSection);
    const selNode=starNodeBySlug.get(selSlug);

    if(linksLayer){
      let arcs=[];
      if(activeCluster){
        const clNodes=activeCluster.slugs.map(s=>starNodeBySlug.get(s)).filter(Boolean).sort((a,b)=>a.x-b.x);
        for(let i=0;i<clNodes.length-1;i++){
          arcs.push(`<path class="constellation-link is-cluster-arc" d="${curveArcPath(clNodes[i],clNodes[i+1],i%2===0?1:-1)}"/>`);
        }
      }
      if(selNode){
        clusterNeighbors.map(s=>starNodeBySlug.get(s)).filter(Boolean).forEach((t,i)=>{
          arcs.push(`<path class="constellation-link" d="${curveArcPath(selNode,t,i%2===0?1:-1)}"/>`);
        });
        labelNeighbors.map(s=>starNodeBySlug.get(s)).filter(Boolean).forEach((t,i)=>{
          arcs.push(`<path class="constellation-link is-label-link" d="${curveArcPath(selNode,t,i%2===0?-1:1)}"/>`);
        });
      }
      linksLayer.innerHTML=arcs.join('');
    }

    if(nodesLayer){
      nodesLayer.innerHTML=starNodes.map(n=>{
        const sig=getPostSignals(n.slug);
        const dimOut=!matchingSet.has(n.slug);
        const dimCluster=clusterSet&&!clusterSet.has(n.slug);
        const isAct=n.slug===selSlug;
        const isNbr=neighborSet.has(n.slug)||(clusterSet&&clusterSet.has(n.slug)&&!isAct);
        const cls=[
          'star-node',
          isAct?'is-active':'',
          isNbr?'is-neighbor':'',
          dimCluster?'is-dimmed':'',
          dimOut?'is-filtered-dim':''
        ].filter(Boolean).join(' ');
        // Smart collision-aware label placement
        let lblAnchor='start',lblX=n.x+(n.r+8),lblY=n.y+4;
        if(n.x>785){lblAnchor='end';lblX=n.x-(n.r+8);}
        else if(n.y<74){lblAnchor='middle';lblX=n.x;lblY=n.y+(n.r+16);}
        else if(n.y>388){lblAnchor='middle';lblX=n.x;lblY=n.y-(n.r+10);}
        return`<g class="${cls}" data-star-slug="${escapeHtml(n.slug)}" role="button" tabindex="${dimOut?-1:0}" aria-label="${escapeHtml(n.post.title)}（${escapeHtml(n.post.date)}，${n.post.readingTime} 分钟）">
          <circle cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="19" fill="transparent"/>
          ${isAct?`<circle class="star-active-halo" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(n.r+11).toFixed(1)}"/><circle class="star-active-ring" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(n.r+6.5).toFixed(1)}"/>`:''}
          ${sig.starred?`<circle class="star-node-ring" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${(n.r+4.2).toFixed(1)}"/>`:''}
          <circle class="star-node-core star-cat-${n.cat}" cx="${n.x.toFixed(1)}" cy="${n.y.toFixed(1)}" r="${n.r.toFixed(1)}"/>
          <text class="star-node-label" x="${lblX.toFixed(1)}" y="${lblY.toFixed(1)}" text-anchor="${lblAnchor}">${escapeHtml(n.post.title)}</text>
        </g>`;
      }).join('');
    }

    const inspector=$('#star-inspector',starSection);
    const activePost=postBySlug.get(selSlug)||posts[0];
    if(inspector&&activePost){
      const sig=getPostSignals(activePost.slug);
      const numStr=String(sig.num).padStart(2,'0');
      const relSlugs=[...clusterNeighbors,...labelNeighbors].slice(0,5);
      const relChips=relSlugs.map(rs=>{
        const rp=postBySlug.get(rs);
        return rp?`<button type="button" class="star-rel-chip" data-jump-star="${escapeHtml(rs)}">${clusterNeighbors.includes(rs)?'✦':'◇'} ${escapeHtml(rp.title)}</button>`:'';
      }).join('');
      inspector.innerHTML=`
        <div class="star-inspector-thumb">${coverPlateHtml(activePost)}</div>
        <div class="star-inspector-body">
          <div class="archive-peek-meta">№ ${numStr} · ${escapeHtml((activePost.date||'').replace(/-/g,'.'))} · ${(activePost.chars||0).toLocaleString()} 字 · ${activePost.readingTime||1} 分钟${sig.warning?` · ${escapeHtml(sig.warning)}`:''}</div>
          <h3>${escapeHtml(activePost.title)}</h3>
          <p>${escapeHtml(activePost.excerpt||'')}</p>
          <div class="archive-peek-tags">${sig.clusters.map(c=>`<span class="is-cluster">${escapeHtml(c.name)}</span>`).join('')}${(activePost.labels||[]).map(l=>`<span>${escapeHtml(l)}</span>`).join('')}</div>
          ${relChips?`<div class="star-relations"><small>关联星轨：</small>${relChips}</div>`:''}
          <div class="archive-peek-foot">
            <a href="${escapeHtml(activePost.url)}" data-link>进入阅读 ↗</a>
            <button type="button" class="archive-peek-star${sig.starred?' is-on':''}" data-peek-star="${escapeHtml(activePost.slug)}" aria-pressed="${sig.starred}">${sig.starred?'★ 已加星':'☆ 留一颗星'}</button>
          </div>
        </div>`;
    }
  };

  const renderAll=()=>{
    const matching=posts.filter(matchesPost);
    const totalChars=matching.reduce((acc,p)=>acc+(p.chars||0),0);
    const avgMin=matching.length?Math.round(matching.reduce((acc,p)=>acc+(p.readingTime||0),0)/matching.length):0;

    const sumEl=$('#archive-summary',consoleEl);
    if(sumEl){
      sumEl.textContent=`显示 ${matching.length} / ${posts.length} 篇 · ${totalChars.toLocaleString()} 字 · 平均 ${avgMin} 分钟`;
    }
    const hasFilter=state.len!=='all'||state.starred||state.unread||state.safe;
    const resetBtn=$('#archive-reset',consoleEl);
    if(resetBtn)resetBtn.hidden=!hasFilter;

    $$('[data-arch-view]',consoleEl).forEach(b=>{
      const on=b.dataset.archView===state.view;
      b.classList.toggle('is-active',on);
      b.setAttribute('aria-selected',String(on));
    });
    $$('[data-arch-sort]',consoleEl).forEach(b=>{
      const on=b.dataset.archSort===state.sort;
      b.classList.toggle('is-active',on);
      b.setAttribute('aria-pressed',String(on));
    });
    $$('[data-arch-len]',consoleEl).forEach(b=>{
      const on=b.dataset.archLen===state.len;
      b.classList.toggle('is-active',on);
      b.setAttribute('aria-pressed',String(on));
    });
    $$('[data-arch-flag]',consoleEl).forEach(b=>{
      const on=!!state[b.dataset.archFlag];
      b.classList.toggle('is-active',on);
      b.setAttribute('aria-pressed',String(on));
    });
    $$('.pulse-cell',consoleEl).forEach(cell=>{
      cell.classList.toggle('is-focus',cell.dataset.month===state.focusMonth);
    });

    const sorted=matching.slice().sort((a,b)=>{
      const cmp=(a.date||'').localeCompare(b.date||'');
      return state.sort==='desc'?-cmp:cmp;
    });
    const yearOrder=state.sort==='desc'?years.slice().reverse():years.slice();
    const byYear=new Map(yearOrder.map(y=>[y,[]]));
    sorted.forEach(p=>{
      const y=(p.date||'').slice(0,4);
      if(!byYear.has(y))byYear.set(y,[]);
      byYear.get(y).push(p);
    });

    yearsNav.innerHTML=yearOrder.map(y=>{
      const c=(byYear.get(y)||[]).length;
      return`<a href="#y${y}"${c===0?' style="opacity:.45"':''}><span>${y}</span><b>${c} 篇</b></a>`;
    }).join('');

    const yearHtml=yearOrder.map(y=>{
      const items=byYear.get(y)||[];
      if(!items.length)return'';
      const rows=items.map(p=>{
        const sig=getPostSignals(p.slug);
        const numStr=String(sig.num).padStart(2,'0');
        const mmdd=(p.date||'').slice(5).replace('-','.');
        const ym=(p.date||'').slice(0,7);
        const firstLabel=(p.labels||[])[0]||'';
        return`<li class="arch-row" data-slug="${escapeHtml(p.slug)}" data-month="${escapeHtml(ym)}">
          <time>${escapeHtml(mmdd)}</time>
          <div class="arch-row-main">
            <a href="${escapeHtml(p.url)}" data-link>${escapeHtml(p.title)}</a>
            <div class="arch-row-sub">
              <span>№ ${numStr}</span>
              <span>${p.readingTime||1} 分钟</span>
              <span>${(p.chars||0).toLocaleString()} 字</span>
              ${sig.starred?'<span class="arch-star" title="已加星">★</span>':''}
              ${sig.read?'<span class="arch-read">曾翻阅</span>':''}
              ${sig.warning?`<span class="arch-warn">${escapeHtml(sig.warning)}</span>`:''}
            </div>
          </div>
          <span class="archive-label">${escapeHtml(firstLabel)}</span>
          <button type="button" class="arch-peek-btn" aria-expanded="false" aria-label="展开《${escapeHtml(p.title)}》摘要">▾</button>
        </li>`;
      }).join('');
      return`<section class="archive-year" id="y${y}"><h2>${y}</h2><ol>${rows}</ol></section>`;
    }).join('');

    listHost.innerHTML=yearHtml+'<div class="archive-empty" id="archive-empty"'+(sorted.length?' hidden':'')+'>没有符合当前筛选条件的碎片 (´･ω･`)<button type="button" data-empty-reset="1">重置全部条件</button></div>';

    const isConst=(state.view==='constellation');
    wrap.hidden=isConst;
    starSection.hidden=!isConst;

    if(sorted.length&&(!sorted.some(p=>p.slug===state.activeSlug))){
      state.activeSlug=sorted[0].slug;
    }
    renderPeekCard(state.activeSlug);
    if(isConst)renderConstellation();
    updateScrollMetrics();
  };

  consoleEl.addEventListener('click',e=>{
    const viewBtn=e.target.closest('[data-arch-view]');
    if(viewBtn){SFX.play('tick');state.view=viewBtn.dataset.archView;renderAll();return;}
    const sortBtn=e.target.closest('[data-arch-sort]');
    if(sortBtn){SFX.play('tick');state.sort=sortBtn.dataset.archSort;renderAll();return;}
    const lenBtn=e.target.closest('[data-arch-len]');
    if(lenBtn){
      SFX.play('tick');
      const next=lenBtn.dataset.archLen;
      state.len=(next===state.len&&next!=='all')?'all':next;
      renderAll();return;
    }
    const flagBtn=e.target.closest('[data-arch-flag]');
    if(flagBtn){
      SFX.play('tick');
      const k=flagBtn.dataset.archFlag;
      state[k]=!state[k];
      renderAll();return;
    }
    if(e.target.closest('#archive-reset')){
      SFX.play('tick');
      state.len='all';state.starred=false;state.unread=false;state.safe=false;state.focusMonth='';
      renderAll();return;
    }
    const pulse=e.target.closest('.pulse-cell[data-month]');
    if(pulse&&!pulse.disabled){
      SFX.play('tick');
      const ym=pulse.dataset.month;
      state.focusMonth=ym;
      if(state.view!=='spine')state.view='spine';
      renderAll();
      const targetRow=$(`li.arch-row[data-month="${ym}"]`,listHost);
      if(targetRow){
        targetRow.classList.add('is-pulsed');
        if(typeof targetRow.scrollIntoView==='function'){
          try{targetRow.scrollIntoView({behavior:reduced?'auto':'smooth',block:'center'});}catch(err){}
        }
        renderPeekCard(targetRow.dataset.slug);
        setTimeout(()=>targetRow.classList.remove('is-pulsed'),1500);
      }else{
        toast('当前筛选下该月暂无篇目 · 可点重置条件查看 (´･ω･`)');
      }
    }
  });

  listHost.addEventListener('pointerover',e=>{
    const row=e.target.closest('li.arch-row[data-slug]');
    if(row&&row.dataset.slug!==state.activeSlug)renderPeekCard(row.dataset.slug);
  });
  listHost.addEventListener('focusin',e=>{
    const row=e.target.closest('li.arch-row[data-slug]');
    if(row&&row.dataset.slug!==state.activeSlug)renderPeekCard(row.dataset.slug);
  });

  listHost.addEventListener('click',e=>{
    if(e.target.closest('[data-empty-reset]')){
      SFX.play('tick');
      state.len='all';state.starred=false;state.unread=false;state.safe=false;state.focusMonth='';
      renderAll();return;
    }
    const peekBtn=e.target.closest('.arch-peek-btn');
    if(peekBtn){
      SFX.play('tick');
      const row=peekBtn.closest('li.arch-row[data-slug]');
      if(!row)return;
      const existing=$('.arch-inline-drawer',row);
      if(existing){
        existing.remove();
        peekBtn.setAttribute('aria-expanded','false');
        peekBtn.textContent='▾';
      }else{
        const post=postBySlug.get(row.dataset.slug);
        if(!post)return;
        const drawer=document.createElement('div');
        drawer.className='arch-inline-drawer';
        drawer.innerHTML=`${coverPlateHtml(post)}<div><p>${escapeHtml(post.excerpt||'')}</p><a href="${escapeHtml(post.url)}" data-link>阅读全文 ↗</a></div>`;
        row.appendChild(drawer);
        peekBtn.setAttribute('aria-expanded','true');
        peekBtn.textContent='▴';
      }
    }
  });

  explorer.addEventListener('click',e=>{
    const starBtn=e.target.closest('[data-peek-star]');
    if(starBtn){
      const on=togglePostStar(starBtn.dataset.peekStar);
      SFX.play(on?'star':'unstar');
      toast(on?'已为这篇作品留下一颗星 ★':'已移出星标收藏 ☆');
      renderAll();
    }
  });

  starSection.addEventListener('click',e=>{
    const clBtn=e.target.closest('[data-star-cluster]');
    if(clBtn){
      SFX.play('constellation');
      const next=clBtn.dataset.starCluster;
      state.cluster=(next===state.cluster&&next!=='all')?'all':next;
      renderConstellation();
      return;
    }
    const node=e.target.closest('[data-star-slug]');
    if(node){
      SFX.play('constellation');
      const nextSlug=node.dataset.starSlug;
      const cl=state.cluster!=='all'?STORY_CLUSTERS.find(c=>c.id===state.cluster):null;
      if(cl&&!cl.slugs.includes(nextSlug))state.cluster='all';
      state.activeSlug=nextSlug;
      renderConstellation();
      return;
    }
    const jump=e.target.closest('[data-jump-star]');
    if(jump){
      SFX.play('constellation');
      const nextSlug=jump.dataset.jumpStar;
      const cl=state.cluster!=='all'?STORY_CLUSTERS.find(c=>c.id===state.cluster):null;
      if(cl&&!cl.slugs.includes(nextSlug))state.cluster='all';
      state.activeSlug=nextSlug;
      renderConstellation();
    }
  });

  starSection.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      const activeCluster=state.cluster!=='all'?STORY_CLUSTERS.find(c=>c.id===state.cluster):null;
      const clusterSet=activeCluster?new Set(activeCluster.slugs):null;
      const visible=starNodes.filter(n=>matchesPost(n.post)&&(!clusterSet||clusterSet.has(n.slug))).sort((a,b)=>a.x-b.x);
      if(!visible.length)return;
      const cur=Math.max(0,visible.findIndex(n=>n.slug===state.activeSlug));
      const next=(cur+(e.key==='ArrowRight'?1:-1)+visible.length)%visible.length;
      SFX.play('constellation');
      state.activeSlug=visible[next].slug;
      renderConstellation();
      $(`[data-star-slug="${state.activeSlug}"]`,starSection)?.focus?.();
      return;
    }
    if(e.key!=='Enter'&&e.key!==' ')return;
    const node=e.target.closest('[data-star-slug]');
    if(node){
      e.preventDefault();
      SFX.play('constellation');
      state.activeSlug=node.dataset.starSlug;
      renderConstellation();
    }
  });

  window.LensStarJumpRandom=()=>{
    const activeCluster=state.cluster!=='all'?STORY_CLUSTERS.find(c=>c.id===state.cluster):null;
    const clusterSet=activeCluster?new Set(activeCluster.slugs):null;
    const pool=starNodes.filter(n=>matchesPost(n.post)&&(!clusterSet||clusterSet.has(n.slug))&&n.slug!==state.activeSlug);
    if(!pool.length)return false;
    const pick=pool[Math.floor(Math.random()*pool.length)];
    state.activeSlug=pick.slug;
    renderConstellation();
    toast(`星域漫游 · 跃迁至「${pick.post.title}」✦`,2200);
    return true;
  };

  renderAll();
}
let artifactClockTimer=null,stop404Game=null,stopArtifactLoop=null;
function mountArtifactRoom(root=document){
  stopArtifactLoop?.();stopArtifactLoop=null;
  const model=$('#reliquary-object',root);
  if(model&&model.dataset.bound!=='1'){
    model.dataset.bound='1';
    const stage=$('#artifact-stage',root),shock=$('.artifact-shockwave',root);
    const status=$('#reliquary-status',root),anglesEl=$('#reliquary-angles',root),modeEl=$('#reliquary-mode',root);
    const wakeBtn=$('#reliquary-wake',root),orbitBtn=$('#reliquary-orbit',root),resetBtn=$('#reliquary-reset',root);
    const controlsWrap=$('.artifact-controls',root);
    let drag=false,lastX=0,lastY=0,downX=0,downY=0,moved=false,suppressClick=false,pointerId=null,resetMoveTimer=0;
    let rx=-23,ry=28,vx=0,vy=0,orbitOn=!reduced,resetTarget=null,inViewport=true,raf=0,lastAngleText='';
    let gyroBound=true,gxOff=0,gyOff=0;

    let gyroBtn=$('#reliquary-gyro',root);
    if(!gyroBtn&&controlsWrap&&Sensors.isSupported()&&(Sensors.isTouchLike()||Sensors.needsPermission()||Sensors.isLive())){
      gyroBtn=document.createElement('button');
      gyroBtn.type='button';
      gyroBtn.className='artifact-ctrl-btn';
      gyroBtn.id='reliquary-gyro';
      gyroBtn.textContent='体感';
      gyroBtn.title='开启或校准手机陀螺仪控制 3D 档案匣';
      controlsWrap.appendChild(gyroBtn);
    }

    const syncTelemetry=(t)=>{
      const effRx=Math.max(-74,Math.min(74,rx+gxOff));
      const effRy=ry+gyOff;
      const irx=Math.round(effRx);
      let nry=Math.round(effRy%360);if(nry>180)nry-=360;if(nry<-180)nry+=360;
      const degTxt=`RX ${irx>=0?'+':''}${String(irx).padStart(2,'0')}° · RY ${nry>=0?'+':'-'}${String(Math.abs(nry)).padStart(3,'0')}°`;
      if(anglesEl&&degTxt!==lastAngleText){lastAngleText=degTxt;anglesEl.textContent=degTxt}
      const awake=model.classList.contains('reliquary-awake');
      const innerX=effRx*-.75+18+Math.sin(t*1.3)*(awake?14:6);
      const innerY=effRy*-.85+(awake?t*34:t*9);
      const sheenX=50+Math.sin(effRy*Math.PI/180)*34;
      const sheenY=50-Math.sin(effRx*Math.PI/180)*34;
      const targetEl=stage||model;
      targetEl.style.setProperty('--model-x',effRx.toFixed(2)+'deg');
      targetEl.style.setProperty('--model-y',effRy.toFixed(2)+'deg');
      targetEl.style.setProperty('--inner-x',innerX.toFixed(2)+'deg');
      targetEl.style.setProperty('--inner-y',innerY.toFixed(2)+'deg');
      targetEl.style.setProperty('--sheen-x',sheenX.toFixed(1)+'%');
      targetEl.style.setProperty('--sheen-y',sheenY.toFixed(1)+'%');
    };
    const setAngle=(x,y)=>{
      rx=Math.max(-74,Math.min(74,x));
      ry=y;
      syncTelemetry(performance.now()*.001);
    };
    const updateModeLabel=()=>{
      const awake=model.classList.contains('reliquary-awake');
      const gyroLive=gyroBound&&Sensors.isLive()&&Sensors.isEnabled();
      if(modeEl)modeEl.textContent=awake?'RESONATING // AWAKE':(gyroLive?'GYRO // LINKED':(orbitOn?'ORBIT // IDLE':'STATIC // HOLD'));
      if(orbitBtn){orbitBtn.classList.toggle('is-on',orbitOn);orbitBtn.setAttribute('aria-pressed',String(orbitOn))}
      if(wakeBtn){wakeBtn.classList.toggle('is-on',awake);wakeBtn.setAttribute('aria-pressed',String(awake))}
      if(gyroBtn){
        const on=gyroBound&&Sensors.isEnabled()&&(Sensors.isLive()||Sensors.isActive());
        gyroBtn.classList.toggle('is-on',on);
        gyroBtn.setAttribute('aria-pressed',String(on));
        gyroBtn.textContent=Sensors.isLive()&&gyroBound?'体感 ✓':'体感';
      }
    };
    const triggerShockwave=()=>{
      if(!shock||reduced)return;
      shock.classList.remove('is-burst');
      void shock.offsetWidth;
      shock.classList.add('is-burst');
    };
    const tick=(now)=>{
      if(!document.contains(model)){raf=0;return}
      const t=now*.001;
      let gyroSettling=false;
      if(inViewport&&!document.hidden){
        if(resetTarget){
          rx+=(resetTarget.rx-rx)*.14;
          ry+=(resetTarget.ry-ry)*.14;
          if(Math.abs(resetTarget.rx-rx)<.15&&Math.abs(resetTarget.ry-ry)<.15){
            rx=resetTarget.rx;ry=resetTarget.ry;resetTarget=null;
          }
        }else if(!drag){
          if(Math.abs(vx)>.05||Math.abs(vy)>.05){
            rx=Math.max(-74,Math.min(74,rx+vx));
            ry+=vy;
            vx*=.93;vy*=.93;
          }else if(orbitOn&&!reduced){
            const awake=model.classList.contains('reliquary-awake');
            ry+=awake?.34:.14;
            rx=-21+Math.sin(t*(awake?1.35:.65))*(awake?11:5.5);
          }
        }
        const tilt=gyroBound?Sensors.getTilt():null;
        const targetGx=tilt?.live&&!drag?-tilt.y*22:0;
        const targetGy=tilt?.live&&!drag?tilt.x*28:0;
        if(tilt?.live&&!drag){
          gxOff+=(targetGx-gxOff)*.22;
          gyOff+=(targetGy-gyOff)*.22;
        }else{
          gxOff*=.86;
          gyOff*=.86;
        }
        syncTelemetry(t);
        gyroSettling=Math.abs(targetGx-gxOff)>.08||Math.abs(targetGy-gyOff)>.08;
      }
      const hasGyroMotion=gyroBound&&Sensors.isLive()&&(gyroSettling||Math.abs(gxOff)>.08||Math.abs(gyOff)>.08);
      if(!reduced&&(orbitOn||drag||resetTarget||Math.abs(vx)>.05||Math.abs(vy)>.05||model.classList.contains('reliquary-awake')||hasGyroMotion)){
        raf=requestAnimationFrame(tick);
      }else{
        raf=0;
      }
    };
    const ensureLoop=()=>{if(!raf&&!reduced)raf=requestAnimationFrame(tick)};
    let io=null;
    if(typeof IntersectionObserver==='function'&&stage){
      io=new IntersectionObserver(es=>{
        inViewport=!!es[0]?.isIntersecting;
        if(inViewport)ensureLoop();
      },{threshold:0.05});
      io.observe(stage);
    }
    const unsubGyro=Sensors.subscribe(()=>{
      updateModeLabel();
      if(inViewport)ensureLoop();
    });
    const unsubGyroState=Sensors.onStateChange(updateModeLabel);
    stopArtifactLoop=()=>{cancelAnimationFrame(raf);raf=0;io?.disconnect();unsubGyro();unsubGyroState()};

    if(!model.hasAttribute('tabindex'))model.setAttribute('tabindex','0');
    if(!model.hasAttribute('aria-label'))model.setAttribute('aria-label','3D 档案匣模型：拖动、倾斜手机或使用方向键旋转，回车或点击唤醒');

    stage?.addEventListener('pointermove',e=>{
      if(drag||e.pointerType==='touch')return;
      const r=stage.getBoundingClientRect();
      if(!r.width||!r.height)return;
      stage.style.setProperty('--stage-gx',(((e.clientX-r.left)/r.width)*100).toFixed(1)+'%');
      stage.style.setProperty('--stage-gy',(((e.clientY-r.top)/r.height)*100).toFixed(1)+'%');
    },{passive:true});

    model.addEventListener('pointerdown',e=>{
      if(drag||e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0))return;
      resetTarget=null;vx=vy=0;clearTimeout(resetMoveTimer);
      drag=true;moved=false;suppressClick=false;pointerId=e.pointerId;lastX=downX=e.clientX;lastY=downY=e.clientY;
      model.setPointerCapture?.(e.pointerId);
      ensureLoop();
    });
    model.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==pointerId)return;
      const dx=e.clientX-lastX,dy=e.clientY-lastY;
      lastX=e.clientX;lastY=e.clientY;
      if(Math.hypot(e.clientX-downX,e.clientY-downY)>14)moved=true;
      if(!moved)return;
      vx=-dy*.42;vy=dx*.52;
      setAngle(rx-dy*.55,ry+dx*.65);
    });
    const stop=e=>{
      if(!drag||e.pointerId!==pointerId)return;
      if(e.type==='pointerup'&&Math.hypot(e.clientX-downX,e.clientY-downY)>14)moved=true;
      suppressClick=moved;
      drag=false;pointerId=null;
      if(!moved)vx=vy=0;
      clearTimeout(resetMoveTimer);
      resetMoveTimer=setTimeout(()=>{suppressClick=false;moved=false},400);
      ensureLoop();
    };
    model.addEventListener('pointerup',stop);model.addEventListener('pointercancel',stop);model.addEventListener('lostpointercapture',stop);

    const toggleAwake=()=>{
      const awake=model.classList.toggle('reliquary-awake');
      model.setAttribute('aria-pressed',String(awake));
      SFX.play(awake?'awake':'sleep');
      triggerShockwave();
      updateModeLabel();
      ensureLoop();
      if(status)status.textContent=awake?'核心共振中 · 检测到 41 处梦境残响':'信号重新沉入静默';
      toast(awake?'档案匣已唤醒：内层星核正在共鸣 ✦':'档案匣重新沉入静默。');
    };
    model.addEventListener('click',e=>{if(e.detail!==0&&suppressClick){suppressClick=false;moved=false;return}toggleAwake()});
    wakeBtn?.addEventListener('click',toggleAwake);
    orbitBtn?.addEventListener('click',()=>{
      SFX.play('tick');
      orbitOn=!orbitOn;
      updateModeLabel();
      ensureLoop();
      if(status)status.textContent=orbitOn?'漂浮巡航中 · 拖动或点击唤醒':'已锁定当前视角 · 手动检验模式';
    });
    resetBtn?.addEventListener('click',()=>{
      SFX.play('lock');
      vx=vy=0;gxOff=0;gyOff=0;
      Sensors.calibrate();
      const normY=((ry%360)+360)%360;
      ry=normY>180?normY-360:normY;
      resetTarget={rx:-23,ry:28};
      if(reduced){resetTarget=null;setAngle(-23,28)}
      ensureLoop();
      if(status)status.textContent='视角与陀螺仪已归位 · 等待触碰';
    });
    gyroBtn?.addEventListener('click',async()=>{
      if(Sensors.needsPermission()&&Sensors.getPermissionState()!=='granted'){
        const res=await Sensors.requestAndEnable();
        if(!res.ok){
          SFX.play('glitch');
          toast('未能获取传感器权限 · 请检查浏览器运动与方向访问设置');
          return;
        }
        gyroBound=true;
        SFX.play('lock');
        updateModeLabel();
        ensureLoop();
        toast('陀螺仪已连接 · 轻轻倾斜手机即可转动档案匣 ⌖');
        return;
      }
      if(!Sensors.isEnabled()){
        Sensors.setEnabled(true);
        gyroBound=true;
        SFX.play('lock');
        toast('体感传感器已开启并校准 ⌖');
      }else if(gyroBound){
        Sensors.calibrate();
        SFX.play('lock');
        toast(Sensors.isLive()?'已重新校准当前握持零点 ⌖':'体感已待命 · 检测到移动设备姿态后自动响应 ⌖');
      }else{
        gyroBound=true;
        Sensors.calibrate();
        SFX.play('lock');
        toast('档案匣已重新锁定体感倾斜 ⌖');
      }
      updateModeLabel();
      ensureLoop();
    });
    model.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'){e.preventDefault();SFX.play('tick');resetTarget=null;setAngle(rx,ry-14)}
      else if(e.key==='ArrowRight'){e.preventDefault();SFX.play('tick');resetTarget=null;setAngle(rx,ry+14)}
      else if(e.key==='ArrowUp'){e.preventDefault();SFX.play('tick');resetTarget=null;setAngle(rx+12,ry)}
      else if(e.key==='ArrowDown'){e.preventDefault();SFX.play('tick');resetTarget=null;setAngle(rx-12,ry)}
      else if(e.key==='0'||e.key.toLowerCase()==='r'){e.preventDefault();resetBtn?.click()}
      else if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleAwake()}
    });
    updateModeLabel();
    syncTelemetry(performance.now()*.001);
    ensureLoop();
  }
  const grid=$('#hermann-grid',root),toggle=$('#illusion-reveal',root),caption=$('#illusion-caption',root),card=$('.illusion-card',root);
  if(grid&&toggle&&grid.dataset.bound!=='1'){
    grid.dataset.bound='1';
    const MODES={
      classic:{
        label:'经典格',
        tip:'赫尔曼栅格 · 拖动准星可隔离观察',
        idle:'盯住一个交点。视线边缘也许会浮出暗色的点 (⊙_⊙)?',
        aim:'采样镜已对准这处交点 · 留意余光里的其他路口 ( ﾟдﾟ)',
        revealed:'真相：交点里空无一物！遮住周围方块，侧抑制错觉立刻消散 ( •̀ ω •́ )✧'
      },
      scintillating:{
        label:'闪烁格',
        tip:'Ninio 闪烁栅格 · 扫视白点阵列',
        idle:'黑点是不是在眼角余光里一闪一闪地跳舞？ (・ω・；)',
        aim:'只盯住准星中央的白点，外围小圆仍像在闪烁对不对 (⊙_⊙)',
        revealed:'真相：所有小圆原本都是纯白的，闪烁只源自视网膜边缘对比 (๑•̀ㅂ•́)و✧'
      },
      inverted:{
        label:'反相格',
        tip:'反相赫尔曼栅格 · 明暗倒置',
        idle:'换成深墨走廊后，交叉口是否浮出了柔和的白光？ (´･ω･`)?',
        aim:'深色走廊也能诱发侧抑制，只是方向反了过来 ( ˘͈ ᵕ ˘͈ )',
        revealed:'真相：整条走廊亮度完全一致，那束光只亮在视野里 ✨'
      }
    };
    let mode=grid.dataset.mode&&MODES[grid.dataset.mode]?grid.dataset.mode:'classic';
    let aiming=false;

    if(card){
      const copy=$('.illusion-copy',card);
      const secNo=copy?.querySelector('.section-no');
      if(copy&&secNo&&!$('.illusion-head-row',copy)){
        const row=document.createElement('div');
        row.className='illusion-head-row';
        secNo.parentNode.insertBefore(row,secNo);
        row.appendChild(secNo);
        const modesWrap=document.createElement('div');
        modesWrap.className='illusion-modes';
        modesWrap.setAttribute('role','group');
        modesWrap.setAttribute('aria-label','切换错觉标本模式');
        modesWrap.innerHTML=Object.entries(MODES).map(([k,m])=>`<button type="button" class="illusion-mode-btn${k===mode?' is-active':''}" data-illusion-mode="${k}" aria-pressed="${k===mode?'true':'false'}">${m.label}</button>`).join('');
        row.appendChild(modesWrap);
      }
      if(!$('.illusion-foot',card)){
        const foot=document.createElement('div');
        foot.className='illusion-foot';
        toggle.parentNode.insertBefore(foot,toggle);
        foot.appendChild(toggle);
        const tip=document.createElement('span');
        tip.className='illusion-tip';tip.id='illusion-tip';
        tip.textContent=MODES[mode].tip;
        foot.appendChild(tip);
      }
    }
    if(!$('.hermann-reticle',grid)){
      const ret=document.createElement('div');
      ret.className='hermann-reticle';
      ret.setAttribute('aria-hidden','true');
      grid.appendChild(ret);
    }

    const tipEl=$('#illusion-tip',card||root);
    const syncText=()=>{
      const on=grid.classList.contains('illusion-revealed');
      const m=MODES[mode];
      toggle.setAttribute('aria-pressed',String(on));
      toggle.innerHTML=on?'收起采样镜 <span>↶</span>':'隔离交点验证 <span>↗</span>';
      if(tipEl)tipEl.textContent=m.tip;
      if(caption)caption.textContent=on?m.revealed:(aiming?m.aim:m.idle);
    };
    const updateSpot=(e)=>{
      const r=grid.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const x=Math.max(8,Math.min(92,((e.clientX-r.left)/r.width)*100));
      const y=Math.max(12,Math.min(88,((e.clientY-r.top)/r.height)*100));
      grid.style.setProperty('--hx',x.toFixed(1)+'%');
      grid.style.setProperty('--hy',y.toFixed(1)+'%');
    };
    grid.addEventListener('pointerdown',e=>{SFX.play('tick');aiming=true;grid.classList.add('is-aiming');updateSpot(e);syncText()});
    grid.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'&&!e.buttons)return;
      if(!aiming){aiming=true;grid.classList.add('is-aiming');syncText()}
      updateSpot(e);
    },{passive:true});
    grid.addEventListener('pointerleave',()=>{
      aiming=false;grid.classList.remove('is-aiming');syncText();
    });
    toggle.addEventListener('click',()=>{
      const on=grid.classList.toggle('illusion-revealed');
      SFX.play(on?'lock':'close');
      syncText();
    });
    card?.querySelectorAll('.illusion-mode-btn').forEach(btn=>btn.addEventListener('click',()=>{
      const next=btn.dataset.illusionMode;
      if(!MODES[next])return;
      SFX.play('tick');
      mode=next;
      grid.dataset.mode=mode;
      grid.classList.remove('illusion-revealed');
      card.querySelectorAll('.illusion-mode-btn').forEach(b=>{
        const act=b.dataset.illusionMode===mode;
        b.classList.toggle('is-active',act);
        b.setAttribute('aria-pressed',String(act));
      });
      syncText();
    }));
    syncText();
  }
  if($('#archive-clock',root)&&!artifactClockTimer){const tick=()=>{const el=$('#archive-clock');if(!el)return;const d=new Date();el.dateTime=d.toISOString();el.textContent=new Intl.DateTimeFormat('zh-CN',{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(d)};tick();artifactClockTimer=setInterval(tick,1000)}
}
const FOOTER_WHISPERS=[
  '(っ˘ω˘ς ) zzz… 今天也请在温暖的地方做个好梦。',
  '( ˘͈ ᵕ ˘͈ ) 窗外下起电子雪的时候，台灯还在这里亮着。',
  '(๑•̀ㅂ•́)و✧ 又把一片闪烁的记忆放进档案匣里啦。',
  '(´･ω･`)? 刚才天花板上是不是游过去了一条蓝色的鱼……',
  '(つ✧ω✧)つ 点一点终端的 SYSTEM.LOG，也许会听到低语。',
  '(｡•ᴗ-)✧ 愿你在漫长夜色里，总能摸到口袋里的那颗星。'
];
function bindFooterKaomojis(root=document){
  $$('.footer-kaomoji',root).forEach(el=>{
    if(el.dataset.bound==='1')return;
    el.dataset.bound='1';
    el.setAttribute('role','button');
    el.setAttribute('tabindex','0');
    el.title='点一点换一句夜话';
    let wi=Math.max(0,FOOTER_WHISPERS.indexOf(el.textContent.trim()));
    const cycle=()=>{
      SFX.play('constellation');
      wi=(wi+1)%FOOTER_WHISPERS.length;
      el.textContent=FOOTER_WHISPERS[wi];
    };
    el.addEventListener('click',cycle);
    el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cycle()}});
  });
}
function mount404Game(root=document){
  const canvas=$('#lost-signal-canvas',root);if(!canvas||canvas.dataset.bound==='1')return;canvas.dataset.bound='1';
  const ctx=canvas.getContext('2d');if(!ctx)return;const W=720,H=300,status=$('#signal-status',root),scoreEl=$('#signal-score',root),startBtn=$('#signal-start',root);
  const ctrlWrap=$('.signal-game-controls',root);
  let gyroBtn=$('#signal-gyro',root);
  if(!gyroBtn&&ctrlWrap&&Sensors.isSupported()&&(Sensors.isTouchLike()||Sensors.needsPermission()||Sensors.isLive())){
    gyroBtn=document.createElement('button');
    gyroBtn.type='button';
    gyroBtn.className='artifact-ctrl-btn';
    gyroBtn.id='signal-gyro';
    gyroBtn.textContent='⌖ 体感驾驶';
    gyroBtn.title='开启或校准手机倾斜驾驶';
    startBtn?.after(gyroBtn);
  }
  const syncGameGyro=()=>{
    if(!gyroBtn)return;
    const on=Sensors.isEnabled()&&(Sensors.isLive()||Sensors.isActive());
    gyroBtn.classList.toggle('is-on',on);
    gyroBtn.setAttribute('aria-pressed',String(on));
    gyroBtn.textContent=Sensors.isLive()?'⌖ 体感 ✓':'⌖ 体感驾驶';
  };
  const unsubGameGyro=Sensors.onStateChange(syncGameGyro);
  syncGameGyro();
  gyroBtn?.addEventListener('click',async()=>{
    if(Sensors.needsPermission()&&Sensors.getPermissionState()!=='granted'){
      const res=await Sensors.requestAndEnable();
      if(!res.ok){SFX.play('glitch');toast('未能获取传感器权限 · 请检查浏览器运动与方向访问设置');return}
      SFX.play('lock');
      syncGameGyro();
      toast('倾斜手机即可驾驶信号艇收集光点 ⌖');
      return;
    }
    if(!Sensors.isEnabled()){
      Sensors.setEnabled(true);SFX.play('lock');toast('体感驾驶已开启并校准 ⌖');
    }else{
      Sensors.calibrate();SFX.play('lock');toast(Sensors.isLive()?'已重新校准倾斜驾驶零点 ⌖':'体感已待命 · 倾斜设备即可控制');
    }
    syncGameGyro();
  });

  let active=false,raf=0,last=0,left=25,score=0,player={x:90,y:H/2},target={x:90,y:H/2},keys={},shards=[],hazards=[],stars=[];
  const rand=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function reset(){score=0;left=25;player={x:80,y:H/2};target={x:80,y:H/2};keys={};shards=Array.from({length:6},()=>({x:rand(170,W-35),y:rand(28,H-28),got:false,phase:rand(0,6)}));hazards=Array.from({length:4},(_,i)=>({x:210+i*145,y:rand(35,H-35),phase:rand(0,6),speed:rand(.7,1.35)}));stars=Array.from({length:38},()=>({x:rand(0,W),y:rand(0,H),a:rand(.12,.75),r:rand(.5,1.7)}));if(scoreEl)scoreEl.textContent='0 / 6'}
  function moveTarget(e){const r=canvas.getBoundingClientRect();target.x=clamp((e.clientX-r.left)*W/r.width,18,W-18);target.y=clamp((e.clientY-r.top)*H/r.height,18,H-18)}
  canvas.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.buttons)moveTarget(e)});canvas.addEventListener('pointerdown',e=>{canvas.focus();moveTarget(e)});
  canvas.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){e.preventDefault();keys[k]=true}});
  canvas.addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});canvas.addEventListener('blur',()=>{keys={}});
  function draw(now){
    if(!document.contains(canvas)){active=false;cancelAnimationFrame(raf);unsubGameGyro();return}
    const dt=last?Math.min(.05,Math.max(0,(now-last)/1000)):0;last=now;
    ctx.clearRect(0,0,W,H);ctx.fillStyle='#0a1117';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(116,187,194,.075)';ctx.lineWidth=1;for(let x=0;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke()}for(let y=0;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke()}
    stars.forEach(s=>{ctx.globalAlpha=s.a*(.65+.35*Math.sin(now*.001+s.x));ctx.fillStyle='#d9e6dd';ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,Math.PI*2);ctx.fill()});ctx.globalAlpha=1;
    // A slowly shifting perspective corridor gives the rescue field a quiet depth cue.
    ctx.strokeStyle='rgba(117,189,196,.12)';for(let i=0;i<7;i++){const y=H/2+(i-3)*35;ctx.beginPath();ctx.moveTo(0,H/2);ctx.lineTo(W,y);ctx.stroke()}
    hazards.forEach(h=>{h.y=H/2+Math.sin(now*.001*h.speed+h.phase)*(H*.36);ctx.save();ctx.translate(h.x,h.y);ctx.rotate(Math.sin(now*.001+h.phase)*.2);ctx.fillStyle='rgba(219,105,92,.82)';ctx.fillRect(-8,-8,16,16);ctx.strokeStyle='#ffb29b';ctx.strokeRect(-8,-8,16,16);ctx.restore()});
    shards.forEach(s=>{if(s.got)return;const pulse=1+Math.sin(now*.006+s.phase)*.25;ctx.save();ctx.translate(s.x,s.y);ctx.rotate(now*.0008+s.phase);ctx.shadowBlur=18;ctx.shadowColor='#ddbd83';ctx.fillStyle='#e7c98c';ctx.beginPath();for(let i=0;i<8;i++){const r=i%2?4:9*pulse,a=i*Math.PI/4;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.restore();if(Math.hypot(player.x-s.x,player.y-s.y)<18){s.got=true;score++;if(scoreEl)scoreEl.textContent=score+' / 6';SFX.play('star');if(score===6){active=false;cancelAnimationFrame(raf);SFX.play('chime');if(status)status.textContent='搜救成功：六颗信号都回家了！要再玩一次吗？ (ﾉ>ω<)ﾉ';if(startBtn)startBtn.textContent='再玩一局 ↻';toast('信号已安全归档 (๑•̀ㅂ•́)و✧')}}});
    if(active){let dx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),dy=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);const tilt=Sensors.getTilt();if(tilt.live){target.x=clamp(target.x+tilt.x*260*dt,16,W-16);target.y=clamp(target.y+tilt.y*210*dt,16,H-16)}if(dx||dy){target.x=clamp(target.x+dx*220*dt,16,W-16);target.y=clamp(target.y+dy*220*dt,16,H-16)}player.x+=(target.x-player.x)*.09;player.y+=(target.y-player.y)*.09;
      hazards.forEach(h=>{if(Math.hypot(player.x-h.x,player.y-h.y)<19){SFX.play('glitch');player.x=80;player.y=H/2;target.x=80;target.y=H/2;if(score>0){score--;if(scoreEl)scoreEl.textContent=score+' / 6'}if(status)status.textContent='擦到一段噪声了，别急，慢慢来 (´･ω･`) '}});
      ctx.save();ctx.translate(player.x,player.y);ctx.shadowBlur=18;ctx.shadowColor='#78d0d0';ctx.fillStyle='#b4ece0';ctx.strokeStyle='#f4efd9';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-10,-9);ctx.lineTo(-5,0);ctx.lineTo(-10,9);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
      left-=dt;if(left<=0){left=0;active=false;cancelAnimationFrame(raf);SFX.play('sleep');if(status)status.textContent='时间到了，信号还在附近闪烁。再试一次？ (ง •̀_•́)ง';if(startBtn)startBtn.textContent='重新开始 ↻'}
      ctx.fillStyle='rgba(238,230,212,.8)';ctx.font='11px ui-monospace,monospace';ctx.fillText('TIME '+Math.ceil(left)+'s',W-82,20);raf=requestAnimationFrame(draw)
    }
  }
  function start(){SFX.play('awake');cancelAnimationFrame(raf);reset();active=true;last=performance.now();if(status)status.textContent='信号正在漂移……接住六颗光点！ (ง •̀_•́)ง';if(startBtn)startBtn.textContent='重新开始 ↻';canvas.focus();raf=requestAnimationFrame(draw)}
  stop404Game=()=>{active=false;cancelAnimationFrame(raf);unsubGameGyro()};
  startBtn?.addEventListener('click',start);reset();draw(0);
}
function copyToClipboard(text){
  if(navigator.clipboard?.writeText){
    return navigator.clipboard.writeText(text).then(()=>true,()=>fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}
function fallbackCopy(text){
  try{
    const ta=document.createElement('textarea');
    ta.value=text;ta.setAttribute('readonly','');
    ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
    document.body.appendChild(ta);ta.select();
    const ok=document.execCommand?.('copy');
    ta.remove();return !!ok;
  }catch(e){return false}
}
function trapFocusIn(container,e){
  if(!container||e.key!=='Tab')return;
  const nodes=$$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])',container)
    .filter(el=>!el.closest('[hidden]')&&!el.hasAttribute('inert')&&el.getClientRects().length>0);
  if(!nodes.length)return;
  const first=nodes[0],last=nodes[nodes.length-1];
  if(e.shiftKey&&(document.activeElement===first||!container.contains(document.activeElement))){e.preventDefault();last.focus()}
  else if(!e.shiftKey&&(document.activeElement===last||!container.contains(document.activeElement))){e.preventDefault();first.focus()}
}
function syncContentWarning(){
  const modal=$('#content-warning');if(!modal)return;
  const check=$('#warning-consent',modal),next=$('#warning-continue',modal);
  if(next)next.disabled=!check?.checked;
  try{
    if(sessionStorage.getItem('lenszzz:content-warning:'+modal.dataset.warningKey)==='accepted'){
      modal.classList.remove('open');modal.setAttribute('aria-hidden','true');
    }
  }catch(e){}
  syncBodyLock();
}
function mountContentWarning(){
  const modal=$('#content-warning');if(!modal)return;
  if(modal.dataset.bound==='1'){syncContentWarning();return}
  modal.dataset.bound='1';
  const key='lenszzz:content-warning:'+modal.dataset.warningKey;
  try{if(sessionStorage.getItem(key)==='accepted'){syncContentWarning();return}}catch(e){}
  closeLightbox(true);
  const check=$('#warning-consent',modal),next=$('#warning-continue',modal),exit=$('#warning-exit',modal);
  modal.classList.add('open');modal.setAttribute('aria-hidden','false');syncContentWarning();
  if(check&&next){check.addEventListener('change',()=>{SFX.play('tick');next.disabled=!check.checked});next.addEventListener('click',()=>{
    if(!check.checked)return;SFX.play('page');try{sessionStorage.setItem(key,'accepted')}catch(e){}
    modal.classList.remove('open');modal.setAttribute('aria-hidden','true');syncBodyLock();$('#post-body')?.focus({preventScroll:true});
  })}
  exit?.addEventListener('click',()=>{SFX.play('close');modal.classList.remove('open');modal.setAttribute('aria-hidden','true');syncBodyLock();navigate('/Zzz/')});
  check?.focus({preventScroll:true});
}

/* ---------- theme & reading font ---------- */
function syncThemeChrome(t){
  document.documentElement.dataset.theme=t;
  const meta=$('meta[name="theme-color"]');if(meta)meta.content=t==='light'?'#f1ece1':'#0b0b0a';
  $('.theme-toggle')?.setAttribute('aria-pressed',String(t==='light'));
}
const savedTheme = store.get('theme', matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');
syncThemeChrome(savedTheme);
function syncReadingFont(f){
  const font=f==='sans'?'sans':'serif';
  document.documentElement.dataset.readingFont=font;
  const btn=$('#font-toggle');
  if(btn){
    btn.textContent=font==='sans'?'切回宋体':'切换黑体';
    btn.title=font==='sans'?'当前为黑体护眼模式，点击切回人文宋体':'当前为人文宋体，点击切换黑体护眼模式';
    btn.classList.toggle('active',font==='sans');
    btn.setAttribute('aria-pressed',String(font==='sans'));
  }
}
syncReadingFont(store.get('readingFont','serif'));
$('.theme-toggle')?.addEventListener('click',()=>{
  SFX.play('theme');
  const next = document.documentElement.dataset.theme==='light'?'dark':'light';
  syncThemeChrome(next); store.set('theme',next);setGiscusTheme();
  toast(next==='light'?'已调亮房间里的灯 ( ˘͈ ᵕ ˘͈ )':'已关掉房间里的灯 (っ˘ω˘ς )');
});
/* ---------- public page translation ---------- */
const langWrap=$('#language-wrap'),langTrigger=$('#language-trigger'),langMenu=$('#language-menu');
function setLanguageMenu(open){
  if(!langMenu||!langTrigger)return;
  if(open){setMenu(false);closePalette(true)}
  langMenu.hidden=!open;langTrigger.setAttribute('aria-expanded',String(open));
  if(open)langMenu.querySelector('[data-translate-lang]')?.focus();
}
langTrigger?.addEventListener('click',()=>{
  const willOpen=langMenu.hidden;
  SFX.play(willOpen?'tick':'close');
  setLanguageMenu(willOpen);
});
langMenu?.addEventListener('click',e=>{
  const option=e.target.closest('[data-translate-lang]');if(!option)return;
  SFX.play('page');
  const target=option.dataset.translateLang;const url=new URL('https://translate.google.com/translate');
  url.searchParams.set('sl','zh-CN');url.searchParams.set('tl',target);url.searchParams.set('u',location.href);
  window.open(url.href,'_blank','noopener,noreferrer');setLanguageMenu(false);
});
document.addEventListener('click',e=>{if(langWrap&&!langWrap.contains(e.target))setLanguageMenu(false)});

/* ---------- toast ---------- */
let toastTimer;
function toast(msg,ms=2600){
  const el=$('#toast'); if(!el)return;
  el.textContent=msg;el.classList.add('show');
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),ms);
}
window.toast=toast;

/* ---------- header / multi-channel progress / orbital scroll meter ---------- */
const header=$('#site-header');
const progressWrap=$('.reading-progress');
const progress=$('.reading-progress i');
let ticking=false,activePostSlug=null,postScrolled=false;
let cachedScrollMax=0,prevScrollY=0,scrollVelocity=0,lastMeterPct=-1,lastHudPct=-1;
let orbitalBtn=null,orbitalArc=null,orbitalPct=null,hudEl=null,hudMeta=null,hudBar=null,hudChapter=null,hudEstMinutes=0,routeLoadTimer=0;

function ensureOrbitalMeter(){
  if(orbitalBtn)return orbitalBtn;
  orbitalBtn=document.createElement('button');
  orbitalBtn.id='orbital-scroll-ring';
  orbitalBtn.type='button';
  orbitalBtn.className='scroll-orbital-meter';
  orbitalBtn.setAttribute('aria-label','阅读进度与返回顶部');
  orbitalBtn.title='返回顶部';
  orbitalBtn.innerHTML=`<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="meter-dial" cx="24" cy="24" r="22"/><circle class="meter-track" cx="24" cy="24" r="20"/><circle class="meter-arc" cx="24" cy="24" r="20"/></svg><span class="meter-pct">0%</span><span class="meter-up" aria-hidden="true">↑</span>`;
  document.body.appendChild(orbitalBtn);
  orbitalArc=$('.meter-arc',orbitalBtn);
  orbitalPct=$('.meter-pct',orbitalBtn);
  orbitalBtn.addEventListener('click',()=>{
    SFX.play('page');
    window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
  });
  return orbitalBtn;
}
function updateScrollMetrics(){
  const root=document.documentElement;
  const h=Math.max(root?.scrollHeight||0,document.body?.scrollHeight||0);
  cachedScrollMax=Math.max(0,h-(innerHeight||0));
}
if(typeof ResizeObserver==='function'&&document.body){
  try{new ResizeObserver(()=>updateScrollMetrics()).observe(document.body)}catch(e){}
}
addEventListener('resize',updateScrollMetrics,{passive:true});
addEventListener('load',()=>{updateScrollMetrics();onScroll()},{passive:true});

function setRouteProgress(state,val){
  if(!progressWrap||!progress)return;
  clearTimeout(routeLoadTimer);
  if(state==='start'){
    progressWrap.classList.add('is-loading');
    progressWrap.style.setProperty('--route-p',String(val??.24));
    routeLoadTimer=setTimeout(()=>{
      if(progressWrap.classList.contains('is-loading'))progressWrap.style.setProperty('--route-p','.74');
    },180);
  }else if(state==='done'){
    progressWrap.style.setProperty('--route-p','1');
    routeLoadTimer=setTimeout(()=>{
      progressWrap.classList.remove('is-loading');
      progressWrap.style.removeProperty('--route-p');
      onScroll();
    },220);
  }else{
    progressWrap.classList.remove('is-loading');
    progressWrap.style.removeProperty('--route-p');
  }
}

function revealVisible(){
  $$('.reveal:not(.in-view)').forEach(el=>{
    const r=el.getBoundingClientRect();
    if(r.top<innerHeight+140&&r.bottom>-140)el.classList.add('in-view');
  });
}
function onScroll(){
  if(ticking)return;ticking=true;
  requestAnimationFrame(()=>{
    const y=scrollY||0;
    scrollVelocity=Math.max(-90,Math.min(90,y-prevScrollY));
    prevScrollY=y;
    header?.classList.toggle('scrolled',y>30);
    if(!cachedScrollMax&&document.documentElement?.scrollHeight)updateScrollMetrics();
    const p=cachedScrollMax>0?Math.max(0,Math.min(1,y/cachedScrollMax)):0;
    const pStr=p.toFixed(4);
    const pct=Math.round(p*100);
    document.documentElement?.style?.setProperty('--read-p',pStr);
    if(progress&&!progressWrap?.classList.contains('is-loading')){
      progress.style.transform=`scaleX(${pStr})`;
      progressWrap?.classList.toggle('is-active',p>0.01&&p<0.995);
    }
    ensureOrbitalMeter();
    if(orbitalBtn){
      const showOrbital=y>120&&cachedScrollMax>120;
      orbitalBtn.classList.toggle('visible',showOrbital);
      orbitalBtn.style.setProperty('--meter-offset',(125.66*(1-p)).toFixed(2));
      orbitalBtn.style.setProperty('--scroll-deg',(p*360).toFixed(1)+'deg');
      if(orbitalPct&&pct!==lastMeterPct){lastMeterPct=pct;orbitalPct.textContent=pct+'%'}
    }
    if(hudEl&&hudBar){
      hudBar.style.transform=`scaleX(${pStr})`;
      if(pct!==lastHudPct){
        lastHudPct=pct;
        const remMin=hudEstMinutes>0?Math.max(0,Math.ceil(hudEstMinutes*(1-p))):0;
        if(hudMeta)hudMeta.textContent=pct>=99?'100% · 已抵达终章 ( ˘͈ ᵕ ˘͈ )':(remMin>0?`${pct}% · 剩余 ~${remMin} 分`:`${pct}%`);
      }
    }
    const tocEl=$('.toc');
    if(tocEl)tocEl.style.setProperty('--toc-p',pStr);
    const heroBg=$('.hero-bg');
    if(heroBg&&y<innerHeight*1.2&&!reduced)heroBg.style.transform=`translate3d(0,${(y*.14).toFixed(1)}px,0)`;
    const heroRig=$('.ae-hero-rig');
    if(heroRig&&y<innerHeight*1.2&&!reduced){
      heroRig.style.setProperty('--hero-scrub',(y*-.08).toFixed(1)+'px');
      const tc=$('#ae-frame-counter',heroRig);
      if(tc)tc.textContent=String(Math.round(p*999)).padStart(4,'0');
    }
    const postHero=$('.post-hero-img img');
    if(postHero&&y<innerHeight&&!reduced)postHero.style.transform=`translate3d(0,${(y*.22).toFixed(1)}px,0)`;
    if(!reduced)revealVisible();
    if(activePostSlug&&!navigating&&(y>0||postScrolled)){
      const m=store.get('reading',{});m[activePostSlug]=Math.round(y);store.set('reading',m);
    }
    ticking=false;
  });
}
addEventListener('scroll',()=>{if(activePostSlug&&!navigating)postScrolled=true;onScroll()},{passive:true});updateScrollMetrics();onScroll();

function syncBodyLock(){
  const locked=!!($('#content-warning.open')||$('#world-mg-overlay.open')||$('#world-specimen-modal.open')||$('#world-infinite-stage.is-fullscreen')||$('#side-drawer.open')||$('#command-palette.open')||$('#egg-overlay.open')||lbState.open);
  document.body.style.overflow=locked?'hidden':'';
}
window.LensSyncBodyLock=syncBodyLock;
window.LensRevealVisible=revealVisible;

/* ---------- drawer ---------- */
const drawer=$('#side-drawer'),backdrop=$('.drawer-backdrop'),menuBtn=$('.menu-trigger');
let drawerLastFocus=null;
if(drawer&&'inert' in drawer)drawer.inert=true;
function setMenu(open){
  const wasOpen=!!drawer?.classList.contains('open');
  if(open){setLanguageMenu(false);closePalette(true);drawerLastFocus=document.activeElement}
  if(drawer&&open!==wasOpen)SFX.play(open?'page':'close');
  drawer?.classList.toggle('open',open);backdrop?.classList.toggle('open',open);
  menuBtn?.setAttribute('aria-expanded',String(open));drawer?.setAttribute('aria-hidden',String(!open));
  if(drawer&&'inert' in drawer)drawer.inert=!open;
  if(open){
    document.body.style.overflow='hidden';
    drawer?.querySelector('a,button')?.focus?.({preventScroll:true});
  }else{
    syncBodyLock();
    if(drawerLastFocus&&drawer?.contains(document.activeElement))drawerLastFocus.focus?.({preventScroll:true});
    drawerLastFocus=null;
  }
}
menuBtn?.addEventListener('click',()=>setMenu(!drawer.classList.contains('open')));
backdrop?.addEventListener('click',()=>setMenu(false));
addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(document.documentElement.dataset.boot==='loading'){dismissBootCurtain();return}
    if($('#world-mg-overlay.open')||$('#world-specimen-modal.open'))return;
    if(closeLightbox())return;
    setMenu(false);closePalette();closeEgg();setLanguageMenu(false);
    if($('#player')?.classList.contains('open')){
      SFX.play('close');
      $('#player').classList.remove('open');
      $('#player-disc')?.setAttribute('aria-expanded','false');
      stopViz();
    }
    return;
  }
  if(e.key==='Tab'){
    if($('#world-mg-overlay.open'))trapFocusIn($('#world-mg-overlay'),e);
    else if($('#world-specimen-modal.open'))trapFocusIn($('#world-specimen-modal'),e);
    else if($('#content-warning.open'))trapFocusIn($('#content-warning'),e);
    else if(lbState.open)trapFocusIn(lbEl,e);
    else if(palette?.classList.contains('open'))trapFocusIn($('.palette-box',palette),e);
    else if(drawer?.classList.contains('open'))trapFocusIn(drawer,e);
    else if(eggOpen)trapFocusIn($('#egg-overlay'),e);
  }
});
$$('.side-drawer a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));

/* ---------- page transitions + speculative prefetch + View Transitions API ---------- */
let navigating=false,navSeq=0,navController=null,routeTimer,activeViewTransition=null,currentPath=location.pathname;
const prefetchCache=new Map(),scrollMemory=new Map();
function canPrefetch(dest){
  if(dest.origin!==location.origin||dest.pathname===currentPath)return false;
  if(dest.pathname==='/Zzz/compass'||dest.pathname.startsWith('/Zzz/compass/'))return false;
  if(navigator.connection?.saveData)return false;
  return true;
}
function prefetchUrl(href){
  try{
    const dest=new URL(href,location.href);
    const key=dest.pathname+dest.search;
    if(!canPrefetch(dest))return;
    const hit=prefetchCache.get(key);
    if(hit&&Date.now()-hit.ts<300000)return;
    if(prefetchCache.size>=16)prefetchCache.delete(prefetchCache.keys().next().value);
    const promise=fetch(dest.href,{headers:{'X-Requested-With':'LensZzz'},priority:'low'}).then(r=>r.ok?r.text():null).catch(()=>null);
    prefetchCache.set(key,{promise,ts:Date.now()});
  }catch(e){}
}
document.addEventListener('pointerover',e=>{
  const a=e.target.closest?.('a[data-link]');
  if(a&&(!e.pointerType||e.pointerType==='mouse'))prefetchUrl(a.getAttribute('href'));
},{passive:true});
document.addEventListener('focusin',e=>{
  const a=e.target.closest?.('a[data-link]');
  if(a)prefetchUrl(a.getAttribute('href'));
});
function scrollToHash(hash){
  if(!hash||hash.length<2)return;
  let id=hash.slice(1);try{id=decodeURIComponent(id)}catch(e){}
  const target=document.getElementById(id);
  target?.scrollIntoView({behavior:reduced?'auto':'smooth'});
}
function routeTextWithTimeout(promise,ms){
  let timer=0;
  return Promise.race([promise,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('route timeout')),ms)})]).finally(()=>clearTimeout(timer));
}
async function navigate(url, push=true){
  if(document.documentElement.dataset.boot==='loading')dismissBootCurtain();
  closeLightbox(true);syncBodyLock();
  clearTimeout(routeTimer);document.body.classList.remove('arriving','route-fetching','route-preloading');
  const dest=new URL(url,location.href);
  if(dest.origin!==location.origin||dest.pathname==='/Zzz/compass'||dest.pathname.startsWith('/Zzz/compass/')){
    navController?.abort();navController=null;navSeq++;navigating=false;activeViewTransition?.skipTransition?.();document.body.classList.remove('leaving','route-fetching','route-preloading');
    location.href=dest.href;return;
  }
  if(dest.pathname===currentPath&&dest.search===location.search){
    navController?.abort();navController=null;navSeq++;navigating=false;activeViewTransition?.skipTransition?.();document.body.classList.remove('leaving','route-fetching','route-preloading');
    closePalette(true);setMenu(false);setLanguageMenu(false);syncBodyLock();setRouteProgress('reset');
    if(dest.hash){
      scrollToHash(dest.hash);
      if(push&&dest.href!==location.href)history.pushState({path:dest.pathname},'',dest.href);
    }else if(!push||window.scrollY>40){
      window.scrollTo({top:0,behavior:reduced?'auto':'smooth'});
    }
    return;
  }
  cleanupComments();stopArtifactLoop?.();stopArtifactLoop=null;stopHeroCarousel();window.LensWorlds?.unmount?.();
  activeViewTransition?.skipTransition?.();
  if(push)scrollMemory.set(currentPath+location.search,window.scrollY);
  SFX.play('page');
  navController?.abort();
  const controller=typeof AbortController==='function'?new AbortController():null;
  navController=controller;
  const seq=++navSeq;
  navigating=true;
  activePostSlug=null;postScrolled=false;
  const hud=ensureRouteSyncHud(dest.pathname.replace(/^\/Zzz/,'')||'/');
  setRouteProgress('start',.24);
  const oldMain=$('#main');
  const useVT=!reduced&&typeof document.startViewTransition==='function';
  if(!useVT)document.body.classList.add('leaving');
  savePlayerState();
  try{
    const cacheKey=dest.pathname+dest.search;
    const cached=prefetchCache.get(cacheKey);
    let text=cached&&(Date.now()-cached.ts<300000)?await routeTextWithTimeout(cached.promise,1800).catch(()=>null):null;
    if(seq!==navSeq||controller?.signal?.aborted)return;
    if(!text){
      document.body.classList.add('route-fetching');
      const response=await routeTextWithTimeout(fetch(dest.href,{headers:{'X-Requested-With':'LensZzz'},signal:controller?.signal}),4500);
      if(seq!==navSeq||controller?.signal?.aborted)return;
      if(!response.ok)throw new Error('route '+response.status);
      text=await routeTextWithTimeout(response.text(),4500);
      if(seq!==navSeq||controller?.signal?.aborted)return;
    }
    const parsed=new DOMParser().parseFromString(text,'text/html');
    const incoming=parsed.querySelector('#main');
    if(!incoming)throw new Error('missing main');
    const nextIsHome=!!parsed.body?.classList?.contains('home-view');
    const nextIsWorld=!!parsed.body?.classList?.contains('world-view');
    const worldUrls=nextIsWorld?(window.LensWorlds?.getCatalogUrls?.()||[]):[];
    const opts={isHome:nextIsHome,isWorld:nextIsWorld,extraUrls:worldUrls};
    const targetUrls=collectPageImageUrls(incoming,{...opts,criticalOnly:true,flipEager:true});
    const pendingUrls=targetUrls.filter(u=>!isImageReadyInDom(u,incoming));
    const allUrls=collectPageImageUrls(incoming,opts);
    if(pendingUrls.length&&typeof Image==='function'){
      document.body.classList.add('route-fetching','route-preloading');
      setRouteHudProgress(0,pendingUrls.length);
      const critical=preloadImagesWithProgress(pendingUrls,{
        root:incoming,concurrency:2,perImageTimeout:500,totalTimeout:550,signal:controller?.signal,
        onProgress:({loaded,total})=>{
          if(seq!==navSeq||controller?.signal?.aborted)return;
          setRouteHudProgress(loaded,total);
          if(total>0)setRouteProgress('start',0.24+0.68*(loaded/total));
        }
      });
      await Promise.race([critical,new Promise(r=>setTimeout(r,550))]);
      document.body.classList.remove('route-preloading');
      if(seq!==navSeq||controller?.signal?.aborted)return;
    }
    if(seq!==navSeq||controller?.signal?.aborted)return;
    document.body.classList.remove('route-fetching','route-preloading');
    const applySwap=()=>{
      if(seq!==navSeq||controller?.signal?.aborted)return;
      oldMain.innerHTML=incoming.innerHTML;
      document.title=parsed.title;
      const desc=parsed.querySelector('meta[name="description"]')?.content||'';
      const ogTitle=parsed.querySelector('meta[property="og:title"]')?.content||parsed.title;
      const ogDesc=parsed.querySelector('meta[property="og:description"]')?.content||desc;
      const ogImage=parsed.querySelector('meta[property="og:image"]')?.content||'';
      const ogUrl=parsed.querySelector('meta[property="og:url"]')?.content||'';
      const canonHref=parsed.querySelector('link[rel="canonical"]')?.getAttribute('href')||'';
      const metaSet=(selector,value)=>{const m=document.querySelector(selector);if(m)m.content=value};
      metaSet('meta[name="description"]',desc);metaSet('meta[property="og:title"]',ogTitle);metaSet('meta[property="og:description"]',ogDesc);metaSet('meta[property="og:image"]',ogImage);
      if(ogUrl)metaSet('meta[property="og:url"]',ogUrl);
      const canonEl=document.querySelector('link[rel="canonical"]');
      if(canonEl&&canonHref)canonEl.setAttribute('href',canonHref);
      document.body.className=parsed.body.className;
      if(!reduced&&matchMedia('(pointer:fine)').matches)document.body.classList.add('has-custom-cursor');
      document.body.dataset.path=parsed.body.dataset.path||dest.pathname;
      currentPath=dest.pathname;
      if(push)history.pushState({path:dest.pathname},'',dest.href);
      closePalette(true);setMenu(false);setLanguageMenu(false);syncBodyLock();
      const savedY=!push?(scrollMemory.get(cacheKey)||0):0;
      window.scrollTo(0,savedY);
      mountPage();
      if(dest.hash)setTimeout(()=>scrollToHash(dest.hash),120);
      else if(push){oldMain.setAttribute('tabindex','-1');oldMain.style.outline='none';oldMain.focus({preventScroll:true})}
      preloadImagesInBackground(allUrls.filter(u=>!targetUrls.includes(u)),oldMain,controller?.signal);
      if(nextIsWorld&&!window.LensWorlds)ensureWorldsLoaded().then(()=>{
        if(seq===navSeq&&document.body.classList.contains('world-view'))preloadImagesInBackground(window.LensWorlds?.getCatalogUrls?.()||[],oldMain,controller?.signal);
      });
    };
    if(useVT){
      try{
        const vt=document.startViewTransition(applySwap);
        activeViewTransition=vt;
        vt.ready?.catch(()=>{});
        vt.finished.catch(()=>{}).finally(()=>{if(activeViewTransition===vt)activeViewTransition=null});
        await vt.updateCallbackDone.catch(()=>{});
      }catch(e){applySwap()}
    }else{
      applySwap();
      document.body.classList.add('arriving');
      routeTimer=setTimeout(()=>document.body.classList.remove('arriving'),680);
    }
    setRouteProgress('done');
  }catch(err){
    if(err?.name==='AbortError'||seq!==navSeq||controller?.signal?.aborted)return;
    setRouteProgress('reset');
    console.warn('Soft navigation fallback:',err);
    location.href=dest.href;
  }finally{
    if(seq===navSeq){navigating=false;navController=null;document.body.classList.remove('leaving','route-fetching','route-preloading')}
  }
}
document.addEventListener('click',e=>{
  const a=e.target.closest?.('a[data-link]');
  if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;
  const href=a.getAttribute('href');if(!href||href.startsWith('#'))return;
  e.preventDefault();navigate(href);
});
addEventListener('popstate',()=>navigate(location.href,false));
addEventListener('pageshow',e=>{
  if(e.persisted){navController?.abort();navController=null;navSeq++;activeViewTransition?.skipTransition?.();document.body.classList.remove('leaving','route-fetching','route-preloading');navigating=false;setRouteProgress('reset')}
  syncContentWarning();syncBodyLock();
});

/* ---------- subtle 3D tilt / lens parallax ---------- */
if(!reduced&&matchMedia('(pointer:fine)').matches){
  document.addEventListener('pointermove',e=>{
    if(e.pointerType&&e.pointerType!=='mouse')return;
    const card=e.target.closest('.contents-row');if(!card)return;
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.setProperty('--rx',(-y*3.2).toFixed(2)+'deg');card.style.setProperty('--ry',(x*3.2).toFixed(2)+'deg');
  },{passive:true});
  document.addEventListener('pointerout',e=>{const card=e.target.closest?.('.contents-row');if(card&&!card.contains(e.relatedTarget)){card.style.removeProperty('--rx');card.style.removeProperty('--ry')}},{passive:true});
}

function randomPost(){
  if(!D.posts?.length){toast('碎片目录仍在载入中');return}
  SFX.play('constellation');
  const pool=D.posts.filter(p=>p.url!==currentPath);
  const list=pool.length?pool:D.posts;
  const p=list[Math.floor(Math.random()*list.length)];
  toast('正在翻开：'+p.title+' (つ˘◡˘)つ');
  navigate(p.url);
}
window.LensRandomPost=randomPost;

/* ---------- image lightbox (portal on body, with zoom & pan) ---------- */
const lbState={open:false,items:[],index:0,scale:1,tx:0,ty:0,dragging:false,moved:false,pinching:false,suppressClick:false,startX:0,startY:0,startTx:0,startTy:0,pinchDist:0,pinchScale:1,lastFocus:null};
let lbEl=null,lbImg=null,lbViewport=null,lbCount=null,lbCaption=null,lbReset=null,lbZoomIn=null,lbZoomOut=null,lbPrev=null,lbNext=null;
function ensureLightbox(){
  if(lbEl)return lbEl;
  lbEl=document.createElement('div');
  lbEl.id='image-lightbox';
  lbEl.className='image-lightbox';
  lbEl.setAttribute('role','dialog');
  lbEl.setAttribute('aria-modal','true');
  lbEl.setAttribute('aria-hidden','true');
  lbEl.setAttribute('aria-label','图片放大查看');
  lbEl.innerHTML=`
    <div class="lightbox-bar">
      <div class="lightbox-meta">
        <span class="lightbox-count" id="lightbox-count" hidden></span>
        <span class="lightbox-caption" id="lightbox-caption"></span>
      </div>
      <div class="lightbox-actions">
        <button type="button" id="lightbox-zoom-out" aria-label="缩小" title="缩小 (-)">−</button>
        <button type="button" id="lightbox-zoom-reset" aria-label="重置缩放" title="重置缩放 (0)">100%</button>
        <button type="button" id="lightbox-zoom-in" aria-label="放大" title="放大 (+)">＋</button>
        <button type="button" class="lightbox-close" id="lightbox-close" aria-label="关闭" title="关闭 (ESC)">×</button>
      </div>
    </div>
    <div class="lightbox-stage">
      <button type="button" class="lightbox-nav prev" id="lightbox-prev" aria-label="上一张" title="上一张 (←)" hidden>‹</button>
      <div class="lightbox-viewport" id="lightbox-viewport">
        <img class="lightbox-img" id="lightbox-img" alt="">
      </div>
      <button type="button" class="lightbox-nav next" id="lightbox-next" aria-label="下一张" title="下一张 (→)" hidden>›</button>
    </div>
    <div class="lightbox-hint">点击图片放大细节 · 滚轮或双指缩放 · 拖拽移动 · 点击背景或 ESC 关闭</div>
  `;
  document.body.appendChild(lbEl);
  lbImg=$('#lightbox-img',lbEl);
  lbViewport=$('#lightbox-viewport',lbEl);
  lbCount=$('#lightbox-count',lbEl);
  lbCaption=$('#lightbox-caption',lbEl);
  lbReset=$('#lightbox-zoom-reset',lbEl);
  lbZoomIn=$('#lightbox-zoom-in',lbEl);
  lbZoomOut=$('#lightbox-zoom-out',lbEl);
  lbPrev=$('#lightbox-prev',lbEl);
  lbNext=$('#lightbox-next',lbEl);

  const getMaxScale=()=>{
    const cw=lbImg.clientWidth||1,ch=lbImg.clientHeight||1;
    const nw=lbImg.naturalWidth||cw,nh=lbImg.naturalHeight||ch;
    return Math.max(4,Math.min(10,Math.ceil(Math.max(nw/cw,nh/ch)*1.5)));
  };
  const clampPan=()=>{
    const vw=lbViewport.clientWidth||1,vh=lbViewport.clientHeight||1;
    const zw=lbImg.clientWidth*lbState.scale,zh=lbImg.clientHeight*lbState.scale;
    const maxX=Math.max(0,(zw-vw)/2+24),maxY=Math.max(0,(zh-vh)/2+24);
    lbState.tx=Math.max(-maxX,Math.min(maxX,lbState.tx));
    lbState.ty=Math.max(-maxY,Math.min(maxY,lbState.ty));
  };
  const renderTransform=()=>{
    if(lbState.scale<=1.01){lbState.scale=1;lbState.tx=0;lbState.ty=0}
    else clampPan();
    lbImg.style.transform=`translate3d(${lbState.tx}px,${lbState.ty}px,0) scale(${lbState.scale})`;
    lbEl.classList.toggle('is-zoomed',lbState.scale>1.01);
    lbReset.textContent=Math.round(lbState.scale*100)+'%';
    lbZoomOut.disabled=lbState.scale<=1.01;
    lbZoomIn.disabled=lbState.scale>=getMaxScale();
  };
  const fitImage=()=>{
    const nw=lbImg.naturalWidth,nh=lbImg.naturalHeight;
    const vw=lbViewport.clientWidth,vh=lbViewport.clientHeight;
    if(!nw||!nh||!vw||!vh){lbImg.style.width='';lbImg.style.height='';return}
    const fitRatio=Math.min(vw/nw,vh/nh);
    if(fitRatio>1){
      const k=Math.min(fitRatio*.94,1.85);
      lbImg.style.width=Math.round(nw*k)+'px';
      lbImg.style.height='auto';
    }else{
      lbImg.style.width='';
      lbImg.style.height='';
    }
    renderTransform();
  };
  const setScale=(next,cx=null,cy=null)=>{
    const maxS=getMaxScale();
    const clamped=Math.max(1,Math.min(maxS,next));
    const prev=lbState.scale;
    if(clamped<=1.01){
      lbState.scale=1;lbState.tx=0;lbState.ty=0;
      renderTransform();return;
    }
    if(cx!==null&&cy!==null){
      const r=lbViewport.getBoundingClientRect();
      const dx=cx-(r.left+r.width/2),dy=cy-(r.top+r.height/2);
      const ux=(dx-lbState.tx)/prev,uy=(dy-lbState.ty)/prev;
      lbState.scale=clamped;
      lbState.tx=dx-ux*clamped;
      lbState.ty=dy-uy*clamped;
    }else{
      const ratio=clamped/prev;
      lbState.scale=clamped;
      lbState.tx*=ratio;lbState.ty*=ratio;
    }
    renderTransform();
  };

  lbEl._fitImage=fitImage;
  lbEl._setScale=setScale;
  lbEl._getMaxScale=getMaxScale;
  lbEl._render=renderTransform;

  lbImg.addEventListener('load',()=>{if(lbState.open){lbState.scale=1;lbState.tx=0;lbState.ty=0;fitImage()}});
  $('#lightbox-close',lbEl).addEventListener('click',()=>closeLightbox(false));
  lbZoomIn.addEventListener('click',()=>{SFX.play('zoom');setScale(lbState.scale*1.4)});
  lbZoomOut.addEventListener('click',()=>{SFX.play('zoom');setScale(lbState.scale/1.4)});
  lbReset.addEventListener('click',()=>{SFX.play('zoom');setScale(1)});
  lbPrev.addEventListener('click',()=>stepLightbox(-1));
  lbNext.addEventListener('click',()=>stepLightbox(1));

  lbViewport.addEventListener('click',e=>{
    if(e.target===lbImg){
      if(lbState.suppressClick){lbState.suppressClick=false;return}
      SFX.play('zoom');
      if(lbState.scale<=1.05)setScale(Math.min(getMaxScale(),2.2),e.clientX,e.clientY);
      else setScale(1);
      return;
    }
    closeLightbox(false);
  });
  lbEl.querySelector('.lightbox-stage').addEventListener('click',e=>{
    if(e.target===e.currentTarget)closeLightbox(false);
  });

  lbViewport.addEventListener('wheel',e=>{
    if(!lbState.open)return;
    e.preventDefault();
    const factor=Math.max(.78,Math.min(1.28,Math.pow(1.0018,-e.deltaY)));
    setScale(lbState.scale*factor,e.clientX,e.clientY);
  },{passive:false});

  lbImg.addEventListener('pointerdown',e=>{
    if(e.button!==0||lbState.pinching||lbState.scale<=1.01)return;
    e.preventDefault();
    lbState.dragging=true;lbState.moved=false;
    lbState.startX=e.clientX;lbState.startY=e.clientY;
    lbState.startTx=lbState.tx;lbState.startTy=lbState.ty;
  });
  addEventListener('pointermove',e=>{
    if(!lbState.dragging||lbState.pinching)return;
    const dx=e.clientX-lbState.startX,dy=e.clientY-lbState.startY;
    if(!lbState.moved&&Math.hypot(dx,dy)>4){lbState.moved=true;lbEl.classList.add('is-dragging')}
    if(lbState.moved){lbState.tx=lbState.startTx+dx;lbState.ty=lbState.startTy+dy;renderTransform()}
  });
  const endDrag=()=>{
    if(!lbState.dragging)return;
    if(lbState.moved){lbState.suppressClick=true;setTimeout(()=>{lbState.suppressClick=false},40)}
    lbState.dragging=false;lbState.moved=false;lbEl?.classList.remove('is-dragging');
  };
  addEventListener('pointerup',endDrag);
  addEventListener('pointercancel',endDrag);

  lbViewport.addEventListener('touchstart',e=>{
    if(e.touches.length===2){
      lbState.pinching=true;lbState.dragging=false;lbEl.classList.remove('is-dragging');
      const [a,b]=e.touches;
      lbState.pinchDist=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)||1;
      lbState.pinchScale=lbState.scale;
    }
  },{passive:true});
  lbViewport.addEventListener('touchmove',e=>{
    if(e.touches.length===2&&lbState.pinching){
      e.preventDefault();
      const [a,b]=e.touches;
      const dist=Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
      setScale(lbState.pinchScale*(dist/lbState.pinchDist),(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2);
    }
  },{passive:false});
  lbViewport.addEventListener('touchend',e=>{
    if(e.touches.length<2)lbState.pinching=false;
  },{passive:true});

  addEventListener('resize',()=>{if(lbState.open)fitImage()},{passive:true});
  return lbEl;
}
function describeImage(img){
  const card=img.closest('.world-art-card');
  const fig=img.closest('figure');
  const h3=card?.querySelector('h3')?.textContent?.trim();
  const cap=fig?.querySelector('figcaption')?.textContent?.trim();
  const alt=img.getAttribute('alt')?.trim();
  return h3||alt||(cap&&!/^ARCHIVE SCAN/i.test(cap)?cap:'')||'';
}
function showLightboxIndex(idx){
  if(!lbState.items.length)return;
  lbState.index=(idx+lbState.items.length)%lbState.items.length;
  const target=lbState.items[lbState.index];
  const src=target.currentSrc||target.getAttribute('src')||target.src;
  lbState.scale=1;lbState.tx=0;lbState.ty=0;
  lbImg.style.width='';lbImg.style.height='';
  lbImg.src=src;
  lbImg.alt=target.getAttribute('alt')||'';
  lbCaption.textContent=describeImage(target);
  const multi=lbState.items.length>1;
  lbCount.hidden=!multi;lbPrev.hidden=!multi;lbNext.hidden=!multi;
  if(multi)lbCount.textContent=`${lbState.index+1} / ${lbState.items.length}`;
  lbEl._render();
  if(lbImg.complete&&lbImg.naturalWidth)lbEl._fitImage();
}
function stepLightbox(delta){if(lbState.open&&lbState.items.length>1){SFX.play('shutter');showLightboxIndex(lbState.index+delta)}}
function openLightbox(img){
  if($('#content-warning.open'))return;
  ensureLightbox();
  SFX.play('shutter');
  const scope=$('#main')||document;
  const list=$$('.story-image img, .imported-illustration img, .world-bridge img',scope).filter(el=>!el.closest('a')&&!el.closest('.filtered-out')&&!el.closest('[hidden]')&&el.getClientRects().length>0);
  lbState.items=list.length?list:[img];
  const idx=lbState.items.indexOf(img);
  lbState.lastFocus=document.activeElement;
  lbState.open=true;
  lbEl.classList.add('open');
  lbEl.setAttribute('aria-hidden','false');
  document.body.style.overflow='hidden';
  showLightboxIndex(idx>=0?idx:0);
  requestAnimationFrame(()=>lbEl._fitImage());
  $('#lightbox-close',lbEl)?.focus({preventScroll:true});
}
function closeLightbox(silent=false){
  if(!lbState.open)return false;
  if(!silent)SFX.play('close');
  lbState.open=false;lbState.dragging=false;lbState.pinching=false;
  lbEl?.classList.remove('open','is-zoomed','is-dragging');
  lbEl?.setAttribute('aria-hidden','true');
  syncBodyLock();
  lbState.lastFocus?.focus?.({preventScroll:true});
  lbState.lastFocus=null;
  return true;
}
document.addEventListener('click',e=>{
  const img=e.target.closest('.story-image img, .imported-illustration img, .world-bridge img');
  if(!img||img.closest('a'))return;
  if(img.closest('.world-art-card')&&window.LensWorlds)return;
  e.preventDefault();
  openLightbox(img);
});
addEventListener('keydown',e=>{
  if(!lbState.open||e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='ArrowLeft'){e.preventDefault();stepLightbox(-1)}
  else if(e.key==='ArrowRight'){e.preventDefault();stepLightbox(1)}
  else if(e.key==='+'||e.key==='='){e.preventDefault();lbEl._setScale(lbState.scale*1.35)}
  else if(e.key==='-'||e.key==='_'){e.preventDefault();lbEl._setScale(lbState.scale/1.35)}
  else if(e.key==='0'){e.preventDefault();lbEl._setScale(1)}
});

/* ---------- AE hero rig + reading HUD + route hydration ---------- */
function mountHeroAE(root){
  const hero=$('.hero',root);
  if(!hero||reduced||perf.tier==='low'||$('.ae-hero-rig',hero))return;
  const rig=document.createElement('div');
  rig.className='ae-hero-rig';
  rig.setAttribute('aria-hidden','true');
  rig.innerHTML=`
    <svg viewBox="0 0 440 440">
      <g class="ae-rotor-group">
        <circle class="ae-trim-ring" cx="220" cy="220" r="196"/>
        <ellipse class="ae-trim-orbit" cx="220" cy="220" rx="184" ry="86" transform="rotate(-24 220 220)"/>
        <path class="ae-trim-curve" d="M 48 220 Q 134 92 220 220 T 392 220"/>
        <circle cx="220" cy="24" r="3.5" fill="var(--accent-bright)"/>
        <circle cx="220" cy="416" r="2.8" fill="var(--accent)"/>
      </g>
      <g class="ae-rotor-counter">
        <circle class="ae-trim-ring-2" cx="220" cy="220" r="144"/>
        <ellipse class="ae-trim-orbit" cx="220" cy="220" rx="142" ry="62" transform="rotate(36 220 220)"/>
        <circle cx="364" cy="220" r="3" fill="var(--accent-bright)"/>
      </g>
      <g class="ae-crosshair">
        <line x1="220" y1="10" x2="220" y2="34"/>
        <line x1="220" y1="406" x2="220" y2="430"/>
        <line x1="10" y1="220" x2="34" y2="220"/>
        <line x1="406" y1="220" x2="430" y2="220"/>
        <path d="M 18 32 L 18 18 L 32 18 M 408 18 L 422 18 L 422 32 M 18 408 L 18 422 L 32 422 M 408 422 L 422 422 L 422 408" fill="none" stroke="rgba(201,151,79,.45)" stroke-width="1"/>
      </g>
    </svg>
    <div class="ae-hud-tag">DREAM.ARCHIVE // SEQ.41 · FR <b id="ae-frame-counter">0000</b></div>
  `;
  hero.appendChild(rig);
  if(matchMedia('(pointer:fine)').matches&&hero.dataset.rigBound!=='1'){
    hero.dataset.rigBound='1';
    hero.addEventListener('pointermove',e=>{
      if(e.pointerType&&e.pointerType!=='mouse')return;
      const r=hero.getBoundingClientRect();
      if(!r.width||!r.height)return;
      const dx=((e.clientX-r.left)/r.width-.5)*22;
      const dy=((e.clientY-r.top)/r.height-.5)*16;
      rig.style.setProperty('--rig-x',dx.toFixed(1)+'px');
      rig.style.setProperty('--rig-y',dy.toFixed(1)+'px');
    },{passive:true});
    hero.addEventListener('pointerleave',()=>{
      rig.style.setProperty('--rig-x','0px');
      rig.style.setProperty('--rig-y','0px');
    },{passive:true});
  }
}
function mountReadingHud(root,postBody){
  hudEl=null;hudBar=null;hudMeta=null;hudChapter=null;hudEstMinutes=0;lastHudPct=-1;
  const host=$('.post-main',root)||postBody.parentNode;
  if(!host||$('#reading-hud',root))return;
  const minMatch=$('.post-meta-big',root)?.textContent?.match(/(\d+)\s*分钟/);
  hudEstMinutes=minMatch?Math.max(1,parseInt(minMatch[1],10)):Math.max(1,Math.round((postBody.textContent||'').length/420));
  hudEl=document.createElement('div');
  hudEl.id='reading-hud';
  hudEl.className='reading-hud';
  hudEl.innerHTML=`<span class="reading-hud-chapter">阅读进度</span><div class="reading-hud-track" aria-hidden="true"><i></i></div><span class="reading-hud-meta">0% · 剩余 ~${hudEstMinutes} 分</span>`;
  const toolbar=$('.post-toolbar',host);
  let dock=$('.reading-dock',host);
  if(!dock){
    dock=document.createElement('div');
    dock.className='reading-dock';
    if(toolbar&&toolbar.parentNode===host){
      host.insertBefore(dock,toolbar);
      dock.append(hudEl,toolbar);
    }else{
      host.prepend(dock);
      dock.appendChild(hudEl);
    }
  }else{
    dock.prepend(hudEl);
  }
  hudChapter=$('.reading-hud-chapter',hudEl);
  hudBar=$('.reading-hud-track i',hudEl);
  hudMeta=$('.reading-hud-meta',hudEl);
}
function staggerFilterCards(cards){
  if(reduced||perf.tier==='low')return;
  let vi=0;
  cards.forEach(card=>{
    if(card.classList.contains('filtered-out')||typeof card.animate!=='function')return;
    card.animate([{opacity:0,transform:'translate3d(0,16px,0) scale(.985)'},{opacity:1,transform:'none'}],{
      duration:380,delay:Math.min(vi++,10)*28,easing:'cubic-bezier(.16,1,.3,1)',fill:'both'
    });
  });
}
let routeObserver=null,tocObserver=null;
function mountPage(){
  window.LensStarJumpRandom=null;
  stop404Game?.();stop404Game=null;
  if(artifactClockTimer&&!$('#archive-clock')){clearInterval(artifactClockTimer);artifactClockTimer=null}
  hudEl=null;hudBar=null;hudMeta=null;hudChapter=null;hudEstMinutes=0;lastHudPct=-1;lastMeterPct=-1;
  if(routeObserver){routeObserver.disconnect();routeObserver=null}
  if(tocObserver){tocObserver.disconnect();tocObserver=null}
  activePostSlug=null;postScrolled=false;
  const main=$('#main');if(!main)return;
  syncActiveNav(location.pathname);
  mountHeroCarousel(main);
  mountHeroAE(main);
  const revealNodes=$$('.post-card,.section-head,.compass-card,.archive-year,.label-tile,.about-card,.story-image,.world-dossier,.world-art-card,.world-teaser',main);
  if(typeof IntersectionObserver==='function'&&!reduced){
    routeObserver=new IntersectionObserver(entries=>entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in-view');routeObserver?.unobserve(en.target)}}),{threshold:0,rootMargin:'120px 0px 120px'});
    revealNodes.forEach(el=>{
      const r=el.getBoundingClientRect();
      if(el.offsetHeight>innerHeight*0.72||(r.top<innerHeight+120&&r.bottom>-120)){
        el.classList.add('reveal','in-view');
      }else{
        el.classList.add('reveal');
        routeObserver.observe(el);
      }
    });
  }else{
    revealNodes.forEach(el=>el.classList.add('reveal','in-view'));
  }

  const filterBar=$('.filter-bar',main);
  if(filterBar){
    mountHomeStream(main);
  }else{
    syncStarBadges(main);
  }

  $$('.world-filter button',main).forEach(btn=>btn.addEventListener('click',()=>{
    SFX.play('tick');
    $$('.world-filter button',main).forEach(b=>{b.classList.remove('active');b.setAttribute('aria-pressed','false')});
    btn.classList.add('active');btn.setAttribute('aria-pressed','true');
    const f=btn.dataset.worldFilter;
    const cards=$$('.world-art-card',main);
    cards.forEach(card=>card.classList.toggle('filtered-out',f!=='all'&&card.dataset.worldType!==f));
    revealVisible();
    staggerFilterCards(cards);
    updateScrollMetrics();
  }));
  ['#random-post','#random-post-2'].forEach(sel=>$(sel,main)?.addEventListener('click',randomPost));
  if(!reduced){
    $$('.magnetic',main).forEach(btn=>{
      if(btn.dataset.magBound==='1')return;btn.dataset.magBound='1';
      const glyph=btn.querySelector('span');
      if(!glyph)return;
      btn.addEventListener('pointermove',e=>{
        if(e.pointerType&&e.pointerType!=='mouse')return;
        const r=btn.getBoundingClientRect();
        glyph.style.transform=`translate(${((e.clientX-r.left-r.width/2)*.08).toFixed(1)}px,${((e.clientY-r.top-r.height/2)*.12).toFixed(1)}px)`;
      });
      const resetGlyph=()=>{glyph.style.transform=''};
      btn.addEventListener('pointerleave',resetGlyph);
      btn.addEventListener('pointercancel',resetGlyph);
    });
  }
  const postBody=$('#post-body',main);
  if(postBody){
    if(!postBody.classList.contains('story')){
      const firstP=postBody.querySelector(':scope > p:first-of-type');
      const txt=firstP?.textContent.trim()||'';
      if(firstP&&(txt.length<45||/^[（(\[「『【■□◆◇★☆•—\-·0-9一二三四五六七八九十序]/.test(txt)))postBody.classList.add('no-dropcap');
    }
    mountReadingHud(main,postBody);
    const toolbar=$('.post-toolbar',main);
    if(toolbar&&!$('#font-toggle',toolbar)){
      const ft=document.createElement('button');
      ft.type='button';ft.id='font-toggle';
      const inc=$('#font-increase',toolbar);
      if(inc)inc.after(ft);else toolbar.appendChild(ft);
      ft.addEventListener('click',()=>{
        SFX.play('tick');
        const next=document.documentElement.dataset.readingFont==='sans'?'serif':'sans';
        store.set('readingFont',next);
        syncReadingFont(next);
        updateScrollMetrics();
        toast(next==='sans'?'已切至黑体护眼排版':'已切回人文宋体排版');
      });
    }
    syncReadingFont(store.get('readingFont','serif'));
    const sizes=[16,17,18,19,20,22,24];let si=sizes.indexOf(store.get('readingSize',19));if(si<0)si=3;
    const apply=()=>{document.documentElement.style.setProperty('--reading-size',sizes[si]+'px');store.set('readingSize',sizes[si]);updateScrollMetrics()};apply();
    $('#font-increase',main)?.addEventListener('click',()=>{SFX.play('tick');si=Math.min(sizes.length-1,si+1);apply();toast('字号 '+sizes[si]+'px')});
    $('#font-decrease',main)?.addEventListener('click',()=>{SFX.play('tick');si=Math.max(0,si-1);apply();toast('字号 '+sizes[si]+'px')});
    $('#focus-mode',main)?.addEventListener('click',e=>{const on=document.body.classList.toggle('focus-reading');SFX.play(on?'awake':'sleep');e.currentTarget.classList.toggle('active',on);e.currentTarget.setAttribute('aria-pressed',String(on));toast(on?'专注模式：世界暂时退后 ( ˘ω˘ )':'已回到房间 (・ω・)ノ')});
    $('#copy-link',main)?.addEventListener('click',async()=>{const ok=await copyToClipboard(location.href);SFX.play(ok?'copy':'glitch');toast(ok?'链接已复制':'复制失败，请手动复制地址栏')});
    $('#share-post',main)?.addEventListener('click',async()=>{SFX.play('tick');const data={title:document.title,text:$('.post-header-new h1',main)?.textContent||document.title,url:location.href};if(navigator.share){try{await navigator.share(data);return}catch(e){if(e?.name==='AbortError')return}}const ok=await copyToClipboard(location.href);if(ok){SFX.play('copy');toast('链接已复制，去分享吧')}});
    $$('figure.highlight',postBody).forEach(fig=>{
      if($('.code-copy-btn',fig))return;
      const btn=document.createElement('button');
      btn.type='button';btn.className='code-copy-btn';btn.textContent='复制';btn.setAttribute('aria-label','复制代码');
      let timer=0;
      btn.addEventListener('click',async()=>{
        const codeTd=fig.querySelector('td.code pre')||fig.querySelector('pre');
        const lines=codeTd?$$('.line',codeTd):[];
        const text=lines.length?lines.map(el=>el.textContent).join('\n'):(codeTd?.textContent||fig.textContent||'');
        const ok=await copyToClipboard(text.trimEnd());
        if(ok){
          SFX.play('copy');
          clearTimeout(timer);
          btn.classList.add('copied');btn.textContent='已复制 ✓';
          toast('代码片段已复制 ✦');
          timer=setTimeout(()=>{btn.classList.remove('copied');btn.textContent='复制'},1800);
        }else{
          SFX.play('glitch');
          toast('复制失败，请手动选择复制');
        }
      });
      fig.appendChild(btn);
    });
    postBody.addEventListener('click',async e=>{
      const anchor=e.target.closest('a.anchor, a.headerlink');
      if(!anchor)return;
      const href=anchor.getAttribute('href')||'';
      if(href.startsWith('#')){
        const url=location.origin+location.pathname+href;
        if(await copyToClipboard(url)){SFX.play('copy');toast('段落锚点链接已复制 ✦')}
      }
    });
    const slug=$('.post-page',main)?.dataset.slug,like=$('#like-post',main);
    if(like&&slug){const stars=store.get('stars',[]);if(stars.includes(slug)){like.classList.add('liked');like.innerHTML='已留一颗星 <b>★</b>'}like.addEventListener('click',()=>{let a=store.get('stars',[]);if(a.includes(slug)){a=a.filter(x=>x!==slug);like.classList.remove('liked');like.innerHTML='留一颗星 <b>☆</b>';SFX.play('unstar');toast('星星先收进口袋里 (´･ω･`) ')}else{a.push(slug);like.classList.add('liked');like.innerHTML='已留一颗星 <b>★</b>';SFX.play('star');toast('一颗星留在了这片梦里 (๑•̀ㅂ•́)و✧');burst(innerWidth/2,innerHeight/2)}store.set('stars',a);syncStarBadges(document)})}
    const tocLinks=$$('.toc a',main);
    tocLinks.forEach(a=>a.addEventListener('click',()=>{
      SFX.play('tick');
      if(innerWidth<=960){
        const det=a.closest('details.toc');
        if(det)det.open=false;
      }
    }));
    if(tocLinks.length&&typeof IntersectionObserver==='function'){
      const heads=tocLinks.map(a=>{const h=a.getAttribute('href')||'';if(!h.startsWith('#'))return null;let id=h.slice(1);try{id=decodeURIComponent(id)}catch(e){}return document.getElementById(id)}).filter(Boolean);
      tocObserver=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){tocLinks.forEach(a=>{const h=a.getAttribute('href')||'';let id=h.slice(1);try{id=decodeURIComponent(id)}catch(e){}const match=id===en.target.id;a.classList.toggle('active',match);if(match&&hudChapter)hudChapter.textContent=a.textContent.trim()})}}),{rootMargin:'-15% 0px -70% 0px'});
      heads.forEach(h=>tocObserver.observe(h));
    }
    if(slug){
      const mem=store.get('reading',{});
      if(mem[slug]&&mem[slug]>600&&!location.hash&&!$('#reading-resume',postBody)){
        const savedPos=mem[slug];
        const bar=document.createElement('div');
        bar.id='reading-resume';bar.className='reading-resume';
        bar.innerHTML='<span>上次已读到后文 · 要回到上次的位置吗？</span><div class="reading-resume-actions"><button type="button" data-resume="go">继续阅读</button><button type="button" data-resume="dismiss">从头开始</button></div>';
        bar.addEventListener('click',e=>{
          const act=e.target.closest('button')?.dataset.resume;if(!act)return;
          SFX.play(act==='go'?'page':'close');
          if(act==='go')scrollTo({top:savedPos,behavior:reduced?'auto':'smooth'});
          else{const next=store.get('reading',{});delete next[slug];store.set('reading',next)}
          bar.remove();
        });
        postBody.prepend(bar);
      }
      activePostSlug=slug;
    }
  }
  mountComments();mountContentWarning();mountContents();mountArchiveExplorer(main);mountArtifactRoom(main);bindFooterKaomojis(document);mount404Game(main);mountWorldExperience(main);
  if(document.body?.classList.contains('home-view')&&document.documentElement.dataset.boot!=='loading'){
    mountHomeEntrance(main,false);
  }
  updateScrollMetrics();onScroll();
  document.dispatchEvent(new CustomEvent('lens:routechange'));
}
mountPage();

/* ---------- search / command palette ---------- */
const palette=$('#command-palette'),pInput=$('#palette-input'),pResults=$('#palette-results'),pInfo=$('#palette-info');
let searchData=null,results=[],selected=0,searchTimer,paletteLastFocus=null;
if(palette&&'inert' in palette)palette.inert=true;
function enhancePaletteUI(){
  if(!palette||palette.dataset.enhanced==='1')return;
  palette.dataset.enhanced='1';
  const kbd=$('.palette-head kbd',palette);
  if(kbd){
    kbd.setAttribute('role','button');
    kbd.setAttribute('tabindex','0');
    kbd.setAttribute('aria-label','关闭搜索');
    kbd.title='关闭搜索 (ESC)';
    kbd.addEventListener('click',closePalette);
    kbd.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();closePalette()}});
  }
  const head=$('.palette-head',palette);
  const box=$('.palette-box',palette);
  if(head&&box&&!$('.palette-chips',box)){
    const chips=document.createElement('div');
    chips.className='palette-chips';
    const items=[
      {q:'',label:'全部'},
      {q:':stars',label:'★ 已加星'},
      {q:'小份故事',label:'小份故事'},
      {q:'杂谈',label:'杂谈'},
      {q:'自我观察',label:'自我观察'},
      {q:'实验',label:'实验'},
      {q:'中份故事',label:'中份故事'},
      {q:'AIGC',label:'AIGC'}
    ];
    chips.innerHTML=items.map(it=>`<button type="button" class="palette-chip${it.q===''?' active':''}" data-chip="${escapeHtml(it.q)}">${escapeHtml(it.label)}</button>`).join('');
    head.after(chips);
    chips.addEventListener('click',e=>{
      const btn=e.target.closest('.palette-chip');if(!btn)return;
      SFX.play('tick');
      const val=btn.dataset.chip||'';
      pInput.value=(val&&pInput.value.trim()===val)?'':val;
      pInput.focus();
      doSearch();
    });
  }
}
enhancePaletteUI();
async function loadSearch(){
  if(searchData)return searchData;
  try{
    const r=await fetch('/Zzz/assets/js/search.json?v=20261227c');
    if(!r.ok)throw new Error('search '+r.status);
    searchData=await r.json();
    return searchData;
  }catch(e){searchData=null;return []}
}
function openPalette(){
  setMenu(false);setLanguageMenu(false);
  if(!palette.classList.contains('open')){paletteLastFocus=document.activeElement;SFX.play('chime');}
  palette.classList.add('open');palette.setAttribute('aria-hidden','false');
  if('inert' in palette)palette.inert=false;
  syncBodyLock();
  setTimeout(()=>pInput.focus(),80);loadSearch().then(()=>doSearch());
}
function closePalette(silent=false){
  if(!palette?.classList.contains('open'))return;
  if(!silent)SFX.play('close');
  palette.classList.remove('open');palette.setAttribute('aria-hidden','true');
  if('inert' in palette)palette.inert=true;
  syncBodyLock();
  if(paletteLastFocus&&palette.contains(document.activeElement))paletteLastFocus.focus?.({preventScroll:true});
  paletteLastFocus=null;
}
$$('.search-trigger').forEach(b=>b.addEventListener('click',openPalette));
$('.palette-backdrop')?.addEventListener('click',()=>closePalette(false));
document.addEventListener('keydown',e=>{
  const modalBlocking=!!($('#world-mg-overlay.open')||$('#world-specimen-modal.open')||$('#content-warning.open')||$('#world-infinite-stage.is-fullscreen')||lbState.open||eggOpen);
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){if(modalBlocking)return;e.preventDefault();palette.classList.contains('open')?closePalette(false):openPalette()}
  if(e.key==='/'&&!modalBlocking&&!palette.classList.contains('open')&&!['INPUT','TEXTAREA'].includes(document.activeElement.tagName)){e.preventDefault();openPalette()}
  if(!palette?.classList.contains('open'))return;
  if(e.key==='ArrowDown'){e.preventDefault();SFX.play('tick');selected=Math.min(results.length-1,selected+1);renderResults()}
  if(e.key==='ArrowUp'){e.preventDefault();SFX.play('tick');selected=Math.max(0,selected-1);renderResults()}
  if(e.key==='Enter'&&results[selected]){e.preventDefault();navigate(results[selected].url)}
});
pInput?.addEventListener('input',()=>{clearTimeout(searchTimer);searchTimer=setTimeout(doSearch,90)});
function highlight(text,q){
  const raw=String(text??'');
  const tokens=(Array.isArray(q)?q:String(q||'').trim().split(/\s+/)).map(t=>t.trim()).filter(t=>t&&t!==':stars'&&t!=='★');
  if(!tokens.length)return escapeHtml(raw);
  const escRe=tokens.map(t=>t.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).sort((a,b)=>b.length-a.length);
  const re=new RegExp('('+escRe.join('|')+')','gi');
  let out='',last=0,m;
  while((m=re.exec(raw))!==null){
    if(m.index>last)out+=escapeHtml(raw.slice(last,m.index));
    out+='<mark>'+escapeHtml(m[0])+'</mark>';
    last=m.index+m[0].length;
    if(!m[0].length)break;
  }
  if(last<raw.length)out+=escapeHtml(raw.slice(last));
  return out;
}
async function doSearch(){
  const q=pInput.value.trim();
  $$('.palette-chip',palette).forEach(btn=>btn.classList.toggle('active',(btn.dataset.chip||'')===q));
  const data=await loadSearch();
  const stars=new Set(store.get('stars',[]));
  if(!q){
    results=data.slice(0,8).map(x=>({...x,score:0,idx:-1}));
    pInfo.textContent=`输入关键词（支持多词空格组合），穿越 ${data.length} 片梦的碎片；也可点选标签或 :stars`;
  }else{
    const tokens=q.toLowerCase().split(/\s+/).filter(Boolean);
    const wantStar=tokens.includes(':stars')||tokens.includes('★');
    const textTokens=tokens.filter(t=>t!==':stars'&&t!=='★');
    results=data.map(x=>{
      if(wantStar&&!stars.has(x.slug))return null;
      if(!textTokens.length)return{...x,score:80,idx:-1};
      const titleLow=(x.title||'').toLowerCase();
      const labelsLow=(x.labels||[]).join(' ').toLowerCase();
      const dateLow=(x.date||'').toLowerCase();
      const textLow=(x.text||'').toLowerCase();
      let total=0,firstIdx=-1;
      for(const tok of textTokens){
        let s=0;
        if(titleLow.includes(tok))s+=100;
        if(labelsLow.includes(tok))s+=45;
        if(dateLow.includes(tok))s+=25;
        const pos=textLow.indexOf(tok);
        if(pos>=0){s+=20;if(firstIdx<0||pos<firstIdx)firstIdx=pos}
        if(s===0)return null;
        total+=s;
      }
      return{...x,score:total,idx:firstIdx};
    }).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,14);
    pInfo.textContent=results.length
      ?`找到 ${results.length} 片相关碎片${wantStar?'（仅星标）':''}`
      :(wantStar&&!stars.size?'还没有星标碎片 · 在文章末尾点「留一颗星」即可收藏':'没有找到。换个词，或者去梦里别处看看。 (｡•́︿•̀｡)');
  }
  selected=0;renderResults();
}
function renderResults(){
  const q=pInput.value.trim();
  const stars=new Set(store.get('stars',[]));
  pResults.innerHTML=results.map((r,i)=>{
    let snippet=r.excerpt||'';
    if(q&&r.idx>=0)snippet=(r.text||'').slice(Math.max(0,r.idx-35),r.idx+90);
    const starMark=stars.has(r.slug)?' ★':'';
    return `<a class="palette-item ${i===selected?'selected':''}" href="${escapeHtml(r.url)}" data-link data-i="${i}"><span class="num">${String(i+1).padStart(2,'0')}</span><div><strong>${highlight(r.title,q)}</strong><small>${escapeHtml(r.date)} · ${escapeHtml((r.labels||[]).join(' / '))}${starMark}</small></div><span>↗</span><p>${highlight(snippet,q)}</p></a>`
  }).join('');
  $$('.palette-item',pResults).forEach(el=>{
    el.addEventListener('mousemove',()=>{selected=+el.dataset.i;$$('.palette-item',pResults).forEach(x=>x.classList.toggle('selected',x===el))});
    el.addEventListener('click',e=>{e.preventDefault();navigate(el.getAttribute('href'))});
  });
  $('.palette-item.selected')?.scrollIntoView({block:'nearest'});
}

/* ---------- BGM player (studio deck, reactive canvas viz, scrub, modes, autoplay, SFX & continuity) ---------- */
const audio=new Audio();audio.preload='auto';
let playlist=[],playlistPromise=null,trackIndex=store.get('trackIndex',0),isPlaying=false,seeking=false,pendingPlayTrack=null;
let playMode=store.get('playMode','seq');if(!['seq','loop','shuffle'].includes(playMode))playMode='seq';
let sleepEnd=0,sleepTimerId=0,preMuteVol=0.7,vizRaf=0,vizCanvas=null,vizCtx=null;
let userPaused=false;try{userPaused=sessionStorage.getItem('lenszzz:musicPaused')==='1'}catch(e){}
let awaitingAutoplay=false,gestureHandler=null;
const playerRoot=$('#player'),disc=$('#player-disc'),playerPanel=$('#player-panel'),trackName=$('#track-name'),trackStatus=$('#track-status'),trackProgress=$('#track-progress'),trackList=$('#track-list');

let deckBadgeEl=null,trackArtistEl=null,timeCurEl=null,timeTotEl=null,seekTipEl=null,sleepPillEl=null,btnModeEl=null,btnSleepEl=null,btnMuteEl=null,btnSfxEl=null,btnHapticsEl=null,btnGyroEl=null,timelineEl=$('.player-timeline',playerRoot||document);
let readAloudActive=false;
document.addEventListener('lens:readaloud',e=>{
  readAloudActive=!!e.detail?.active;
  if(readAloudActive){clearAutoplayArm();if(!audio.paused)audio.pause();}
});
document.addEventListener('lens:readaloud-panel',e=>{
  if(e.detail?.open&&playerRoot?.classList.contains('open')){playerRoot.classList.remove('open');disc?.setAttribute('aria-expanded','false');stopViz();}
});

function setUserPaused(val){
  userPaused=!!val;
  try{sessionStorage.setItem('lenszzz:musicPaused',userPaused?'1':'0')}catch(e){}
}
function syncSfxUI(){
  if(!btnSfxEl)return;
  const on=SFX.isEnabled();
  btnSfxEl.classList.toggle('is-active',on);
  btnSfxEl.setAttribute('aria-pressed',String(on));
  btnSfxEl.textContent=on?'🔊 SFX':'🔇 SFX';
  btnSfxEl.title=on?'界面音效已开启（点击静音）':'界面音效已静音（点击开启）';
}
function syncHapticsUI(){
  if(!btnHapticsEl)return;
  const on=Haptics.isEnabled();
  btnHapticsEl.classList.toggle('is-active',on);
  btnHapticsEl.setAttribute('aria-pressed',String(on));
  btnHapticsEl.textContent=on?'📳 震':'📴 震';
  btnHapticsEl.title=on?'触觉震动已开启（点击关闭）':'触觉震动已关闭（点击开启）';
}
function syncGyroUI(){
  if(!btnGyroEl)return;
  const on=Sensors.isEnabled()&&(Sensors.isLive()||Sensors.isActive()||!Sensors.needsPermission()||Sensors.getPermissionState()==='granted');
  btnGyroEl.classList.toggle('is-active',on&&Sensors.isEnabled());
  btnGyroEl.setAttribute('aria-pressed',String(on&&Sensors.isEnabled()));
  btnGyroEl.textContent=Sensors.isLive()?'⌖ 体感✓':'⌖ 体感';
  btnGyroEl.title=Sensors.isLive()?'体感视差与摇一摇已连接（点击校准/切换）':'点击启用手机陀螺仪视差与摇一摇';
}

function enhancePlayerUI(){
  if(!playerRoot||playerRoot.dataset.upgraded==='1')return;
  playerRoot.dataset.upgraded='1';
  if(disc){
    disc.innerHTML=`
      <svg class="disc-svg" viewBox="0 0 64 64" aria-hidden="true">
        <circle class="disc-ring-bg" cx="32" cy="32" r="28"/>
        <circle class="disc-ring-arc" cx="32" cy="32" r="28"/>
        <g class="disc-rotor">
          <circle class="disc-vinyl" cx="32" cy="32" r="22"/>
          <circle class="disc-groove" cx="32" cy="32" r="17.5"/>
          <circle class="disc-groove" cx="32" cy="32" r="13.5"/>
          <circle class="disc-label" cx="32" cy="32" r="7.2"/>
          <circle class="disc-spindle" cx="32" cy="32" r="2.1"/>
        </g>
      </svg>
      <i class="disc-led" aria-hidden="true"></i>
      <b></b>
    `;
  }
  if(!playerPanel)return;
  const cover=$('.player-cover',playerPanel);
  const meta=$('.player-meta',playerPanel);
  const buttons=$('.player-buttons',playerPanel);
  timelineEl=$('.player-timeline',playerPanel);

  const deckTop=document.createElement('div');
  deckTop.className='player-deck-top';
  const showHaptics=Haptics.isSupported();
  const showGyro=Sensors.isSupported()&&(Sensors.isTouchLike()||Sensors.needsPermission()||Sensors.isLive());
  deckTop.innerHTML=`
    <span class="player-deck-badge" id="player-deck-badge"><i></i><span>DECK // 25</span></span>
    <div class="player-deck-right">
      <button type="button" class="player-sfx-btn" id="btn-sfx" aria-label="切换界面音效"></button>
      ${showHaptics?'<button type="button" class="player-sfx-btn" id="btn-haptics" aria-label="切换触觉震动"></button>':''}
      ${showGyro?'<button type="button" class="player-sfx-btn" id="btn-gyro" aria-label="启用或切换陀螺仪体感"></button>':''}
      <span class="player-sleep-pill" id="player-sleep-pill" hidden></span>
      <button type="button" class="player-collapse" id="btn-player-close" aria-label="收起播放器" title="收起播放器 (ESC)">−</button>
    </div>
  `;
  playerPanel.prepend(deckTop);
  deckBadgeEl=$('#player-deck-badge',deckTop);
  sleepPillEl=$('#player-sleep-pill',deckTop);
  btnSfxEl=$('#btn-sfx',deckTop);
  btnHapticsEl=$('#btn-haptics',deckTop);
  btnGyroEl=$('#btn-gyro',deckTop);
  syncSfxUI();
  syncHapticsUI();
  syncGyroUI();
  Sensors.onStateChange(syncGyroUI);
  btnSfxEl?.addEventListener('click',()=>{
    const on=SFX.toggle();
    syncSfxUI();
    toast(on?'界面触感音效已开启 ✦':'界面触感音效已静音');
  });
  btnHapticsEl?.addEventListener('click',()=>{
    const on=Haptics.toggle();
    syncHapticsUI();
    toast(on?'触觉震动反馈已开启 ✦':'触觉震动反馈已关闭');
  });
  btnGyroEl?.addEventListener('click',async()=>{
    if(Sensors.needsPermission()&&Sensors.getPermissionState()!=='granted'){
      const res=await Sensors.requestAndEnable();
      if(!res.ok){SFX.play('glitch');toast('传感器授权未允许 · 可在浏览器设置中开启');return}
      SFX.play('lock');
      syncGyroUI();
      toast('陀螺仪与摇一摇漫游已就绪 ⌖');
      return;
    }
    const next=!Sensors.isEnabled();
    Sensors.setEnabled(next);
    SFX.play(next?'lock':'close');
    syncGyroUI();
    toast(next?'体感视差与摇一摇漫游已开启 ⌖':'体感传感器已暂停');
  });
  $('#btn-player-close',deckTop)?.addEventListener('click',()=>{
    SFX.play('close');
    playerRoot.classList.remove('open');
    disc?.setAttribute('aria-expanded','false');
    stopViz();
  });

  if(cover&&meta){
    const headerRow=document.createElement('div');
    headerRow.className='player-header-row';
    cover.parentNode.insertBefore(headerRow,cover);
    headerRow.append(cover,meta);
    if(!$('.cover-vinyl',cover)){
      const vinyl=document.createElement('span');
      vinyl.className='cover-vinyl';vinyl.setAttribute('aria-hidden','true');
      cover.prepend(vinyl);
    }
    if(!$('.eq-bars',cover)){
      const eq=document.createElement('span');
      eq.className='eq-bars';eq.setAttribute('aria-hidden','true');
      eq.innerHTML='<i></i><i></i><i></i><i></i>';
      cover.appendChild(eq);
    }
    if(!$('#track-artist',meta)){
      trackArtistEl=document.createElement('span');
      trackArtistEl.id='track-artist';
      trackArtistEl.className='player-artist';
      trackArtistEl.textContent='C418 · MINECRAFT ARCHIVE';
      meta.appendChild(trackArtistEl);
    }
  }

  if(timelineEl){
    const vizWrap=document.createElement('div');
    vizWrap.className='player-viz-wrap';
    vizWrap.innerHTML='<canvas id="player-viz" class="player-viz" width="300" height="26" aria-hidden="true"></canvas>';
    timelineEl.parentNode.insertBefore(vizWrap,timelineEl);
    vizCanvas=$('#player-viz',vizWrap);
    vizCtx=vizCanvas?.getContext('2d')||null;

    const timeRow=document.createElement('div');
    timeRow.className='player-time-row';
    timeRow.innerHTML='<span id="time-current">0:00</span><span id="time-total">0:00</span>';
    timelineEl.parentNode.insertBefore(timeRow,timelineEl);
    timeCurEl=$('#time-current',timeRow);
    timeTotEl=$('#time-total',timeRow);

    seekTipEl=document.createElement('span');
    seekTipEl.className='player-seek-tip';
    seekTipEl.textContent='0:00';
    timelineEl.appendChild(seekTipEl);
  }

  if(buttons){
    btnModeEl=document.createElement('button');
    btnModeEl.id='btn-mode';btnModeEl.type='button';
    btnModeEl.setAttribute('aria-label','切换播放模式');
    buttons.prepend(btnModeEl);

    btnSleepEl=document.createElement('button');
    btnSleepEl.id='btn-sleep';btnSleepEl.type='button';
    btnSleepEl.textContent='☾';
    btnSleepEl.title='睡眠定时';
    btnSleepEl.setAttribute('aria-label','设置睡眠定时');
    const volInput=$('#volume',buttons);
    if(volInput){
      const volWrap=document.createElement('div');
      volWrap.className='player-vol-wrap';
      btnMuteEl=document.createElement('button');
      btnMuteEl.id='btn-mute';btnMuteEl.type='button';
      btnMuteEl.className='btn-mute';
      btnMuteEl.textContent='🔊';
      btnMuteEl.title='静音 / 取消静音';
      btnMuteEl.setAttribute('aria-label','静音或取消静音');
      volInput.parentNode.insertBefore(btnSleepEl,volInput);
      volInput.parentNode.insertBefore(volWrap,volInput);
      volWrap.append(btnMuteEl,volInput);
    }else{
      buttons.appendChild(btnSleepEl);
    }
  }
}
enhancePlayerUI();

function fmt(s){if(!isFinite(s)||s<0)return'0:00';return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')}
function setTimelineVisual(ratio){
  const clamped=Math.max(0,Math.min(1,ratio||0));
  const str=clamped.toFixed(4);
  playerRoot?.style.setProperty('--track-p',str);
  if(trackProgress){
    trackProgress.style.setProperty('--track-p',str);
    trackProgress.style.transform=`scaleX(${str})`;
  }
}
function updateModeUI(){
  if(!btnModeEl)return;
  const meta={seq:['→','顺序播放'],loop:['↻1','单曲循环'],shuffle:['⇄','随机漫游']}[playMode]||['→','顺序播放'];
  btnModeEl.textContent=meta[0];
  btnModeEl.title=meta[1];
  btnModeEl.classList.toggle('is-active',playMode!=='seq');
  const cur=playlist[trackIndex];
  audio.loop=playMode==='loop'||!!cur?.loop;
}
function updateVolumeUI(){
  const v=audio.muted?0:audio.volume;
  if($('#volume'))$('#volume').value=String(v);
  if(btnMuteEl)btnMuteEl.textContent=v<=0.01?'🔇':'🔊';
}
function drawVizFrame(now=0){
  if(!vizCtx||!vizCanvas)return;
  const w=vizCanvas.width,h=vizCanvas.height;
  vizCtx.clearRect(0,0,w,h);
  const bars=28,gap=3,bw=(w-gap*(bars-1))/bars;
  const isLight=document.documentElement.dataset.theme==='light';
  const active=!audio.paused&&isPlaying;
  const volBoost=audio.muted?0.12:Math.max(0.25,audio.volume);
  const t=(audio.currentTime||0)*2.4+now*0.0022;
  for(let i=0;i<bars;i++){
    let amp=0.14;
    if(active&&!reduced){
      const seed=(trackIndex+1)*0.73+i*0.47;
      const wave=0.5+0.5*Math.sin(t*(1.1+(i%5)*0.22)+seed);
      const wave2=0.5+0.5*Math.cos(t*0.68-i*0.37+seed*1.4);
      const centerWeight=1-Math.abs(i/(bars-1)-0.5)*0.55;
      amp=Math.min(0.98,0.16+(0.42*wave+0.4*wave2)*centerWeight*volBoost);
    }else{
      amp=0.12+0.04*Math.sin(i*0.6+trackIndex);
    }
    const bh=Math.max(2,Math.round(amp*(h-2)));
    const x=Math.round(i*(bw+gap));
    const y=h-bh;
    vizCtx.fillStyle=active
      ?(i%7===0?'#7fd2e2':(isLight?'#855317':'#e1ad62'))
      :(isLight?'rgba(36,34,29,0.28)':'rgba(220,215,201,0.22)');
    vizCtx.globalAlpha=active?(0.48+amp*0.52):0.55;
    vizCtx.fillRect(x,y,Math.ceil(bw),bh);
  }
  vizCtx.globalAlpha=1;
}
function startViz(){
  if(vizRaf||!vizCtx||reduced||document.hidden||!playerRoot?.classList.contains('open'))return;
  const loop=(ts)=>{
    if(!playerRoot?.classList.contains('open')||document.hidden||(audio.paused&&!isPlaying)){vizRaf=0;drawVizFrame(ts);return}
    drawVizFrame(ts);
    vizRaf=requestAnimationFrame(loop);
  };
  vizRaf=requestAnimationFrame(loop);
}
function stopViz(){
  cancelAnimationFrame(vizRaf);vizRaf=0;
  drawVizFrame(0);
}
function updateSleepUI(){
  if(!sleepPillEl||!btnSleepEl)return;
  if(!sleepEnd){
    sleepPillEl.hidden=true;btnSleepEl.classList.remove('is-active');
    return;
  }
  const rem=Math.max(0,Math.ceil((sleepEnd-Date.now())/1000));
  sleepPillEl.hidden=false;
  sleepPillEl.textContent='SLEEP '+fmt(rem);
  btnSleepEl.classList.add('is-active');
}
function setSleepMinutes(mins){
  clearInterval(sleepTimerId);sleepTimerId=0;
  if(!mins){sleepEnd=0;updateSleepUI();return}
  sleepEnd=Date.now()+mins*60000;
  const baseVol=audio.volume||0.7;
  updateSleepUI();
  sleepTimerId=setInterval(()=>{
    const ms=sleepEnd-Date.now();
    if(ms<=0){
      clearInterval(sleepTimerId);sleepTimerId=0;sleepEnd=0;
      audio.pause();
      audio.volume=baseVol;
      updateVolumeUI();updateSleepUI();
      toast('晚安，梦的声景已轻轻收起 ☾');
      return;
    }
    if(ms<3000&&!audio.paused){
      audio.volume=Math.max(0.02,baseVol*(ms/3000));
    }
    updateSleepUI();
  },500);
}
function syncMediaSession(){
  if(!('mediaSession' in navigator)||!playlist[trackIndex])return;
  const t=playlist[trackIndex];
  try{
    navigator.mediaSession.metadata=new MediaMetadata({
      title:t.title,
      artist:t.credit||'C418',
      album:'Lens Zzz 的小屋 · Dream Archive',
      artwork:[{src:'/Zzz/assets/images/zzz-7390670f.webp',sizes:'512x512',type:'image/webp'}]
    });
    navigator.mediaSession.setActionHandler('play',()=>audio.play().catch(()=>{}));
    navigator.mediaSession.setActionHandler('pause',()=>audio.pause());
    navigator.mediaSession.setActionHandler('previoustrack',()=>loadTrack(trackIndex-1,true));
    navigator.mediaSession.setActionHandler('nexttrack',()=>playNextTrack());
    navigator.mediaSession.setActionHandler('seekto',d=>{if(isFinite(d.seekTime)&&audio.duration)audio.currentTime=Math.max(0,Math.min(audio.duration,d.seekTime))});
  }catch(e){}
}
function clearAutoplayArm(){
  awaitingAutoplay=false;
  disc?.classList.remove('is-armed');
  if(gestureHandler){
    ['pointerdown','keydown','touchstart','click'].forEach(ev=>document.removeEventListener(ev,gestureHandler));
    gestureHandler=null;
  }
}
function armGestureAutoplay(){
  if(readAloudActive||userPaused||!audio.paused||awaitingAutoplay)return;
  awaitingAutoplay=true;
  disc?.classList.add('is-armed');
  if(trackStatus)trackStatus.textContent='轻触页面任意处 · 自动接入声景 ♪';
  gestureHandler=(e)=>{
    SFX.unlock();
    if(readAloudActive||userPaused||!audio.paused){clearAutoplayArm();return}
    if(e.target?.closest?.('#btn-play,#btn-player-close,#lens-read-aloud,#read-aloud-inline')){clearAutoplayArm();return}
    clearAutoplayArm();
    if(audio.src){
      audio.play().catch(()=>{});
    }
  };
  ['pointerdown','keydown','touchstart','click'].forEach(ev=>document.addEventListener(ev,gestureHandler,{passive:true}));
}
function attemptAutoplay(){
  if(readAloudActive||userPaused||!audio.src||!audio.paused)return;
  try{
    const p=audio.play();
    if(p&&typeof p.then==='function'){
      p.then(()=>clearAutoplayArm()).catch(()=>{
        if(!userPaused&&audio.paused)armGestureAutoplay();
      });
    }
  }catch(e){
    if(!userPaused&&audio.paused)armGestureAutoplay();
  }
}
{
  const unlockOnce=()=>{
    SFX.unlock();
    ['pointerdown','keydown'].forEach(ev=>document.removeEventListener(ev,unlockOnce));
  };
  ['pointerdown','keydown'].forEach(ev=>document.addEventListener(ev,unlockOnce,{passive:true}));
}
function savePlayerState(){
  try{sessionStorage.setItem('lenszzz:player',JSON.stringify({src:audio.src,index:trackIndex,time:audio.currentTime||0,playing:!audio.paused&&!!audio.src,volume:audio.volume,muted:audio.muted}))}catch(e){}
}
function loadTrack(i,autoplay=true){
  if(!playlist.length)return;
  trackIndex=((Number(i)||0)%playlist.length+playlist.length)%playlist.length;store.set('trackIndex',trackIndex);
  audio.loop=playMode==='loop'||!!playlist[trackIndex].loop;
  audio.src=playlist[trackIndex].src;audio.load();
  setTimelineVisual(0);
  if(timeCurEl)timeCurEl.textContent='0:00';
  if(timeTotEl)timeTotEl.textContent='0:00';
  if(trackStatus&&autoplay)trackStatus.textContent='正在加载音轨…';
  updateTrackUI();
  syncMediaSession();
  drawVizFrame(0);
  if(autoplay){
    setUserPaused(false);
    clearAutoplayArm();
    audio.play().catch(()=>toast('浏览器阻止了自动播放，请再点一次'));
  }
  savePlayerState();
}
function playNextTrack(){
  if(!playlist.length)return;
  if(playMode==='shuffle'&&playlist.length>1){
    let next=trackIndex;
    while(next===trackIndex)next=Math.floor(Math.random()*playlist.length);
    loadTrack(next,true);
  }else{
    loadTrack(trackIndex+1,true);
  }
}
function updateTrackUI(){
  const t=playlist[trackIndex];if(!t)return;
  trackName.textContent=String(trackIndex+1).padStart(2,'0')+' · '+t.title.toUpperCase();
  if(trackArtistEl)trackArtistEl.textContent=(t.credit||'C418 · MINECRAFT')+(t.loop?' · LOOP':'');
  if(deckBadgeEl){
    const span=$('span',deckBadgeEl);
    if(span)span.textContent=`DECK // ${String(trackIndex+1).padStart(2,'0')} OF ${playlist.length}`;
  }
  $$('#track-list li').forEach((li,i)=>li.classList.toggle('active',i===trackIndex));
  document.title=document.title.replace(/^♫ /,'');
}
function ensurePlaylist(restoreSaved=false){
  if(playlist.length)return Promise.resolve(playlist);
  if(!playlistPromise){
    playlistPromise=fetch('/Zzz/assets/audio/playlist.json').then(r=>{
      if(!r.ok)throw new Error('playlist '+r.status);
      return r.json();
    }).then(list=>{
      playlist=Array.isArray(list)?list:[];
      if(trackList){
        trackList.innerHTML=playlist.map((t,i)=>`<li data-i="${i}"><span>${escapeHtml(t.title)}</span>${t.loop?'<em>LOOP</em>':(t.credit?'<em>CC0</em>':'')}</li>`).join('');
        $$('#track-list li').forEach(li=>li.addEventListener('click',()=>{SFX.play('tick');loadTrack(+li.dataset.i,true)}));
      }
      if(!playlist.length)return playlist;
      let saved=null;try{saved=JSON.parse(sessionStorage.getItem('lenszzz:player')||'null')}catch(e){}
      if(pendingPlayTrack!==null&&playlist[pendingPlayTrack]){
        const idx=pendingPlayTrack;pendingPlayTrack=null;$('#player')?.classList.add('open');$('#player-disc')?.setAttribute('aria-expanded','true');loadTrack(idx,true);toast('接入深空声景 · 音乐可随时暂停',3200);
      }else if(restoreSaved&&saved){
        trackIndex=((Number(saved.index)||0)%playlist.length+playlist.length)%playlist.length;audio.volume=saved.volume??.7;audio.muted=!!saved.muted;preMuteVol=audio.volume||.7;
        audio.loop=playMode==='loop'||!!playlist[trackIndex]?.loop;audio.src=saved.src||playlist[trackIndex].src;audio.currentTime=saved.time||0;
        updateVolumeUI();updateModeUI();updateTrackUI();syncMediaSession();drawVizFrame(0);
        if(saved.playing===false&&userPaused){
          if(trackStatus)trackStatus.textContent='已暂停 · '+fmt(audio.currentTime);
        }else if(!userPaused){
          attemptAutoplay();
        }
      }else{
        trackIndex=((Number(trackIndex)||0)%playlist.length+playlist.length)%playlist.length;
        audio.volume=.7;preMuteVol=.7;
        audio.loop=playMode==='loop'||!!playlist[trackIndex]?.loop;
        if(playlist[trackIndex]?.src)audio.src=playlist[trackIndex].src;
        updateVolumeUI();updateModeUI();updateTrackUI();syncMediaSession();drawVizFrame(0);
        if(restoreSaved&&!userPaused)attemptAutoplay();
      }
      return playlist;
    }).catch(()=>{
      playlistPromise=null;
      if(trackStatus)trackStatus.textContent='播放列表加载失败';
      return [];
    });
  }
  return playlistPromise;
}
async function togglePlay(){
  SFX.play('tick');
  if(!playlist.length){
    const list=await ensurePlaylist(false);
    if(!list.length){toast('播放列表加载失败，请稍后再试');return}
  }
  if(!audio.src||audio.src===location.href)loadTrack(trackIndex,false);
  if(audio.paused){
    setUserPaused(false);
    clearAutoplayArm();
    audio.play().catch(()=>toast('浏览器阻止了自动播放，请再点一次'));
  }else{
    setUserPaused(true);
    clearAutoplayArm();
    audio.pause();
  }
}
$('#btn-play')?.addEventListener('click',togglePlay);
$('#btn-prev')?.addEventListener('click',async()=>{
  SFX.play('tick');
  if(!playlist.length&&!(await ensurePlaylist(false)).length){toast('播放列表加载失败，请稍后再试');return}
  loadTrack(trackIndex-1,true);
});
$('#btn-next')?.addEventListener('click',async()=>{
  SFX.play('tick');
  if(!playlist.length&&!(await ensurePlaylist(false)).length){toast('播放列表加载失败，请稍后再试');return}
  playNextTrack();
});
btnModeEl?.addEventListener('click',()=>{
  SFX.play('tick');
  const order=['seq','loop','shuffle'];
  playMode=order[(order.indexOf(playMode)+1)%order.length];
  store.set('playMode',playMode);
  updateModeUI();
  toast({seq:'播放模式：顺序播放',loop:'播放模式：单曲循环',shuffle:'播放模式：随机漫游'}[playMode]);
});
btnSleepEl?.addEventListener('click',()=>{
  SFX.play('tick');
  const nowRem=sleepEnd?Math.ceil((sleepEnd-Date.now())/60000):0;
  const nextMin=nowRem===0?15:(nowRem<=15?30:(nowRem<=30?60:0));
  setSleepMinutes(nextMin);
  toast(nextMin?`睡眠定时：${nextMin} 分钟后渐隐停止`:'已关闭睡眠定时');
});
btnMuteEl?.addEventListener('click',()=>{
  SFX.play('tick');
  if(audio.muted||audio.volume<=0.01){
    audio.muted=false;audio.volume=preMuteVol>0.02?preMuteVol:0.7;
  }else{
    preMuteVol=audio.volume;audio.muted=true;
  }
  updateVolumeUI();savePlayerState();
});
$('#player-disc')?.addEventListener('click',()=>{
  const open=playerRoot.classList.toggle('open');
  SFX.play(open?'page':'close');
  disc?.setAttribute('aria-expanded',String(open));
  if(open){window.LensReadAloud?.close?.();if(!playlist.length)ensurePlaylist(false);startViz()}
  else stopViz();
});
$('#btn-list')?.addEventListener('click',async()=>{
  SFX.play('tick');
  if(!playlist.length&&!(await ensurePlaylist(false)).length){toast('播放列表加载失败，请稍后再试');return}
  const open=trackList.classList.toggle('open');
  $('#btn-list')?.setAttribute('aria-expanded',String(open));
  if(open)$('#track-list li.active')?.scrollIntoView({block:'nearest'});
});
$('#volume')?.addEventListener('input',e=>{
  const val=+e.target.value;
  audio.muted=val<=0.005;
  audio.volume=val;
  if(val>0.02)preMuteVol=val;
  updateVolumeUI();savePlayerState();
});
if(timelineEl){
  const ratioFromPointer=(e)=>{
    const r=timelineEl.getBoundingClientRect();
    return r.width>0?Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)):0;
  };
  const showTip=(ratio)=>{
    if(!seekTipEl||!audio.duration)return;
    seekTipEl.style.left=(ratio*100).toFixed(2)+'%';
    seekTipEl.textContent=fmt(ratio*audio.duration);
  };
  timelineEl.addEventListener('pointermove',e=>{
    if(!audio.duration)return;
    const ratio=ratioFromPointer(e);
    showTip(ratio);
    if(seeking){setTimelineVisual(ratio);if(timeCurEl)timeCurEl.textContent=fmt(ratio*audio.duration)}
  });
  timelineEl.addEventListener('pointerdown',e=>{
    if(!audio.duration)return;
    SFX.play('tick');
    seeking=true;timelineEl.classList.add('is-scrubbing');
    timelineEl.setPointerCapture?.(e.pointerId);
    const ratio=ratioFromPointer(e);
    setTimelineVisual(ratio);showTip(ratio);
    if(timeCurEl)timeCurEl.textContent=fmt(ratio*audio.duration);
  });
  const endScrub=(e)=>{
    if(!seeking)return;
    seeking=false;timelineEl.classList.remove('is-scrubbing');
    if(audio.duration){
      const ratio=ratioFromPointer(e);
      audio.currentTime=ratio*audio.duration;
      setTimelineVisual(ratio);
      SFX.play('lock');
    }
  };
  timelineEl.addEventListener('pointerup',endScrub);
  timelineEl.addEventListener('pointercancel',()=>{seeking=false;timelineEl.classList.remove('is-scrubbing')});
}
audio.addEventListener('loadedmetadata',()=>{
  if(timeTotEl)timeTotEl.textContent=fmt(audio.duration);
});
audio.addEventListener('play',()=>{
  clearAutoplayArm();
  isPlaying=true;playerRoot?.classList.add('is-playing');disc?.classList.add('playing');
  $('#btn-play').textContent='⏸';
  trackStatus.textContent='正在播放 · '+fmt(audio.currentTime)+(isFinite(audio.duration)?' / '+fmt(audio.duration):'');
  startViz();savePlayerState();
});
audio.addEventListener('pause',()=>{
  isPlaying=false;playerRoot?.classList.remove('is-playing');disc?.classList.remove('playing');
  $('#btn-play').textContent='▶';
  trackStatus.textContent=(awaitingAutoplay?'轻触页面任意处 · 自动接入声景 ♪':'已暂停 · '+fmt(audio.currentTime));
  stopViz();savePlayerState();
});
audio.addEventListener('ended',()=>{
  if(playMode==='loop'){audio.currentTime=0;audio.play().catch(()=>{});return}
  playNextTrack();
});
audio.addEventListener('timeupdate',()=>{
  if(audio.duration&&!seeking){
    const ratio=Math.max(0,Math.min(1,audio.currentTime/audio.duration));
    setTimelineVisual(ratio);
    if(timeCurEl)timeCurEl.textContent=fmt(audio.currentTime);
    if(timeTotEl)timeTotEl.textContent=fmt(audio.duration);
  }
  if(isPlaying)trackStatus.textContent='正在播放 · '+fmt(audio.currentTime)+(isFinite(audio.duration)?' / '+fmt(audio.duration):'');
});
audio.addEventListener('error',()=>{if(audio.src)trackStatus.textContent='音源加载失败，试试下一首';stopViz()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopViz();else if(isPlaying&&playerRoot?.classList.contains('open'))startViz()});
setInterval(savePlayerState,4000);
addEventListener('pagehide',savePlayerState);
document.addEventListener('click',async e=>{
  const trigger=e.target.closest('[data-play-track]');if(!trigger)return;
  const idx=Number(trigger.dataset.playTrack);
  window.LensAudio.playTrack(idx);
});
window.LensAudio={
  async playTrack(idx){
    setUserPaused(false);
    clearAutoplayArm();
    if(!playlist.length){
      pendingPlayTrack=idx;toast('正在载入深空声景……');
      const list=await ensurePlaylist(false);
      if(!list.length){pendingPlayTrack=null;toast('深空声景加载失败，请重试');}
      return;
    }
    if(!playlist[idx]){toast('这段声景还在信号之外');return}
    $('#player')?.classList.add('open');$('#player-disc')?.setAttribute('aria-expanded','true');loadTrack(idx,true);toast('接入深空声景 · 音乐可随时暂停',3200);
  },
  pause(){setUserPaused(true);clearAutoplayArm();if(!audio.paused)audio.pause()},
  isPlaying(){return !audio.paused&&!!audio.src}
};
ensurePlaylist(true);

/* ---------- terminal easter egg: triple click + commands ---------- */
const eggLines=[
  '<span class="nb-log-tag" style="color:#e94f4f">// WARNING:</span> [已解密] 你相信这个世界是由？组成的吗？',
  '<span class="nb-log-tag" style="color:#e94f4f">// SIGNAL LOST:</span> 雨水倒流回天空，时钟的秒针开始生锈。',
  '<span class="nb-log-tag" style="color:#e94f4f">// WANDERER:</span> 在废墟里，听到了一声叹息。',
  '<span class="nb-log-tag" style="color:#e94f4f">// TIMEOUT:</span> 不要注视深渊太久，会超时哦。',
  '<span class="nb-log-tag" style="color:#e94f4f">// CACHE CLEARED:</span> 有些故事没有记录，一起清空了。',
  '<span class="nb-log-tag" style="color:#e94f4f">// GLITCH:</span> 你点得太快，错位了半秒。'
];
const termTitle=$('#terminal-title'),termBody=$('#terminal-body');
let clickCount=0,clickTimer;
function addLog(html){const p=document.createElement('p');p.className='nb-log-line';p.innerHTML=html;termBody.insertBefore(p,termBody.lastElementChild);termBody.scrollTop=termBody.scrollHeight}
termTitle?.addEventListener('click',()=>{
  clickCount++;clearTimeout(clickTimer);
  if(clickCount===3){SFX.play('glitch');addLog(eggLines[Math.floor(Math.random()*eggLines.length)]);clickCount=0;pulseTitle()}
  clickTimer=setTimeout(()=>clickCount=0,1000);
});
function pulseTitle(){termTitle.style.color='var(--danger)';setTimeout(()=>termTitle.style.color='',600)}
const commands={
  help:()=>[
    '// AVAILABLE: help, ls, ls posts, whoami, stars, archive, labels, random, kaomoji, date, about, twitter, music, play, pause, next, sfx, haptic, gyro, theme, search, clear, dream, fish, zzz, boot, mg, compass, worlds, sudo',
    '// TIP: 支持 ↑/↓ 历史命令与 Tab 自动补全；连点 SYSTEM.LOG 三次有异响 (｡•ᴗ-)✧'
  ],
  boot:()=>{runSiteBoot(true);return['// 正在重放进入序列……']},
  mg:()=>{if(document.body?.classList.contains('world-view')&&window.LensWorlds){window.LensWorlds.openMG();return['// 正在重播《昼之下》开场 MG 动画。']}navigate('/Zzz/worlds/');return['// 正在进入《昼之下》设定档案。']},
  ls:()=>['archive/   labels/   worlds/   compass/   about/   feed.xml   secret/   25-tracks/'],
  'ls posts':()=>D.posts.slice(0,10).map((p,i)=>String(i+1).padStart(2,'0')+'  '+p.date+'  '+escapeHtml(p.title)).concat(['// …共 '+D.posts.length+' 篇；输入 archive 查看全部']),
  stars:()=>{
    const s=store.get('stars',[]);
    if(!s.length)return['// 你的口袋里还没有星星。去任意文章末尾点「留一颗星」吧 ☆(･ω･)'];
    const found=s.map(slug=>D.posts.find(p=>p.slug===slug)).filter(Boolean);
    return ['// 已收集的星标（'+found.length+'）：'].concat(found.map((p,i)=>`${String(i+1).padStart(2,'0')}  ★  <a href="${escapeHtml(p.url)}" data-link>${escapeHtml(p.title)}</a>`));
  },
  archive:()=>{navigate('/Zzz/archive/');return['// 正在翻开时间归档……']},
  labels:()=>{navigate('/Zzz/labels/');return['// 正在前往标签索引……']},
  random:()=>{randomPost();return['// 正在随机抽出一片梦…… (つ˘◡˘)つ']},
  kaomoji:()=>{
    const pool=['(っ˘ω˘ς ) 深夜存档中，先打个盹……','( ˘͈ ᵕ ˘͈ ) 窗台上的小花被风吹歪了一点。','(๑•̀ㅂ•́)و✧ 搜集到一颗不发光的小石子。','(⊙_⊙)? 等等，刚才屏幕是不是眨了下眼？','(´･ω･`) 电子雪花落在键盘上，凉凉的。','(ﾉ>ω<)ﾉ 被你从终端里抓出来一只颜文字！'];
    return ['// '+pool[Math.floor(Math.random()*pool.length)]];
  },
  whoami:()=>['guest —— 一名路过的造梦者 ( ˘͈ ᵕ ˘͈ )','// 你的星星：'+store.get('stars',[]).length+' 颗（输入 stars 查看列表）'],
  date:()=>[new Date().toLocaleString('zh-CN',{hour12:false})+' · 此地时间可能并不存在'],
  about:()=>['Lens Zzz 的小屋。梦的碎片，散落在尘世间。','// HTML 静态重制 · 原博客内容完整迁移 · Twitter: <a href="https://twitter.com/wimzylens0" target="_blank" rel="noopener">@wimzylens0 ↗</a>'],
  twitter:()=>['// TWITTER / X: <a href="https://twitter.com/wimzylens0" target="_blank" rel="noopener">https://twitter.com/wimzylens0 ↗</a>'],
  x:()=>['// TWITTER / X: <a href="https://twitter.com/wimzylens0" target="_blank" rel="noopener">https://twitter.com/wimzylens0 ↗</a>'],
  social:()=>['// TWITTER: <a href="https://twitter.com/wimzylens0" target="_blank" rel="noopener">@wimzylens0 ↗</a> · BLOG: <a href="https://wimzylens.blogspot.com/" target="_blank" rel="noopener">wimzylens.blogspot.com ↗</a>'],
  music:()=>['25 TRACKS · MINECRAFT / C418 + DEEP FIELD','// 当前：'+escapeHtml(playlist[trackIndex]?.title||'未加载')+' · 输入 play 播放，next 切歌'],
  play:()=>{setUserPaused(false);clearAutoplayArm();if(!audio.src)loadTrack(trackIndex,true);else audio.play().catch(()=>{});return['// 让梦有声音。']},pause:()=>{setUserPaused(true);clearAutoplayArm();audio.pause();return['// 声音退到房间后面。']},next:()=>{loadTrack(trackIndex+1,true);return['// 跳到下一首：'+escapeHtml(playlist[(trackIndex)%Math.max(1,playlist.length)]?.title||'')]},
  sfx:()=>{const on=SFX.toggle();syncSfxUI();return['// 界面触感音效：'+(on?'ON ✦':'OFF')]},
  'sfx on':()=>{SFX.setEnabled(true);syncSfxUI();return['// 界面触感音效已开启 ✦']},
  'sfx off':()=>{SFX.setEnabled(false);syncSfxUI();return['// 界面触感音效已静音']},
  haptic:()=>{if(!Haptics.isSupported())return['// 当前浏览器或桌面端不支持 navigator.vibrate() 震动接口。'];const on=Haptics.toggle();syncHapticsUI();return['// 触觉震动反馈：'+(on?'ON ✦':'OFF')]},
  haptics:()=>commands.haptic(),
  'haptic on':()=>{Haptics.setEnabled(true);syncHapticsUI();return['// 触觉震动反馈：'+(Haptics.isSupported()?'已开启 ✦':'已标记开启（需移动设备支持）')]},
  'haptic off':()=>{Haptics.setEnabled(false);syncHapticsUI();return['// 触觉震动反馈已关闭']},
  gyro:()=>{if(!Sensors.isSupported())return['// 当前环境无设备方向/运动传感器接口。'];if(Sensors.needsPermission()&&Sensors.getPermissionState()!=='granted'){Sensors.requestAndEnable().then(r=>{syncGyroUI();addLog(r.ok?'// iOS 陀螺仪权限已授予并校准 ⌖':'// 未授予陀螺仪权限 ('+escapeHtml(r.reason||'denied')+')')});return['// 正在请求设备传感器权限……']}const on=Sensors.setEnabled(!Sensors.isEnabled());syncGyroUI();return['// 体感陀螺仪与摇一摇：'+(on?(Sensors.isLive()?'LIVE ⌖':'ARMED ⌖'):'OFF')]},
  'gyro on':()=>{Sensors.setEnabled(true);syncGyroUI();return['// 体感陀螺仪：'+(Sensors.isLive()?'LIVE ⌖':'ARMED ⌖')]},
  'gyro off':()=>{Sensors.setEnabled(false);syncGyroUI();return['// 体感陀螺仪已关闭']},
  'gyro cal':()=>{const ok=Sensors.calibrate();return[ok?'// 已校准当前握持姿势为零点 ⌖':'// 暂无实时姿态读数；请先在移动设备上开启 gyro。']},
  calibrate:()=>commands['gyro cal'](),
  theme:()=>{document.querySelector('.theme-toggle')?.click();return['// 光线已经切换。']},search:()=>{openPalette();return['// 搜索面板已打开。']},clear:()=>{$$('.nb-log-line',termBody).forEach(x=>x.remove());return[]},
  dream:()=>['// 正在生成梦境……','// 梦说：它不打算被生成 (っ˘ω˘ς )'],
  fish:()=>{openEgg('fish');return['// 你抬起头。有什么东西正从天花板游过 (･ω･)つ']},
  zzz:()=>{openEgg('zzz');return['// 嘘—— (っ˘ω˘ς ) zzz']},
  compass:()=>{navigate(D.site.test);return['// 正在接入本地秘径罗盘。']},
  worlds:()=>{navigate('/Zzz/worlds/');return['// 正在打开《昼之下》设定档案。']},
  sudo:()=>['guest is not in the sudoers file. This incident will be reported.','// ……已悄悄抄送给梦境管理处 (・ω・；)'],
  'rm -rf':()=>['// 不行！这些碎片要留着守护夜色 (ง •̀_•́)ง'],
  exit:()=>['// 你已经在房间里了 ( ˘͈ ᵕ ˘͈ )'],
  hello:()=>['// 你好，陌生人 (・ω・)ノ'],hi:()=>['// 你好，陌生人 (・ω・)ノ']
};
const termHistory=[];let histIdx=-1;
const termInput=$('#terminal-input');
termInput?.addEventListener('keydown',e=>{
  if(e.key==='ArrowUp'){
    if(!termHistory.length)return;
    e.preventDefault();
    histIdx=histIdx<0?termHistory.length-1:Math.max(0,histIdx-1);
    termInput.value=termHistory[histIdx]||'';
  }else if(e.key==='ArrowDown'){
    if(histIdx<0)return;
    e.preventDefault();
    histIdx=histIdx+1>=termHistory.length?-1:histIdx+1;
    termInput.value=histIdx<0?'':(termHistory[histIdx]||'');
  }else if(e.key==='Tab'){
    const val=termInput.value.trim().toLowerCase();
    if(!val)return;
    e.preventDefault();
    const matches=Object.keys(commands).filter(k=>k.startsWith(val));
    if(matches.length===1)termInput.value=matches[0];
    else if(matches.length>1)addLog('// MATCHES: '+matches.join('  '));
  }
});
$('#terminal-form')?.addEventListener('submit',e=>{
  e.preventDefault();const input=$('#terminal-input');const raw=input.value.trim();if(!raw)return;input.value='';
  SFX.play('key');
  if(termHistory[termHistory.length-1]!==raw)termHistory.push(raw);
  if(termHistory.length>40)termHistory.shift();
  histIdx=-1;
  addLog('<span class="nb-prompt">guest@blog:~$</span> '+escapeHtml(raw));
  const key=raw.toLowerCase();
  let fn=commands[key];
  if(!fn&&key.startsWith('search ')){openPalette();pInput.value=raw.slice(7);doSearch();fn=()=>['// 正在搜索：'+escapeHtml(raw.slice(7))]}
  if(!fn&&key.startsWith('cat ')){const name=raw.slice(4);const p=D.posts.find(x=>x.title.includes(name));fn=()=>p?['// '+escapeHtml(p.title)+' · '+escapeHtml(p.date),'// '+escapeHtml(p.excerpt),'// 输入 open '+escapeHtml(p.title)+' 前往']:['cat: '+escapeHtml(name)+': 没有这个文件']}
  if(!fn&&key.startsWith('open ')){const name=raw.slice(5);const p=D.posts.find(x=>x.title.includes(name));if(p){navigate(p.url);fn=()=>['// 正在翻开：'+escapeHtml(p.title)]}else fn=()=>['// 找不到这片梦。']}
  const lines=fn?fn():['command not found: '+escapeHtml(raw)+' · 输入 help 看看'];
  lines.forEach((l,i)=>setTimeout(()=>addLog(l),i*70));
});

/* ---------- secret speck & egg overlay ---------- */
$('.secret-trigger')?.addEventListener('click',()=>openEgg('dust'));
let eggOpen=false,eggRAF,eggCleanup=null,eggLastFocus=null;
{const ov=$('#egg-overlay');if(ov&&'inert' in ov)ov.inert=true}
function openEgg(kind){
  const ov=$('#egg-overlay');if(!ov)return;
  if(!eggOpen)eggLastFocus=document.activeElement;
  SFX.play('chime');
  const titles={fish:['鱼儿不需要做梦','你抬起了头。这一次，天空并不是空的。','🐟'],zzz:['晚安，造梦者','你找到了小屋里最小的一盏灯。它一直为你亮着。','☾'],dust:['一粒微尘','微尘里也有一整个房间。谢谢你停下来。','·']};
  const [t,x]=titles[kind]||titles.dust;$('#egg-title').textContent=t;$('#egg-text').textContent=x;
  ov.classList.add('open');ov.setAttribute('aria-hidden','false');if('inert' in ov)ov.inert=false;eggOpen=true;
  startEggScene(kind);$('#egg-close')?.focus?.({preventScroll:true});toast('发现隐藏碎片 ✦',1800);
}
function closeEgg(silent=false){
  if(!eggOpen)return;if(!silent)SFX.play('close');eggOpen=false;const ov=$('#egg-overlay');ov?.classList.remove('open');ov?.setAttribute('aria-hidden','true');if(ov&&'inert' in ov)ov.inert=true;
  if(eggCleanup)eggCleanup();eggCleanup=null;
  if(eggLastFocus&&ov?.contains(document.activeElement))eggLastFocus.focus?.({preventScroll:true});
  eggLastFocus=null;
}
$('#egg-close')?.addEventListener('click',()=>closeEgg(false));
function startEggScene(kind){
  const cv=$('#egg-canvas');if(!cv)return;const ctx=cv.getContext('2d');if(!ctx)return;let w,h,parts=[],fishes=[],raf=0;
  function resize(){const d=Math.min(devicePixelRatio||1,2);w=cv.width=Math.floor(innerWidth*d);h=cv.height=Math.floor(innerHeight*d);cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px'}
  resize();addEventListener('resize',resize,{passive:true});
  const dpr=Math.min(devicePixelRatio||1,2);
  for(let i=0;i<120;i++)parts.push({x:Math.random()*w,y:Math.random()*h,r:Math.random()*2*dpr+.4,s:Math.random()*.35+.08,o:Math.random()*.6+.15});
  if(kind==='fish')for(let i=0;i<9;i++)fishes.push({x:Math.random()*w,y:h*(.15+Math.random()*.65),v:(.4+Math.random()*.9)*dpr,s:(12+Math.random()*24)*dpr,p:Math.random()*6.28});
  function draw(){
    if(!eggOpen){raf=0;return}
    if(document.hidden){raf=requestAnimationFrame(draw);return}
    ctx.clearRect(0,0,w,h);ctx.fillStyle='rgba(7,8,14,.22)';ctx.fillRect(0,0,w,h);
    parts.forEach(p=>{p.y-=p.s*dpr;if(p.y<0)p.y=h;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fillStyle=`rgba(220,190,135,${p.o})`;ctx.fill()});
    fishes.forEach(f=>{
      f.x+=f.v;f.p+=.02;if(f.x>w+80*dpr){f.x=-80*dpr;f.y=h*(.12+Math.random()*.7)}
      const y=f.y+Math.sin(f.p)*24*dpr;
      ctx.save();ctx.translate(f.x,y);ctx.scale(f.v>0?1:-1,1);
      ctx.beginPath();ctx.ellipse(0,0,f.s,f.s*.48,0,0,7);ctx.fillStyle='rgba(12,14,18,.9)';ctx.fill();
      ctx.beginPath();ctx.moveTo(-f.s*.8,0);ctx.lineTo(-f.s*1.5,-f.s*.55);ctx.lineTo(-f.s*1.5,f.s*.55);ctx.closePath();ctx.fill();
      ctx.beginPath();ctx.arc(f.s*.45,-f.s*.08,f.s*.07,0,7);ctx.fillStyle='#c9974f';ctx.fill();ctx.restore();
    });
    raf=requestAnimationFrame(draw);
  }
  draw();eggCleanup=()=>{cancelAnimationFrame(raf);removeEventListener('resize',resize);ctx.clearRect(0,0,w,h)};
}

/* ---------- ambient dust + cursor glow ---------- */
if(!reduced){
  const glow=$('.cursor-glow');let gx=innerWidth/2,gy=innerHeight/2,tx=gx,ty=gy,glowRaf=0;
  function moveGlow(){
    if(document.hidden||!glow){glowRaf=0;return}
    gx+=(tx-gx)*.12;gy+=(ty-gy)*.12;
    glow.style.transform=`translate3d(${gx.toFixed(1)}px,${gy.toFixed(1)}px,0) translate(-50%,-50%)`;
    if(Math.abs(tx-gx)>.3||Math.abs(ty-gy)>.3)glowRaf=requestAnimationFrame(moveGlow);
    else glowRaf=0;
  }
  if(glow&&matchMedia('(pointer:fine)').matches){
    addEventListener('pointermove',e=>{if(e.pointerType&&e.pointerType!=='mouse')return;tx=e.clientX;ty=e.clientY;glow.style.opacity=1;if(!glowRaf&&!document.hidden)glowRaf=requestAnimationFrame(moveGlow)},{passive:true});
  }
  const cv=$('#dream-dust');
  let dustRaf=0,startDust=null;
  if(cv&&perf.tier!=='reduced'){
    const ctx=cv.getContext('2d',{alpha:true});
    const CELL=92,maxLink2=CELL*CELL,maxMouse2=145*145,pushR2=125*125;
    let w=0,h=0,cols=1,rows=1,dots=[],gridHead=new Int16Array(0),gridNext=new Int16Array(0),mx=-1000,my=-1000,lastTs=0,slowFrames=0;
    function targetCount(){
      const base=Math.min(68,Math.max(16,Math.floor((w||innerWidth)/22)));
      return perf.tier==='high'?base:perf.tier==='medium'?Math.min(34,base):Math.min(16,base);
    }
    function resize(){
      const d=perf.tier==='high'?Math.min(devicePixelRatio||1,1.5):1;
      cv.width=Math.floor(innerWidth*d);cv.height=Math.floor(innerHeight*d);
      cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';
      ctx.setTransform?.(d,0,0,d,0,0);w=Math.max(1,innerWidth);h=Math.max(1,innerHeight);
      cols=Math.max(1,Math.ceil(w/CELL));rows=Math.max(1,Math.ceil(h/CELL));
      gridHead=new Int16Array(cols*rows);
      const n=targetCount();
      dots=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:.4+Math.random()*1.25,vx:(Math.random()-.5)*.18,vy:-.04-Math.random()*.16,phase:Math.random()*6.28,o:.12+Math.random()*.36}));
      gridNext=new Int16Array(n);
    }
    resize();addEventListener('resize',resize,{passive:true});addEventListener('pointermove',e=>{if(e.pointerType&&e.pointerType!=='mouse'){mx=-1000;my=-1000;return}mx=e.clientX;my=e.clientY},{passive:true});
    function linkCellPair(cA,cB,ctx){
      for(let i=gridHead[cA];i>=0;i=gridNext[i]){
        const p=dots[i];
        for(let j=gridHead[cB];j>=0;j=gridNext[j]){
          const q=dots[j],ddx=p.x-q.x,ddy=p.y-q.y;
          if(ddx*ddx+ddy*ddy<maxLink2){ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)}
        }
      }
    }
    function dust(t){
      if(lastTs){
        const dt=t-lastTs;
        if(dt>34&&dt<250){if(++slowFrames>=8){perf.degrade();slowFrames=0;if(dots.length>targetCount())dots.length=targetCount()}}
        else slowFrames=Math.max(0,slowFrames-1);
      }
      lastTs=t;
      ctx.clearRect(0,0,w,h);
      const isLight=document.documentElement.dataset.theme==='light';
      const theme=isLight?'133,83,23':'201,151,79';
      const wind=scrollVelocity*.032;
      const tilt=Sensors.getTilt();
      const gxWind=tilt.live?tilt.x*.65:0,gyWind=tilt.live?tilt.y*.42:0;
      scrollVelocity*=.86;
      const n=dots.length;
      const drawLinks=perf.tier!=='low';
      if(drawLinks)gridHead.fill(-1);
      for(let i=0;i<n;i++){
        const p=dots[i];p.phase+=.012;p.x+=p.vx+Math.sin(p.phase)*.035+gxWind;p.y+=p.vy-wind+gyWind;
        if(p.y<-8){p.y=h+8;p.x=Math.random()*w}else if(p.y>h+8){p.y=-8;p.x=Math.random()*w}
        if(p.x<-8)p.x=w+8;else if(p.x>w+8)p.x=-8;
        const dx=p.x-mx,dy=p.y-my,d2=dx*dx+dy*dy;
        if(d2<pushR2&&d2>1){const inv=1/Math.sqrt(d2);p.x+=dx*inv*.22;p.y+=dy*inv*.22}
        const alpha=p.o*(.65+.35*Math.sin(p.phase));
        ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,6.2832);ctx.fillStyle=`rgba(${theme},${alpha.toFixed(2)})`;ctx.fill();
        if(drawLinks){
          const cx=Math.max(0,Math.min(cols-1,(p.x/CELL)|0));
          const cy=Math.max(0,Math.min(rows-1,(p.y/CELL)|0));
          const cid=cy*cols+cx;
          gridNext[i]=gridHead[cid];gridHead[cid]=i;
        }
      }
      if(drawLinks){
        ctx.beginPath();ctx.strokeStyle=`rgba(${theme},.065)`;ctx.lineWidth=.55;
        for(let cy=0;cy<rows;cy++){
          const rowBase=cy*cols;
          for(let cx=0;cx<cols;cx++){
            const cid=rowBase+cx;
            for(let i=gridHead[cid];i>=0;i=gridNext[i]){
              const p=dots[i];
              for(let j=gridNext[i];j>=0;j=gridNext[j]){
                const q=dots[j],ddx=p.x-q.x,ddy=p.y-q.y;
                if(ddx*ddx+ddy*ddy<maxLink2){ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y)}
              }
            }
            if(cx+1<cols)linkCellPair(cid,cid+1,ctx);
            if(cy+1<rows){
              const nextRow=cid+cols;
              if(cx>0)linkCellPair(cid,nextRow-1,ctx);
              linkCellPair(cid,nextRow,ctx);
              if(cx+1<cols)linkCellPair(cid,nextRow+1,ctx);
            }
          }
        }
        ctx.stroke();
        if(mx>-500){
          ctx.beginPath();ctx.strokeStyle=`rgba(${theme},.18)`;ctx.lineWidth=.7;
          for(let i=0;i<n;i++){const p=dots[i],dx=p.x-mx,dy=p.y-my;if(dx*dx+dy*dy<maxMouse2){ctx.moveTo(p.x,p.y);ctx.lineTo(mx,my)}}
          ctx.stroke();
        }
      }
      if(!document.hidden)dustRaf=requestAnimationFrame(dust);else{dustRaf=0;lastTs=0}
    }
    startDust=()=>{if(!dustRaf&&!document.hidden){lastTs=0;dustRaf=requestAnimationFrame(dust)}};
    startDust();
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(dustRaf);dustRaf=0;cancelAnimationFrame(glowRaf);glowRaf=0}else{startDust?.();if(glow&&!glowRaf&&(Math.abs(tx-gx)>.3||Math.abs(ty-gy)>.3))glowRaf=requestAnimationFrame(moveGlow)}});
  // A quiet custom cursor: only on fine-pointer mouse devices; touch remains native.
  if(matchMedia('(pointer:fine)').matches){
    const core=document.createElement('i'),ring=document.createElement('i');core.className='cursor-core';ring.className='cursor-ring';document.body.classList.add('has-custom-cursor');document.body.append(core,ring);
    let cx=-100,cy=-100,rx=-100,ry=-100,cRaf=0;
    function cursor(){
      if(document.hidden){cRaf=0;return}
      rx+=(cx-rx)*.22;ry+=(cy-ry)*.22;
      core.style.transform=`translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;
      ring.style.transform=`translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0) translate(-50%,-50%)`;
      if(Math.abs(cx-rx)>.25||Math.abs(cy-ry)>.25)cRaf=requestAnimationFrame(cursor);
      else{rx=cx;ry=cy;ring.style.transform=`translate3d(${cx}px,${cy}px,0) translate(-50%,-50%)`;cRaf=0}
    }
    addEventListener('pointermove',e=>{
      if(e.pointerType&&e.pointerType!=='mouse'){core.style.opacity=ring.style.opacity='0';return}
      cx=e.clientX;cy=e.clientY;if(rx<-50){rx=cx;ry=cy}core.style.opacity=ring.style.opacity='1';if(!cRaf&&!document.hidden)cRaf=requestAnimationFrame(cursor);
    },{passive:true});
    document.addEventListener('pointerover',e=>{if(e.pointerType&&e.pointerType!=='mouse')return;if(e.target.closest('a,button,input,[role=button]'))ring.classList.add('hover');else ring.classList.remove('hover')});
    document.addEventListener('pointerdown',e=>{if(e.pointerType&&e.pointerType!=='mouse')return;ring.classList.add('down')});document.addEventListener('pointerup',()=>ring.classList.remove('down'));
    addEventListener('blur',()=>{core.style.opacity=ring.style.opacity='0';cancelAnimationFrame(cRaf);cRaf=0});
  }
  // Fine-grained card perspective, restrained to avoid motion overload.
  document.addEventListener('pointermove',e=>{
    if(e.pointerType&&e.pointerType!=='mouse')return;
    const card=e.target.closest('.post-card');if(!card||!matchMedia('(pointer:fine)').matches)return;
    const r=card.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
    card.style.setProperty('--tilt-x',(-y*2.3).toFixed(2)+'deg');card.style.setProperty('--tilt-y',(x*2.3).toFixed(2)+'deg');card.style.setProperty('--spot-x',(e.clientX-r.left)+'px');card.style.setProperty('--spot-y',(e.clientY-r.top)+'px');card.classList.add('tilting');
  },{passive:true});
  document.addEventListener('pointerout',e=>{const card=e.target.closest?.('.post-card');if(card&&!card.contains(e.relatedTarget)){card.classList.remove('tilting');card.style.removeProperty('--tilt-x');card.style.removeProperty('--tilt-y')}},{passive:true});
}

/* ---------- star burst ---------- */
function burst(x,y){
  if(reduced)return;
  for(let i=0;i<18;i++){
    const s=document.createElement('i');s.textContent=i%3?'·':'✦';
    s.style.cssText=`position:fixed;left:${x}px;top:${y}px;z-index:2200;pointer-events:none;color:var(--accent);font-style:normal;font-size:${8+Math.random()*14}px`;
    document.body.appendChild(s);
    const a=Math.random()*Math.PI*2,d=60+Math.random()*150;
    s.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) rotate(${Math.random()*180}deg)`,opacity:0}],{duration:800+Math.random()*500,easing:'cubic-bezier(.22,1,.36,1)'}).onfinish=()=>s.remove();
  }
}
window.burst=burst;

/* ---------- secret key sequence ---------- */
let keys='';
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if($('#world-mg-overlay.open')||$('#world-specimen-modal.open')||$('#content-warning.open')||$('#world-infinite-stage.is-fullscreen')||lbState.open||eggOpen||palette?.classList.contains('open'))return;
  if(['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)||document.activeElement?.isContentEditable)return;
  if(e.target?.closest?.('#lost-signal-canvas'))return;
  keys=(keys+e.key.toLowerCase()).slice(-10);
  if(keys.endsWith('fish'))openEgg('fish');
  if(keys.endsWith('zzz'))openEgg('zzz');
  if(keys.endsWith('404'))toast('// SIGNAL LOST: 这不是 404，只是另一条走廊。');
});

/* ---------- service worker-ish bfcache and online status ---------- */
addEventListener('offline',()=>toast('已离线。已缓存的文章仍可阅读。',4000));
console.log('%cLens Zzz 的小屋','color:#c9974f;font-size:20px;font-weight:bold','\n梦的碎片，散落在尘世间。\n试试在页脚终端输入 help；或者连点 SYSTEM.LOG 三次。');
})();
