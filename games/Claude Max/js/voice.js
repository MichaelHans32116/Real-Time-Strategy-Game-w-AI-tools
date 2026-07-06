// voice.js — unit acknowledgements via the Web Speech API (no files). Cached voices,
// per-class pitch/rate personas, strict throttle + priority queue, silent fallback.
const Voice = (function(){
  const supported = ("speechSynthesis" in window);
  let voices=[], preferred=null, enabled=true, lastSpoke=0, lastLine="";
  const pool = {
    select: ["Yes, milord","At your command","Reporting","Ready","Awaiting orders"],
    move:   ["Moving out","On our way","At once","As you command"],
    attack: ["For Ashfall!","Charge!","To arms!","Attack!"],
    build:  ["We'll raise it","Building it now"],
    gather: ["To work","Gathering, milord"],
    alert:  ["We are under attack!","The enemy strikes!","Defend the Keep!"],
    ready:  ["Ready for battle","Reporting for duty"],
    hero:   ["The Marshal answers!","None shall pass!","For the Ember Crown!"],
  };
  function load(){ if(!supported)return; voices=speechSynthesis.getVoices();
    preferred = voices.find(v=>/en-GB/i.test(v.lang)&&/(male|daniel|george|arthur|uk|oliver)/i.test(v.name))
      || voices.find(v=>/en-GB/i.test(v.lang)) || voices.find(v=>/^en/i.test(v.lang)) || voices[0] || null; }
  if(supported){ load(); speechSynthesis.onvoiceschanged=load; }
  const persona = { villager:[1.0,1.02], spearman:[0.86,0.98], archer:[1.12,1.06],
    knight:[0.8,0.95], marshal:[0.76,0.9] };
  function pick(k){ const p=pool[k]||pool.select; return p[Math.floor(Math.random()*p.length)]; }
  function say(kind, cls, priority){
    if(!enabled || !supported) return;
    const now = (typeof performance!=="undefined"?performance.now():Date.now());
    if(!priority && now-lastSpoke < 1600) return;         // throttle chatter
    let line=pick(kind), t=0; while(line===lastLine && t++<3) line=pick(kind); lastLine=line;
    if(priority) speechSynthesis.cancel();                 // alerts jump the queue
    else if(speechSynthesis.speaking) return;
    const u=new SpeechSynthesisUtterance(line);
    if(preferred) u.voice=preferred;
    const p=persona[cls]||[1,1]; u.pitch=p[0]; u.rate=p[1]; u.volume=0.8;
    lastSpoke=now; try{ speechSynthesis.speak(u); }catch(e){}
  }
  return { say, setEnabled(v){ enabled=v; if(!v&&supported)speechSynthesis.cancel(); },
    get on(){return enabled;}, get supported(){return supported;} };
})();
