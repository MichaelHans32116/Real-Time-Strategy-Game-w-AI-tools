// audio.js — 100% procedural WebAudio SFX (no files). One shared AudioContext ->
// master gain -> compressor/limiter -> destination. play(name) spins short
// oscillator/noise voices with envelopes; recipes are data. Pitch-jittered and
// throttled so mass actions don't machine-gun. Resumes on first user gesture.
const Sfx = (function(){
  let ctx = null, master = null, comp = null, noiseBuf = null, enabled = true;
  const last = {};                                  // name -> last play time (ctx clock)

  function init(){
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC){ enabled = false; return; }
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5;
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = 0.003; comp.release.value = 0.18;
    master.connect(comp); comp.connect(ctx.destination);
    // 1s white-noise buffer, reused for all noisy sfx
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i=0;i<d.length;i++) d[i] = Math.random()*2-1;
  }
  function resume(){ if (ctx && ctx.state === "suspended") ctx.resume(); }

  function env(g, t, a, d, peak){
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002,peak), t+a);
    g.gain.exponentialRampToValueAtTime(0.0001, t+a+d);
  }
  function tone(t, type, f0, f1, dur, peak, dest){
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t);
    if (f1 && f1!==f0) o.frequency.exponentialRampToValueAtTime(Math.max(1,f1), t+dur);
    env(g, t, Math.min(0.02,dur*0.2), dur, peak);
    o.connect(g); g.connect(dest||master); o.start(t); o.stop(t+dur+0.02);
  }
  function noise(t, dur, peak, ftype, fc0, fc1, dest){
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    s.playbackRate.value = 0.8 + Math.random()*0.4;
    const f = ctx.createBiquadFilter(); f.type = ftype||"bandpass";
    f.frequency.setValueAtTime(fc0, t); f.Q.value = 0.9;
    if (fc1 && fc1!==fc0) f.frequency.exponentialRampToValueAtTime(Math.max(40,fc1), t+dur);
    const g = ctx.createGain(); env(g, t, 0.004, dur, peak);
    s.connect(f); f.connect(g); g.connect(dest||master); s.start(t); s.stop(t+dur+0.02);
  }

  // recipe table: each builds its voices at time t with a random pitch factor p
  const REC = {
    select:   (t,p)=>tone(t,"sine",620*p,760*p,0.06,0.16),
    move:     (t,p)=>tone(t,"triangle",300*p,220*p,0.09,0.12),
    place:    (t,p)=>{ tone(t,"square",180*p,120*p,0.10,0.14); noise(t,0.08,0.10,"lowpass",800,300); },
    error:    (t,p)=>tone(t,"sawtooth",150,90,0.16,0.14),
    chop:     (t,p)=>{ noise(t,0.10,0.22,"bandpass",900*p,500*p); tone(t,"triangle",220*p,120*p,0.09,0.10); },
    mine:     (t,p)=>{ noise(t,0.10,0.20,"bandpass",420*p,300*p); tone(t,"sine",900*p,600*p,0.08,0.06); },
    deposit:  (t,p)=>{ tone(t,"square",700*p,700*p,0.07,0.12); tone(t+0.07,"square",1040*p,1040*p,0.09,0.12); },
    build:    (t,p)=>{ for(let i=0;i<3;i++){ const tt=t+i*0.11; noise(tt,0.05,0.14,"lowpass",1200,400); tone(tt,"sine",200*p,150*p,0.05,0.10);} },
    build_done:(t,p)=>{ [0,4,7,12].forEach((s,i)=>tone(t+i*0.08,"triangle",261.6*Math.pow(2,s/12),0,0.18,0.13)); },
    train_done:(t,p)=>{ [0,7,12].forEach((s,i)=>tone(t+i*0.07,"square",329.6*Math.pow(2,s/12),0,0.14,0.10)); },
    sword:    (t,p)=>{ noise(t,0.09,0.24,"bandpass",2200*p,1600*p); tone(t,"square",420*p,120*p,0.07,0.12); },
    bow:      (t,p)=>{ noise(t,0.10,0.18,"highpass",2200*p,6000*p); tone(t,"triangle",800*p,400,0.06,0.05); },
    hit:      (t,p)=>{ noise(t,0.07,0.20,"bandpass",1400*p,700*p); tone(t,"triangle",180*p,90,0.08,0.10); },
    death:    (t,p)=>{ noise(t,0.5,0.26,"lowpass",1600,90); tone(t,"sine",90*p,45,0.4,0.14); },
    lose:     (t,p)=>{ [0,-2,-4,-7].forEach((s,i)=>tone(t+i*0.18,"sawtooth",220*Math.pow(2,s/12),0,0.4,0.14)); },
    win:      (t,p)=>{ [0,4,7,12,16].forEach((s,i)=>tone(t+i*0.12,"triangle",261.6*Math.pow(2,s/12),0,0.4,0.14)); },
  };
  const THROTTLE = { chop:70, mine:70, sword:45, bow:60, hit:40, move:80, select:40, deposit:60 };

  function play(name){
    if (!enabled) return; init(); if (!ctx) return; resume();
    const now = ctx.currentTime;
    const th = THROTTLE[name] || 0;
    if (th && last[name] && (now - last[name]) * 1000 < th) return;
    last[name] = now;
    const r = REC[name]; if (!r) return;
    try { r(now + 0.001, 0.94 + Math.random()*0.12); } catch(e){}
  }

  return {
    play, init, resume,
    context(){ return ctx; },
    setEnabled(v){ enabled = v; },
    setVolume(v){ if (master) master.gain.value = v; },
    get on(){ return enabled; }
  };
})();
