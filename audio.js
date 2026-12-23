// Sound. Web Audio is used because iPad Safari does not let a page change the volume
// of an <audio> element, and the music has to get quieter while a recording plays.
const Sound = (() => {
  const MUSIC = 0.35, DUCKED = 0.07;
  const files = new Map();
  let ctx, musicGain, musicSrc, voice, token = 0, musicOn = true, musicFile;

  try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}

  const load = (path) => {
    if (!files.has(path)) {
      const p = fetch(path).then(r => { if (!r.ok) throw new Error(path); return r.arrayBuffer(); })
        .then(b => ctx.decodeAudioData(b));
      p.catch(() => files.delete(path));
      files.set(path, p);
      if (files.size > 6) files.delete(files.keys().next().value);
    }
    return files.get(path);
  };
  const ramp = (v, t) => {
    if (!ctx) return;
    const g = musicGain.gain, now = ctx.currentTime;
    g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(v, now + t);
  };
  const level = (t = 0.6) => ramp(!musicOn ? 0 : voice ? DUCKED : MUSIC, t);

  // audio/musica.mp3 (or .m4a) is optional: without it the music button is hidden.
  const findMusic = async () => {
    for (const f of ["audio/musica.mp3", "audio/musica.m4a"]) {
      try { const r = await fetch(f); if (r.ok) { musicFile = await r.arrayBuffer(); return true; } } catch (e) {}
    }
    return false;
  };
  const music = findMusic();

  async function startMusic() {
    await music;
    if (!musicFile || musicSrc) return;
    const src = musicSrc = ctx.createBufferSource();
    try { src.buffer = await ctx.decodeAudioData(musicFile.slice(0)); } catch (e) { musicSrc = null; return; }
    src.loop = true; src.connect(musicGain); src.start(); level(2);
  }
  // Must be called from a tap: the iPad only allows sound after one.
  function unlock() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      musicGain = ctx.createGain(); musicGain.gain.value = 0; musicGain.connect(ctx.destination);
      startMusic();
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
  }
  function stop() {
    token++;
    if (voice) { voice.onended = null; try { voice.stop(); } catch (e) {} voice = null; }
    level();
  }
  async function say(name, done) {
    stop();
    const mine = token;
    try {
      const buf = await load(`audio/${name}.m4a`);
      if (mine !== token) return;
      const g = ctx.createGain(); g.gain.value = 10 ** ((GAIN[name] || 0) / 20); g.connect(ctx.destination);
      voice = ctx.createBufferSource(); voice.buffer = buf; voice.connect(g);
      voice.onended = () => { if (mine !== token) return; voice = null; level(1.2); if (done) done(); };
      level(0.3); voice.start(ctx.currentTime + 0.25);
    } catch (e) { if (mine === token && done) done(); }
  }
  function bell() {
    if (!ctx) return;
    const t = ctx.currentTime + 0.05;
    [[659.3, 0], [523.3, 0.45], [659.3, 1.1], [523.3, 1.55]].forEach(([f, d]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = f; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0, t + d); g.gain.linearRampToValueAtTime(0.35, t + d + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + d + 1.3);
      o.start(t + d); o.stop(t + d + 1.4);
    });
  }
  return { unlock, say, stop, bell, music, preload: n => { if (ctx && n) load(`audio/${n}.m4a`).catch(() => {}); },
    setMusic(on) { musicOn = on; level(0.4); }, get state() { return { ctx: ctx && ctx.state, music: ctx && musicGain.gain.value, speaking: !!voice }; } };
})();
