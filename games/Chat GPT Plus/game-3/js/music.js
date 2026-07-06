// music.js — 100% procedural adaptive score (no files). Layered generative voices
// (pad / bass / lute-arp / melody / drums) locked to a minor scale with a diatonic
// chord progression. A look-ahead scheduler runs on the shared AudioContext clock.
// One intensity scalar (0..1, driven by on-screen combat) fades combat layers in/out.
const Music = (function(){
  let ctx=null, bus=null, verb=null, running=false, enabled=true;
  let intensity=0, target=0;
  let step=0, nextTime=0, timer=null;
  // A natural-minor (Aeolian) scale reads "feudal/medieval"
  const scale=[0,2,3,5,7,8,10];
  const ROOT=45;                              // ~A2
  const prog=[0,5,3,6,0,4,5,3];               // i VI iv VII i v VI iv (scale-degree roots)
  let chordIx=0;
  let pad=[];                                 // sustained oscillators

  const mtof=m=>440*Math.pow(2,(m-69)/12);
  function triad(deg){ return [0,2,4].map(i=>{ const d=deg+i; return ROOT+scale[((d%7)+7)%7]+12*Math.floor(d/7); }); }

  function makeIR(sec){ const len=(ctx.sampleRate*sec)|0; const b=ctx.createBuffer(2,len,ctx.sampleRate);
    for(let ch=0;ch<2;ch++){ const d=b.getChannelData(ch);
      for(let i=0;i<len;i++) d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6); } return b; }

  function start(context){
    if(running||!context||!enabled) return; ctx=context; running=true;
    bus=ctx.createGain(); bus.gain.value=0.0;
    const comp=ctx.createDynamicsCompressor(); comp.threshold.value=-18; comp.ratio.value=4;
    verb=ctx.createConvolver(); verb.buffer=makeIR(2.2);
    const wet=ctx.createGain(); wet.gain.value=0.3;
    const dry=ctx.createGain(); dry.gain.value=0.85;
    bus.connect(dry); dry.connect(comp); bus.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(ctx.destination);
    bus.gain.linearRampToValueAtTime(0.9, ctx.currentTime+3);   // fade in
    // sustained pad: 3 detuned saws through a slow-LFO lowpass
    const padGain=ctx.createGain(); padGain.gain.value=0.05; padGain.connect(bus);
    const lp=ctx.createBiquadFilter(); lp.type="lowpass"; lp.frequency.value=700; lp.Q.value=6; lp.connect(padGain);
    const lfo=ctx.createOscillator(), lfoG=ctx.createGain(); lfo.frequency.value=0.07; lfoG.gain.value=260;
    lfo.connect(lfoG); lfoG.connect(lp.frequency); lfo.start();
    pad=[0,1,2].map(i=>{ const o=ctx.createOscillator(); o.type="sawtooth"; o.detune.value=(i-1)*8; o.connect(lp); o.start(); return o; });
    retunePad(ctx.currentTime);
    nextTime=ctx.currentTime+0.1; step=0;
    timer=setInterval(schedule,25);
  }
  function retunePad(t){ const tr=triad(prog[chordIx]); pad.forEach((o,i)=>o.frequency.setTargetAtTime(mtof(tr[i]+12),t,0.4)); }

  function note(t,freq,type,dur,peak,filt){
    const o=ctx.createOscillator(), g=ctx.createGain(); o.type=type; o.frequency.value=freq;
    let node=g; if(filt){ const f=ctx.createBiquadFilter(); f.type="lowpass"; f.frequency.value=filt; g.connect(f); node=f; }
    g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(peak,t+0.01);
    g.gain.exponentialRampToValueAtTime(0.0001,t+dur); o.connect(g); node.connect(bus); o.start(t); o.stop(t+dur+0.02);
  }
  function drum(t,kind){ const g=ctx.createGain(); g.connect(bus);
    if(kind==="kick"){ const o=ctx.createOscillator(); o.frequency.setValueAtTime(150,t); o.frequency.exponentialRampToValueAtTime(48,t+0.12);
      g.gain.setValueAtTime(0.5,t); g.gain.exponentialRampToValueAtTime(0.001,t+0.16); o.connect(g); o.start(t); o.stop(t+0.18); }
    else { const s=ctx.createBufferSource(); const len=ctx.sampleRate*0.12; const b=ctx.createBuffer(1,len,ctx.sampleRate);
      const d=b.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1; s.buffer=b;
      const f=ctx.createBiquadFilter(); f.type=kind==="hat"?"highpass":"bandpass"; f.frequency.value=kind==="hat"?7000:1800;
      g.gain.setValueAtTime(kind==="hat"?0.10:0.28,t); g.gain.exponentialRampToValueAtTime(0.001,t+(kind==="hat"?0.04:0.11));
      s.connect(f); f.connect(g); s.start(t); s.stop(t+0.14); } }

  function schedule(){
    if(!running) return;
    intensity += (target-intensity)*0.06;                    // smooth
    const spb=60/(80+intensity*26)/2;                         // 8th-note seconds, tempo rises w/ intensity
    while(nextTime < ctx.currentTime+0.14){
      const t=nextTime, s=step, beat=s%8, bar=Math.floor(s/8);
      if(s%32===0){ chordIx=(chordIx+1)%prog.length; retunePad(t); }
      const tr=triad(prog[chordIx]);
      // bass on strong beats
      if(beat%4===0 && intensity>0.02) note(t, mtof(tr[0]-12), "triangle", spb*3.4, 0.16, 500);
      // lute-like arp
      if(intensity>0.06){ const an=tr[s%3]+12; note(t, mtof(an), "triangle", spb*1.3, 0.06+0.05*intensity, 2200); }
      // melody (higher intensity) — scale walk biased to chord tones, with rests
      if(intensity>0.42 && (s%2===0) && Math.random()<0.6){
        const mn=tr[Math.floor(Math.random()*3)]+24+ (Math.random()<0.3?scale[Math.floor(Math.random()*7)]:0);
        note(t, mtof(mn), "square", spb*1.6, 0.05, 3000); }
      // drums (combat)
      if(intensity>0.5){ if(beat%2===0) drum(t,"kick"); if(beat%4===2) drum(t,"snare"); if(intensity>0.7&&beat%2===1) drum(t,"hat"); }
      nextTime+=spb; step++;
    }
  }
  return {
    start, setIntensity(x){ target=Math.max(0,Math.min(1,x)); },
    setEnabled(v){ enabled=v; if(bus) bus.gain.setTargetAtTime(v?0.9:0, ctx.currentTime, 0.3); },
    get on(){ return enabled; }, get intensity(){ return intensity; }
  };
})();
