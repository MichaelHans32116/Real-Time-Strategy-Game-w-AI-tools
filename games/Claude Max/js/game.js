// game.js — Ashfall Phase 1: economy (gather/deposit), building + construction,
// training + population, counter-triangle combat + projectiles, survival waves,
// context command card. Classic script (file:// safe). rAF pauses on hidden tabs;
// drive/verify via window.__ashfall.
(function(){
"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
let CW=0, CH=0;
function resize(){ CW=canvas.width=innerWidth||1280; CH=canvas.height=innerHeight||720; }
addEventListener("resize", resize); resize();

// ------------------------------------------------------------------ rules
const U = {
  villager:{hp:45,dmg:4,rng:1.3,cd:1.0,spd:2.0,armor:"light",atk:"normal",pop:1,sight:6,cost:{food:50},train:14,build:16,gather:9,carry:12,worker:true,name:"Villager"},
  spearman:{hp:75,dmg:9,rng:1.4,cd:1.1,spd:1.9,armor:"heavy",atk:"normal",pop:1,sight:6.5,cost:{food:35,gold:20},train:11,name:"Spearman"},
  archer:  {hp:48,dmg:8,rng:5.2,cd:1.2,spd:2.0,armor:"light",atk:"pierce",pop:1,sight:7.5,cost:{wood:25,gold:35},train:13,ranged:true,name:"Archer"},
  knight:  {hp:130,dmg:15,rng:1.4,cd:1.2,spd:2.7,armor:"heavy",atk:"normal",pop:2,sight:6.5,cost:{food:70,gold:60},train:19,name:"Knight"},
  marshal: {hp:340,dmg:24,rng:1.5,cd:1.05,spd:2.6,armor:"heavy",atk:"hero",pop:0,sight:8,name:"Marshal",hero:true},
};
const B = {
  keep:       {hp:1400,w:2,drop:["food","wood","gold"],trains:["villager"],pop:10,sight:9,name:"Keep"},
  house:      {hp:320,w:1,cost:{wood:40},pop:5,build:16,name:"House"},
  farm:       {hp:220,w:2,cost:{wood:60},foodSrc:true,build:20,name:"Farm"},
  barracks:   {hp:650,w:2,cost:{wood:120},trains:["spearman","archer","knight"],build:28,name:"Barracks"},
  lumber_camp:{hp:280,w:1,cost:{wood:50},drop:["wood"],build:15,name:"Lumber Camp"},
  tower:      {hp:550,w:1,cost:{wood:80,gold:20},dmg:9,rng:6.5,cd:1.3,atk:"pierce",sight:8,build:24,name:"Watch Tower"},
};
const NODE = { tree:{res:"wood",amt:150}, bush:{res:"food",amt:120}, gold:{res:"gold",amt:100}, stone:{res:"stone",amt:120} };
const DMG = { // atkType -> armor multiplier
  normal:{light:1.0, heavy:0.65, building:0.5},
  pierce:{light:1.0, heavy:0.5,  building:0.25},
  hero:  {light:1.0, heavy:1.0,  building:0.75},
};
const COUNTER = { spearman:"knight", knight:"archer", archer:"spearman" }; // A beats COUNTER[A]
const ABIL = {
  q:{name:"Rally",     mana:30, cd:12, ic:"🚩", key:"Q", desc:"Nearby allies gain speed & attack"},
  w:{name:"Warcry",    mana:45, cd:15, ic:"💥", key:"W", desc:"AoE damage + stun around the Marshal"},
  e:{name:"Ember Ward",mana:40, cd:18, ic:"🛡", key:"E", desc:"Heal & shield nearby allies"},
};
// juice + fog + minimap state
let timeScale=1, hitStop=0, slowmo=0, shakeMag=0, combatHeat=0, lastAlert=-99, soundStarted=false;
const fog=[]; let fogCanvas=null, fogAcc=0;
let mmCtx=null, mmAcc=0; const MM=176;

// ------------------------------------------------------------------ world
const MAP=40, SEED=20260704, rng=makeRNG(SEED);
const grid=[]; // terrain names
const MARGIN=80;
const worldOriginX=(MAP-1)*(TILE_W/2)+MARGIN, worldOriginY=MARGIN;
const bakeW=worldOriginX+(MAP-1)*(TILE_W/2)+TILE_W/2+MARGIN;
const bakeH=worldOriginY+(MAP+MAP-2)*(TILE_H/2)+(TILE_IMG_H-TILE_CY)+MARGIN;
let bake=null;

function genMap(){
  for(let r=0;r<MAP;r++){ grid[r]=[]; for(let c=0;c<MAP;c++) grid[r][c]="grass"; }
  const set=(c,r,n)=>{ if(r>=0&&r<MAP&&c>=0&&c<MAP) grid[r][c]=n; };
  for(let i=0;i<10;i++){ const cc=rngInt(rng,3,MAP-4),rr=rngInt(rng,3,MAP-4),s=rngInt(rng,2,4);
    for(let dr=-s;dr<=s;dr++)for(let dc=-s;dc<=s;dc++) if(Math.hypot(dc,dr)<=s*rng()) set(cc+dc,rr+dr,"dirt"); }
  pond(8,30,3); pond(31,9,3); pond(30,31,2);
  function pond(cc,rr,s){ for(let dr=-s;dr<=s;dr++)for(let dc=-s;dc<=s;dc++) if(Math.hypot(dc,dr)<=s) set(cc+dc,rr+dr,"water"); }
}

// ------------------------------------------------------------------ entities
let uid=1;
const units=[], buildings=[], nodes=[], projectiles=[], effects=[];
const RES={ blue:{food:220,wood:220,gold:120}, red:{food:280,wood:280,gold:160} };
const res=RES.blue;                         // player bank (alias)
let pop=0, maxPop=0, age="Dark Age";
let gameOver=false, paused=false;

function tileWorld(col,row){ const i=cartToIso(col,row); return {x:worldOriginX+i.x, y:worldOriginY+i.y}; }
function occupied(c,r){
  c=Math.round(c); r=Math.round(r);
  if(r<0||r>=MAP||c<0||c>=MAP) return true;
  if(grid[r][c]==="water") return true;
  for(const b of buildings){ const w=B[b.kind].w, bc=Math.round(b.col-(w-1)/2), br=Math.round(b.row-(w-1)/2);
    if(c>=bc&&c<bc+w&&r>=br&&r<br+w) return true; }
  for(const n of nodes){ if(!n.dead && Math.round(n.col)===c && Math.round(n.row)===r) return true; }
  return false;
}
function addNode(kind,col,row){ nodes.push({id:uid++,kind,col,row,res:NODE[kind].res,amount:NODE[kind].amt,max:NODE[kind].amt,dead:false}); }
function scatterNodes(){
  // forests
  for(let i=0;i<9;i++){ const cc=rngInt(rng,3,MAP-4),rr=rngInt(rng,3,MAP-4);
    for(let k=0;k<rngInt(rng,4,8);k++){ const c=cc+rngInt(rng,-2,2),r=rr+rngInt(rng,-2,2);
      if(!occupied(c,r)&&grid[r]&&grid[r][c]==="grass") addNode("tree",c,r); } }
  for(let i=0;i<14;i++){ const c=rngInt(rng,2,MAP-3),r=rngInt(rng,2,MAP-3); if(!occupied(c,r)) addNode("bush",c,r); }
  for(let i=0;i<6;i++){ const c=rngInt(rng,2,MAP-3),r=rngInt(rng,2,MAP-3); if(!occupied(c,r)) addNode("gold",c,r); }
  for(let i=0;i<4;i++){ const c=rngInt(rng,2,MAP-3),r=rngInt(rng,2,MAP-3); if(!occupied(c,r)) addNode("stone",c,r); }
}

function makeUnit(cls,team,col,row){
  const d=U[cls];
  return {id:uid++,kind:"unit",cls,team,col,row,tcol:col,trow:row,state:"idle",
    hp:d.hp,maxHp:d.hp,dmg:d.dmg,cd:0,facing:1,anim:rng()*3,sel:false,
    carry:null,target:null,home:null,gatherKind:null,hitFlash:0,
    buff:0,shield:0,stun:0,
    hero:!!d.hero,xp:0,level:1,mana:d.hero?100:0,abil:{q:0,w:0,e:0}};
}
function spawnUnit(cls,team,col,row){ const u=makeUnit(cls,team,col,row); units.push(u); recount(); return u; }

function makeBuilding(kind,team,col,row,built){
  const d=B[kind];
  return {id:uid++,kind2:"building",kind,team,col,row,hp:built?d.hp:1,maxHp:d.hp,
    built:!!built,progress:built?1:0,sel:false,queue:[],qprog:0,cd:0,rally:null,hitFlash:0};
}
function placeBuilding(kind,team,col,row,built){ const b=makeBuilding(kind,team,col,row,built); buildings.push(b); recount(); return b; }

function recount(){
  maxPop=0; for(const b of buildings){ if(b.built && B[b.kind].pop) maxPop+=B[b.kind].pop; }
  maxPop=Math.min(200,maxPop);
  pop=0; for(const u of units){ if(u.team==="blue") pop+=U[u.cls].pop; }
}

// ------------------------------------------------------------------ setup armies
const PLAYER_BASE={c:9,r:11}, AI_BASE={c:30,r:28};
function setup(){
  base("blue", PLAYER_BASE.c, PLAYER_BASE.r, 1);
  base("red",  AI_BASE.c,     AI_BASE.r,    -1);
  spawnUnit("marshal","blue", PLAYER_BASE.c+2, PLAYER_BASE.r+3);   // the player's hero
  recount();
  function base(team,c,r,dir){
    placeBuilding("keep",team,c+0.5,r+0.5,true);
    for(const n of nodes){ if(Math.hypot(n.col-c,n.row-r)<3.2) n.dead=true; }
    for(let i=0;i<5;i++) spawnUnit("villager",team, c+dir*(2+(i%3)), r+dir*(2+Math.floor(i/3)));
    const put=(k,dc,dr)=>{ const cc=c+dc,rr=r+dr; if(!occupied(cc,rr)) addNode(k,cc,rr); };
    put("tree",dir*4,-dir); put("tree",dir*5,0); put("tree",dir*4,dir*2);
    put("bush",-dir*3,dir*3); put("bush",dir*2,dir*3); put("gold",-dir*2,-dir*3);
  }
}

// ------------------------------------------------------------------ camera
const cam={x:0,y:0,zoom:1.0};
function centerCam(b){ const w=tileWorld(b.col,b.row); cam.x=w.x; cam.y=w.y; }
function w2s(x,y){ return {x:(x-cam.x)*cam.zoom+CW/2, y:(y-cam.y)*cam.zoom+CH/2}; }
function s2w(x,y){ return {x:(x-CW/2)/cam.zoom+cam.x, y:(y-CH/2)/cam.zoom+cam.y}; }
function s2grid(x,y){ const w=s2w(x,y); return isoToCart(w.x-worldOriginX,w.y-worldOriginY); }

// ------------------------------------------------------------------ helpers
function dist(a,b){ return Math.hypot(a.col-b.col,a.row-b.row); }
function nearestDropoff(team,type,col,row){
  let best=null,bd=1e9;
  for(const b of buildings){ if(b.team!==team||!b.built) continue; const dd=B[b.kind].drop;
    if(b.kind==="keep"||(dd&&dd.includes(type))){ const d=Math.hypot(b.col-col,b.row-row); if(d<bd){bd=d;best=b;} } }
  return best;
}
function nearestNodeOf(resType,col,row){
  let best=null,bd=1e9;
  for(const n of nodes){ if(n.dead||n.res!==resType) continue; const d=Math.hypot(n.col-col,n.row-row); if(d<bd){bd=d;best=n;} }
  return best;
}
function enemiesOf(team){ return team==="blue" ? redList() : blueList(); }
function redList(){ const a=[]; for(const u of units)if(u.team==="red")a.push(u); for(const b of buildings)if(b.team==="red")a.push(b); return a; }
function blueList(){ const a=[]; for(const u of units)if(u.team==="blue")a.push(u); for(const b of buildings)if(b.team==="blue")a.push(b); return a; }
function cpos(e){ return e.kind==="unit" ? {col:e.col,row:e.row} : {col:e.col,row:e.row}; }
function acquire(u){ // nearest enemy within sight
  const list=enemiesOf(u.team); let best=null,bd=U[u.cls].sight;
  for(const e of list){ if(e.hp<=0) continue; const d=Math.hypot(e.col-u.col,e.row-u.row); if(d<bd){bd=d;best=e;} }
  return best;
}
function floatText(x,y,txt,color){ effects.push({t:"txt",x,y,txt,color,life:0.9,vy:-22}); }
function particles(x,y,color,n){ for(let i=0;i<n;i++){ const a=rng()*6.283,sp=10+rng()*40;
  effects.push({t:"p",x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-10,color,life:0.5+rng()*0.3}); } }

// ------------------------------------------------------------------ combat
function attackDamage(att, tgt){
  const armor = tgt.kind==="unit"?U[tgt.cls].armor:"building";
  const atk = U[att.cls].atk;
  let m = (DMG[atk]&&DMG[atk][armor])||1;
  let mult=1; if(tgt.kind==="unit"&&COUNTER[att.cls]===tgt.cls) mult=1.5;
  if(att.buff>0) mult*=1.25;
  return Math.max(1, Math.round((att.dmg||U[att.cls].dmg)*m*mult));
}
function dealDamage(tgt, amt, fromRanged){
  if(tgt.shield>0) amt=Math.round(amt*0.35);
  tgt.hp-=amt; tgt.hitFlash=0.12;
  const w=tileWorld(tgt.col,tgt.row);
  floatText(w.x, w.y-30, "-"+amt, "#ff8a6a"); Sfx.play("hit");
  combatHeat=Math.min(1, combatHeat+0.05);
  if(tgt.team==="blue"){ const now=performance.now()/1000;
    if(now-lastAlert>9){ lastAlert=now; Voice.say("alert",null,true); } }
  if(tgt.hp<=0) killEntity(tgt);
}
function killEntity(e){
  const w=tileWorld(e.col,e.row);
  if(e.kind==="unit"){
    const i=units.indexOf(e); if(i>=0) units.splice(i,1);
    particles(w.x,w.y-14, e.team==="blue"?"#5a7ad0":"#c04a4a",9); Sfx.play("death");
    hitStop=Math.max(hitStop,0.035); shakeMag=Math.min(14,shakeMag+3);
    if(e.team==="red") grantXP(Math.max(15,(U[e.cls].pop||1)*18));
  } else {
    const i=buildings.indexOf(e); if(i>=0) buildings.splice(i,1);
    particles(w.x,w.y-14,"#8a7a6a",20); Sfx.play("death"); shakeMag=13; slowmo=0.5;
    if(e.team==="red") grantXP(60);
    if(e.kind==="keep") endGame(e.team!=="blue");
  }
  recount();
}
function grantXP(amt){
  const h=units.find(u=>u.team==="blue"&&u.hero); if(!h) return;
  h.xp+=amt; const need=l=>60+l*70;
  while(h.level<10 && h.xp>=need(h.level)){ h.xp-=need(h.level); h.level++;
    h.maxHp+=45; h.hp=Math.min(h.maxHp,h.hp+45); h.dmg+=5; h.mana=100;
    const w=tileWorld(h.col,h.row); floatText(w.x,w.y-46,"LEVEL "+h.level+"!","#e6c46a");
    shakeMag=Math.min(14,shakeMag+5); Sfx.play("build_done");
    effects.push({t:"ring",x:w.x,y:w.y,r0:6,r1:64,life:0.6,color:"#e6c46a"}); }
}
function castAbility(h,key){
  const a=ABIL[key];
  if(h.abil[key]>0){ toast(a.name+" cooling down",true); Sfx.play("error"); return; }
  if(h.mana<a.mana){ toast("Not enough mana",true); Sfx.play("error"); return; }
  h.mana-=a.mana; h.abil[key]=a.cd; const w=tileWorld(h.col,h.row);
  if(key==="q"){ for(const u of units) if(u.team==="blue"&&dist(u,h)<6) u.buff=4;
    effects.push({t:"ring",x:w.x,y:w.y,r0:8,r1:190,life:0.5,color:"#e6c46a"}); Sfx.play("build_done"); toast("Rally! Allies emboldened"); }
  else if(key==="w"){ shakeMag=11; hitStop=Math.max(hitStop,0.05);
    effects.push({t:"ring",x:w.x,y:w.y,r0:8,r1:170,life:0.4,color:"#ff8a5a"});
    for(const e of enemiesOf("blue")){ if(e.hp>0 && Math.hypot(e.col-h.col,e.row-h.row)<5){ dealDamage(e,45); if(e.kind==="unit") e.stun=1.4; } }
    Sfx.play("death"); toast("Warcry!"); }
  else if(key==="e"){ for(const u of units) if(u.team==="blue"&&dist(u,h)<6){ u.hp=Math.min(u.maxHp,u.hp+45); u.shield=3.5; }
    effects.push({t:"ring",x:w.x,y:w.y,r0:8,r1:200,life:0.6,color:"#6ad0a0"}); Sfx.play("train_done"); toast("Ember Ward!"); }
  Voice.say("hero", h.cls, true);
}

// ------------------------------------------------------------------ commands
const sel = ()=>units.filter(u=>u.sel).concat(buildings.filter(b=>b.sel));
function clearSel(){ units.forEach(u=>u.sel=false); buildings.forEach(b=>b.sel=false); }
function selVillagers(){ return units.filter(u=>u.sel&&u.team==="blue"&&U[u.cls].worker); }
function selMilitary(){ return units.filter(u=>u.sel&&u.team==="blue"&&!U[u.cls].worker); }

function commandRight(sx,sy){
  if(gameOver) return;
  const g=s2grid(sx,sy);
  const ent=pick(sx,sy);
  const selU=units.filter(u=>u.sel&&u.team==="blue");
  if(!selU.length && !buildings.some(b=>b.sel&&b.team==="blue")) return;
  // building rally set
  const selB=buildings.filter(b=>b.sel&&b.team==="blue"&&B[b.kind].trains);
  if(selB.length){ selB.forEach(b=>b.rally={col:g.col,row:g.row}); toast("Rally point set"); ripple(sx,sy,"#e6c46a"); }
  if(!selU.length) return;

  if(ent && ent.team && ent.team!=="blue"){ // attack
    selU.forEach(u=>{ u.state="attack"; u.target=ent; });
    Sfx.play("move"); Voice.say("attack",selU[0].cls); ripple(sx,sy,"#e0685a"); return;
  }
  if(ent && ent.kind2==="building" && ent.team==="blue" && !ent.built){ // build
    selVillagers().forEach(u=>{ u.state="build_move"; u.target=ent; });
    Sfx.play("move"); ripple(sx,sy,"#7ce0a0"); return;
  }
  const node = ent && ent.res ? ent : null;
  const farm = ent && ent.kind2==="building" && ent.team==="blue" && ent.built && B[ent.kind].foodSrc ? ent : null;
  if((node||farm) && selVillagers().length){
    selVillagers().forEach(u=>{ u.state="gather_move"; u.target=(node||farm); u.gatherKind = node?node.res:"food"; });
    Sfx.play("move"); Voice.say("gather",selU[0].cls); ripple(sx,sy,"#bfe6c0"); return;
  }
  // plain move (formation)
  moveGroup(selU, g.col, g.row);
  Sfx.play("move"); Voice.say("move",selU[0].cls); ripple(sx,sy,"#7ce0a0");
}
function moveGroup(list,gc,gr){
  const cols=Math.ceil(Math.sqrt(list.length));
  list.forEach((u,i)=>{ const gx=i%cols, gy=Math.floor(i/cols);
    u.state=(U[u.cls].worker?"move":"attack_move");
    u.tcol=gc+(gx-(cols-1)/2)*0.9; u.trow=gr+(gy-(cols-1)/2)*0.9;
    u.target=null; });
}
function pick(sx,sy){ // topmost entity near cursor (screen space)
  const cand=[];
  for(const u of units){ const s=w2s(...posv(u)); cand.push([u,s,18]); }
  for(const b of buildings){ const s=w2s(...posv(b)); cand.push([b,s,B[b.kind].w*22]); }
  for(const n of nodes){ if(n.dead)continue; const s=w2s(...posv(n)); cand.push([n,s,16]); }
  cand.sort((a,b)=>(b[0].col+b[0].row)-(a[0].col+a[0].row)); // front first
  for(const [e,s,r] of cand){ if(Math.hypot(s.x-sx,s.y-(sy))<r*cam.zoom+6) return e; }
  return null;
}
function posv(e){ const w=tileWorld(e.col,e.row); return [w.x, w.y-8]; }

// ------------------------------------------------------------------ placement
let placing=null; // {kind}
function startPlacing(kind){ placing={kind}; renderCmd(); toast("Place "+B[kind].name+" — left-click. Right-click to cancel."); }
function cancelPlacing(){ placing=null; renderCmd(); }
function tryPlace(sx,sy){
  const g=s2grid(sx,sy); const kind=placing.kind, w=B[kind].w;
  const bc=Math.round(g.col-(w-1)/2), br=Math.round(g.row-(w-1)/2);
  let ok=true;
  for(let dc=0;dc<w;dc++)for(let dr=0;dr<w;dr++){ if(occupied(bc+dc,br+dr)) ok=false; }
  if(!ok){ toast("Can't build there",true); Sfx.play("error"); return; }
  if(!afford(B[kind].cost)){ toast("Not enough resources",true); Sfx.play("error"); return; }
  spend(B[kind].cost);
  const b=placeBuilding(kind,"blue", bc+(w-1)/2, br+(w-1)/2, false);
  selVillagers().forEach(u=>{ u.state="build_move"; u.target=b; });
  Sfx.play("place"); placing=null; renderCmd();
}
function afford(cost){ if(!cost) return true; for(const k in cost) if(res[k]<cost[k]) return false; return true; }
function spend(cost){ if(!cost) return; for(const k in cost) res[k]-=cost[k]; }

// ------------------------------------------------------------------ training
function trainUnit(building,cls){
  if(gameOver) return;
  const c=U[cls].cost;
  if(!afford(c)){ toast("Not enough resources",true); Sfx.play("error"); return; }
  if(pop+U[cls].pop>maxPop){ toast("Need more houses (population)",true); Sfx.play("error"); return; }
  spend(c); building.queue.push(cls); Sfx.play("select"); renderCmd();
}
function updateTraining(b,dt){
  if(!b.built||!b.queue.length) return;
  const cls=b.queue[0]; b.qprog+=dt;
  if(b.qprog>=U[cls].train){
    b.qprog=0; b.queue.shift();
    const spot=freeSpotNear(b); const u=spawnUnit(cls,b.team,spot.col,spot.row);
    if(b.rally){ if(U[cls].worker){u.state="move";u.tcol=b.rally.col;u.trow=b.rally.row;} else {u.state="attack_move";u.tcol=b.rally.col;u.trow=b.rally.row;} }
    Sfx.play("train_done");
  }
}
function freeSpotNear(b){ const w=B[b.kind].w;
  for(let ring=1;ring<6;ring++)for(let a=0;a<8;a++){ const ang=a/8*6.283;
    const c=Math.round(b.col+Math.cos(ang)*(w/2+ring)), r=Math.round(b.row+Math.sin(ang)*(w/2+ring));
    if(!occupied(c,r)) return {col:c,row:r}; }
  return {col:b.col+w, row:b.row};
}

// ------------------------------------------------------------------ update
function update(dt){
  if(gameOver) return;
  // camera
  const pan=560*dt/cam.zoom;
  if(keys["a"]||keys["arrowleft"])cam.x-=pan; if(keys["d"]||keys["arrowright"])cam.x+=pan;
  if(keys["w"]||keys["arrowup"])cam.y-=pan; if(keys["s"]||keys["arrowdown"])cam.y+=pan;

  for(const u of units) updateUnit(u,dt);
  separate(dt);
  for(const b of buildings) updateBuilding(b,dt);
  updateProjectiles(dt);
  for(let i=effects.length-1;i>=0;i--){ const e=effects[i]; e.life-=dt;
    if(e.t==="txt"){ e.y+=e.vy*dt; } else if(e.t==="p"){ e.x+=e.vx*dt; e.y+=e.vy*dt; e.vy+=120*dt; }
    if(e.life<=0) effects.splice(i,1); }
  updateAI(dt);
  fogAcc+=dt; if(fogAcc>0.3){ fogAcc=0; updateFog(); }
  mmAcc+=dt; if(mmAcc>0.13){ mmAcc=0; renderMinimap(); }
  combatHeat=Math.max(0,combatHeat-dt*0.22); Music.setIntensity(Math.min(1,combatHeat));
  if(shakeMag>0) shakeMag=Math.max(0,shakeMag-dt*36);
  if(rippleFx){ rippleFx.t+=dt; if(rippleFx.t>0.6) rippleFx=null; }
}

function updateUnit(u,dt){
  u.anim+=dt; if(u.cd>0)u.cd-=dt; if(u.hitFlash>0)u.hitFlash-=dt;
  if(u.buff>0)u.buff-=dt; if(u.shield>0)u.shield-=dt;
  if(u.hero){ u.mana=Math.min(100,u.mana+6*dt); for(const k in u.abil) if(u.abil[k]>0)u.abil[k]-=dt; }
  if(u.stun>0){ u.stun-=dt; return; }
  const d=U[u.cls];
  const spd=d.spd*(u.buff>0?1.35:1);
  const moveTo=(tc,tr,arrive)=>{ const dc=tc-u.col,dr=tr-u.row,ds=Math.hypot(dc,dr);
    if(ds<arrive) return true;
    const step=Math.min(ds,spd*dt); let nc=u.col+dc/ds*step, nr=u.row+dr/ds*step;
    u.col=nc; u.row=nr; const dix=(dc-dr); if(Math.abs(dix)>0.02)u.facing=dix>=0?1:-1; return false; };

  switch(u.state){
    case "idle":
      if(!d.worker){ const e=acquire(u); if(e){ u.state="attack"; u.target=e; } }
      break;
    case "move":
      if(moveTo(u.tcol,u.trow,0.12)) u.state="idle";
      break;
    case "attack_move":{
      const e=acquire(u); if(e){ u.state="attack"; u.target=e; break; }
      if(moveTo(u.tcol,u.trow,0.14)) u.state="idle";
      break; }
    case "gather_move":{
      const n=u.target; if(!n||n.dead){ const nn=nearestNodeOf(u.gatherKind,u.col,u.row); if(nn){u.target=nn;} else {u.state="idle";break;} }
      if(moveTo(u.target.col,u.target.row,1.25)) u.state="gather";
      break; }
    case "gather":{
      const n=u.target;
      if(!n){ u.state="idle"; break; }
      const isFarm = n.kind2==="building";
      u.carry=u.carry||{type:u.gatherKind,amt:0};
      const g=d.gather*dt; u.carry.amt+=g;
      if(!isFarm){ n.amount-=g; if(n.amount<=0){ n.dead=true; } }
      if((u.anim%0.4)<dt) Sfx.play(u.gatherKind==="gold"||u.gatherKind==="stone"?"mine":"chop");
      if(u.carry.amt>=d.carry || (!isFarm&&n.dead)){
        u.carry.amt=Math.min(u.carry.amt,d.carry);
        const dp=nearestDropoff(u.team,u.carry.type,u.col,u.row);
        if(dp){ u.state="deposit_move"; u.home=n; u.target=dp; } else { u.state="idle"; }
      }
      break; }
    case "deposit_move":{
      const b=u.target; if(!b){u.state="idle";break;}
      if(moveTo(b.col,b.row, B[b.kind].w/2+0.7)){
        if(u.carry){ const bank=RES[u.team]; bank[u.carry.type]=(bank[u.carry.type]||0)+Math.round(u.carry.amt);
          if(u.team==="blue"){ floatText(tileWorld(b.col,b.row).x, tileWorld(b.col,b.row).y-40, "+"+Math.round(u.carry.amt)+" "+u.carry.type, "#e6c46a"); Sfx.play("deposit"); }
          u.carry=null; }
        // re-chain
        let n=u.home; if(!n||n.dead) n=nearestNodeOf(u.gatherKind,u.col,u.row);
        if(n){ u.target=n; u.state="gather_move"; } else u.state="idle";
      }
      break; }
    case "build_move":{
      const b=u.target; if(!b||b.built){ u.state="idle"; break; }
      if(moveTo(b.col,b.row, B[b.kind].w/2+0.7)) u.state="build";
      break; }
    case "build":{
      const b=u.target; if(!b){u.state="idle";break;}
      if(b.built){ u.state="idle"; break; }
      b.progress+=(1/B[b.kind].build)*dt; b.hp=Math.max(1,Math.round(b.maxHp*b.progress));
      if((u.anim%0.35)<dt) Sfx.play("build");
      if(b.progress>=1){ b.progress=1; b.built=true; b.hp=b.maxHp; recount();
        Sfx.play("build_done"); toast(B[b.kind].name+" complete"); u.state="idle"; }
      break; }
    case "attack":{
      const e=u.target;
      if(!e||e.hp<=0){ u.target=null; u.state=d.worker?"idle":"attack_move"; if(!d.worker){u.tcol=u.col;u.trow=u.row;} break; }
      const dd=Math.hypot(e.col-u.col,e.row-u.row);
      const reach=d.rng+(e.kind2==="building"?B[e.kind].w/2:0);
      if(dd>reach){ const dc=e.col-u.col,dr=e.row-u.row; const step=Math.min(dd,spd*dt);
        u.col+=dc/dd*step; u.row+=dr/dd*step; const dix=(dc-dr); if(Math.abs(dix)>0.02)u.facing=dix>=0?1:-1; }
      else if(u.cd<=0){ u.cd=d.cd*(u.buff>0?0.7:1);
        if(d.ranged){ spawnProjectile(u,e); Sfx.play("bow"); }
        else { dealDamage(e, attackDamage(u,e)); Sfx.play(u.hero?"death":"sword"); if(u.hero){shakeMag=Math.min(12,shakeMag+2);} }
      }
      break; }
  }
}

function separate(dt){
  const n=units.length;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){ const a=units[i],b=units[j];
    let dc=b.col-a.col,dr=b.row-a.row,d=Math.hypot(dc,dr); const min=0.60;
    if(d<min){ if(d<1e-4){dc=0.01;dr=0;d=0.01;} const p=(min-d)/min*3*dt;
      a.col-=dc/d*p; a.row-=dr/d*p; b.col+=dc/d*p; b.row+=dr/d*p; } }
  // soft push out of buildings/water
  for(const u of units){ if(occupied(u.col,u.row)){ // nudge toward nearest free
    for(let a=0;a<8;a++){ const ang=a/8*6.283, nc=u.col+Math.cos(ang)*0.6, nr=u.row+Math.sin(ang)*0.6;
      if(!occupied(nc,nr)){ u.col=nc; u.row=nr; break; } } } }
}

function updateBuilding(b,dt){
  if(b.hitFlash>0)b.hitFlash-=dt;
  if(!b.built) return;
  updateTraining(b,dt);
  if(B[b.kind].dmg){ if(b.cd>0)b.cd-=dt; // tower auto-fire
    if(b.cd<=0){ let best=null,bd=B[b.kind].rng; for(const e of enemiesOf(b.team)){ if(e.hp<=0)continue;
        const d=Math.hypot(e.col-b.col,e.row-b.row); if(d<bd){bd=d;best=e;} }
      if(best){ b.cd=B[b.kind].cd; spawnProjectile(b,best,true); Sfx.play("bow"); } } }
}

// ------------------------------------------------------------------ projectiles
function spawnProjectile(src,tgt,fromTower){
  const s=tileWorld(src.col,src.row);
  projectiles.push({x:s.x,y:s.y-16,tgt,team:src.team,
    dmg: fromTower?B[src.kind].dmg:attackDamage(src,tgt), atk: fromTower?B[src.kind].atk:U[src.cls].atk,
    tower:!!fromTower, speed:520});
}
function updateProjectiles(dt){
  for(let i=projectiles.length-1;i>=0;i--){ const p=projectiles[i];
    if(!p.tgt||p.tgt.hp<=0){ projectiles.splice(i,1); continue; }
    const t=tileWorld(p.tgt.col,p.tgt.row); const tx=t.x, ty=t.y-14;
    const dx=tx-p.x,dy=ty-p.y,d=Math.hypot(dx,dy);
    if(d<8){ let m=(DMG[p.atk]&&DMG[p.atk][ p.tgt.kind==="unit"?U[p.tgt.cls].armor:"building" ])||1;
      let dmg=p.tower?Math.max(1,Math.round(p.dmg*m)):p.dmg;
      dealDamage(p.tgt,dmg,true); projectiles.splice(i,1); continue; }
    const step=p.speed*dt; p.x+=dx/d*step; p.y+=dy/d*step; p.a=Math.atan2(dy,dx);
  }
}

// ------------------------------------------------------------------ SKIRMISH AI
// A macro bot that runs the same simulation as the player: gathers a balanced
// economy, builds a base from an order, trains counters to the player's army,
// and launches timed pushes with retreat/defence. This is the headline system.
const AI={ acc:0, buildCd:4, trainCd:0, attackTimer:0, pushing:false };
const redUnits =()=>units.filter(u=>u.team==="red");
const redVills =()=>units.filter(u=>u.team==="red"&&U[u.cls].worker);
const redMil   =()=>units.filter(u=>u.team==="red"&&!U[u.cls].worker);
const redBlds  =()=>buildings.filter(b=>b.team==="red");
const redKeep  =()=>buildings.find(b=>b.team==="red"&&b.kind==="keep");
function redPop(){ let p=0; for(const u of redUnits()) p+=U[u.cls].pop; return p; }
function redMaxPop(){ let m=0; for(const b of redBlds()){ if(b.built&&B[b.kind].pop)m+=B[b.kind].pop; } return Math.min(200,m); }
function aiAfford(c){ if(!c)return true; for(const k in c) if(RES.red[k]<c[k])return false; return true; }
function aiSpend(c){ for(const k in c) RES.red[k]-=c[k]; }

function updateAI(dt){
  if(gameOver) return;
  const keep=redKeep(); if(!keep) return;
  AI.acc+=dt; if(AI.acc<1.0) return; const step=AI.acc; AI.acc=0;
  aiEconomy(keep);
  if(AI.buildCd>0)AI.buildCd-=step; else aiBuild(keep);
  if(AI.trainCd>0)AI.trainCd-=step; else aiArmy();
  aiAttack(keep,step);
}
function aiEconomy(keep){
  // assign idle/stalled villagers to gather the most-needed resource
  const want = ()=>{ if(RES.red.wood<120)return "wood"; if(RES.red.food<120)return "food";
    if(RES.red.gold<90)return "gold"; return ["wood","food","gold"][Math.floor(Math.random()*3)]; };
  for(const v of redVills()){
    const stalled = v.state==="idle" || ((v.state==="gather"||v.state==="gather_move")&&(!v.target||v.target.dead));
    if(stalled){ const rt=want();
      const n=nearestNodeOf(rt,v.col,v.row)||nearestNodeOf("wood",v.col,v.row)||nearestNodeOf("food",v.col,v.row)||nearestNodeOf("gold",v.col,v.row);
      if(n){ v.state="gather_move"; v.target=n; v.gatherKind=n.res; } }
  }
  // grow worker count
  if(redVills().length<12 && keep.queue.length===0 && aiAfford(U.villager.cost) && redPop()+1<=redMaxPop()){
    aiSpend(U.villager.cost); keep.queue.push("villager");
  }
}
function aiBuild(keep){
  const b=redBlds(); const cnt=k=>b.filter(x=>x.kind===k).length; const has=k=>cnt(k)>0;
  if(b.some(x=>!x.built)) { AI.buildCd=2; return; }          // one at a time
  let want=null;
  if(redPop()>=redMaxPop()-1 && cnt("house")<5) want="house";
  else if(!has("barracks")) want="barracks";
  else if(cnt("farm")<2) want="farm";
  else if(cnt("house")<3) want="house";
  else if(!has("tower")) want="tower";
  else if(cnt("barracks")<2) want="barracks";
  else if(redPop()>=redMaxPop()-1) want="house";
  if(!want||!aiAfford(B[want].cost)) { AI.buildCd=3; return; }
  const spot=aiSpot(keep,B[want].w); if(!spot){ AI.buildCd=3; return; }
  aiSpend(B[want].cost);
  const nb=placeBuilding(want,"red", spot.col+(B[want].w-1)/2, spot.row+(B[want].w-1)/2, false);
  const v=redVills().find(u=>u.state==="idle") || redVills().find(u=>u.state.startsWith("gather")) || redVills()[0];
  if(v){ v.state="build_move"; v.target=nb; }
  AI.buildCd=7;
}
function aiSpot(keep,w){
  for(let ring=2;ring<14;ring++)for(let a=0;a<12;a++){ const ang=a/12*6.283;
    const c=Math.round(keep.col+Math.cos(ang)*(ring+w)), r=Math.round(keep.row+Math.sin(ang)*(ring+w));
    let ok=true; for(let dc=0;dc<w&&ok;dc++)for(let dr=0;dr<w&&ok;dr++) if(occupied(c+dc,r+dr))ok=false;
    if(ok) return {col:c,row:r}; }
  return null;
}
function playerComp(){ const c={spearman:0,archer:0,knight:0}; for(const u of units){ if(u.team==="blue"&&c[u.cls]!==undefined)c[u.cls]++; } return c; }
function aiArmy(){
  const bar=redBlds().find(x=>x.kind==="barracks"&&x.built); if(!bar) return;
  if(bar.queue.length>=2 || redPop()>=redMaxPop()) return;
  const pc=playerComp();
  let cls;
  if(pc.knight>=pc.spearman && pc.knight>=pc.archer && pc.knight>0) cls="spearman";   // beats cavalry
  else if(pc.archer>pc.knight && pc.archer>0) cls="knight";                            // beats archers
  else if(pc.spearman>0) cls="archer";                                                 // beats spears
  else cls=["spearman","archer","knight"][Math.floor(Math.random()*3)];
  if(!aiAfford(U[cls].cost)) cls=["spearman","archer","knight"].find(c=>aiAfford(U[c].cost));
  if(!cls || redPop()+U[cls].pop>redMaxPop()) return;
  aiSpend(U[cls].cost); bar.queue.push(cls); AI.trainCd=2.5;
}
function aiAttack(keep,step){
  const mil=redMil(); AI.attackTimer+=step;
  const bk=buildings.find(b=>b.team==="blue"&&b.kind==="keep");
  if(!AI.pushing){
    if(mil.length>=6 || (AI.attackTimer>75 && mil.length>=3)){
      AI.pushing=true; AI.attackTimer=0;
      mil.forEach(u=>{ u.state="attack_move"; if(bk){u.tcol=bk.col;u.trow=bk.row;} });
    } else { // muster near keep
      mil.forEach(u=>{ if(u.state==="idle"){ u.state="attack_move"; u.tcol=keep.col+(Math.random()*4-2); u.trow=keep.row-2-Math.random()*2; } });
    }
  } else if(mil.length<2){ AI.pushing=false; AI.attackTimer=0;
    mil.forEach(u=>{ u.state="attack_move"; u.tcol=keep.col; u.trow=keep.row-2; });
  }
}

// ------------------------------------------------------------------ input
const keys={}, groups={};
addEventListener("keydown",e=>{ keys[e.key.toLowerCase()]=true;
  if(e.key==="Escape"){ if(placing) cancelPlacing(); }
  if(e.key===" "){ paused=!paused; toast(paused?"⏸ Paused":"▶ Resumed"); e.preventDefault(); }
  if("1234".includes(e.key)){
    if(e.ctrlKey||e.shiftKey){ groups[e.key]=units.filter(u=>u.sel&&u.team==="blue").map(u=>u.id);
      toast("Control group "+e.key+" set ("+groups[e.key].length+")"); e.preventDefault(); }
    else { clearSel(); const ids=groups[e.key]||[]; let any=false;
      units.forEach(u=>{ if(ids.includes(u.id)){u.sel=true;any=true;} }); if(any){renderCmd();Sfx.play("select");} }
  }
});
addEventListener("keyup",e=>{ keys[e.key.toLowerCase()]=false; });
let mouse={x:CW/2,y:CH/2}, drag=null;
const selbox=document.getElementById("selbox");
canvas.addEventListener("mousemove",e=>{ mouse.x=e.clientX; mouse.y=e.clientY;
  if(drag){ drag.x1=e.clientX; drag.y1=e.clientY; showSelBox(); } });
canvas.addEventListener("mousedown",e=>{ startSound();
  if(e.button===0){ if(placing){ tryPlace(e.clientX,e.clientY); return; }
    drag={x0:e.clientX,y0:e.clientY,x1:e.clientX,y1:e.clientY,shift:e.shiftKey}; } });
addEventListener("mouseup",e=>{ if(e.button===0&&drag){
  const dx=Math.abs(drag.x1-drag.x0),dy=Math.abs(drag.y1-drag.y0);
  if(dx<5&&dy<5) clickSel(drag.x0,drag.y0,drag.shift); else boxSel(drag.shift);
  drag=null; selbox.style.display="none"; renderCmd(); } });
canvas.addEventListener("contextmenu",e=>{ e.preventDefault();
  if(placing){ cancelPlacing(); return; } commandRight(e.clientX,e.clientY); });
canvas.addEventListener("wheel",e=>{ e.preventDefault();
  const b=s2w(e.clientX,e.clientY); cam.zoom=Math.max(0.4,Math.min(2.6,cam.zoom*(e.deltaY<0?1.12:0.89)));
  const a=s2w(e.clientX,e.clientY); cam.x+=b.x-a.x; cam.y+=b.y-a.y; },{passive:false});
(function(){ const mm=document.getElementById("minimap"); if(!mm)return;
  const jump=e=>{ const r=mm.getBoundingClientRect(); const col=(e.clientX-r.left)/MM*MAP, row=(e.clientY-r.top)/MM*MAP;
    const w=tileWorld(col,row); cam.x=w.x; cam.y=w.y; e.stopPropagation(); e.preventDefault(); };
  mm.addEventListener("mousedown",jump); mm.addEventListener("contextmenu",e=>e.preventDefault()); })();

function showSelBox(){ const x=Math.min(drag.x0,drag.x1),y=Math.min(drag.y0,drag.y1),
  w=Math.abs(drag.x1-drag.x0),h=Math.abs(drag.y1-drag.y0);
  selbox.style.display="block"; selbox.style.left=x+"px"; selbox.style.top=y+"px";
  selbox.style.width=w+"px"; selbox.style.height=h+"px"; }
function clickSel(sx,sy,shift){ if(!shift)clearSel(); const e=pick(sx,sy);
  if(e){ if(e.kind==="unit"||e.kind2==="building"){ e.sel=true; Sfx.play("select");
    if(e.kind==="unit"&&e.team==="blue") Voice.say(e.hero?"hero":"select", e.cls); } }
}
function boxSel(shift){ if(!shift)clearSel();
  const x0=Math.min(drag.x0,drag.x1),x1=Math.max(drag.x0,drag.x1),y0=Math.min(drag.y0,drag.y1),y1=Math.max(drag.y0,drag.y1);
  let any=false;
  for(const u of units){ if(u.team!=="blue")continue; const s=w2s(...posv(u));
    if(s.x>=x0&&s.x<=x1&&s.y>=y0&&s.y<=y1){ u.sel=true; any=true; } }
  if(any) Sfx.play("select");
}

// ------------------------------------------------------------------ command card
const cmdGrid=document.getElementById("cmd-grid");
let buildMenu=false;
function btn(label,sub,icon,cb,disabled,cls){ const b=document.createElement("button");
  b.className="cmd-btn"+(disabled?" disabled":"")+(cls?" "+cls:"");
  b.innerHTML=(icon?`<span class="ic">${icon}</span>`:"")+`<span>${label}</span>`+(sub?`<small>${sub}</small>`:"");
  if(!disabled&&cb) b.addEventListener("click",e=>{e.stopPropagation();cb();});
  cmdGrid.appendChild(b); return b; }
function costStr(c){ return Object.entries(c).map(([k,v])=>v+k[0].toUpperCase()).join(" "); }
function renderCmd(){
  cmdGrid.innerHTML="";
  if(placing){ btn("Cancel","(Esc)","✖",cancelPlacing,false,"back"); return; }
  const vs=selVillagers(), ms=selMilitary();
  const selB=buildings.filter(b=>b.sel&&b.team==="blue");
  if(buildMenu && vs.length){
    btn("‹ Back","","",()=>{buildMenu=false;renderCmd();},false,"back");
    for(const k of ["house","farm","barracks","lumber_camp","tower"]){
      btn(B[k].name, costStr(B[k].cost), bicon(k), ()=>startPlacing(k), !afford(B[k].cost)); }
    return;
  }
  if(selB.length){ const b=selB[0];
    if(B[b.kind].trains){ for(const c of B[b.kind].trains){ btn(U[c].name, costStr(U[c].cost), uicon(c),
        ()=>trainUnit(b,c), !afford(U[c].cost)||pop+U[c].pop>maxPop); } }
    if(b.queue&&b.queue.length) btn("Queue: "+b.queue.length,"","⏳",null,true);
    return;
  }
  const hero=units.find(u=>u.sel&&u.team==="blue"&&u.hero);
  if(hero){ for(const k of ["q","w","e"]){ const a=ABIL[k];
    btn(a.name, a.mana+" mana", a.ic, ()=>castAbility(hero,k), hero.abil[k]>0||hero.mana<a.mana); } }
  if(vs.length){ btn("Build","","🏗",()=>{buildMenu=true;renderCmd();});
    btn("Stop","","✋",()=>vs.forEach(u=>{u.state="idle";u.target=null;u.tcol=u.col;u.trow=u.row;})); }
  if(ms.length){ btn("Attack-Move","(right-click foe)","⚔",()=>toast("Right-click an enemy or ground to attack-move"));
    btn("Stop","","✋",()=>ms.forEach(u=>{u.state="idle";u.target=null;u.tcol=u.col;u.trow=u.row;})); }
}
function bicon(k){ return {house:"🏠",farm:"🌾",barracks:"⚔",lumber_camp:"🪵",tower:"🗼"}[k]||"🏛"; }
function uicon(k){ return {villager:"👤",spearman:"🛡",archer:"🏹",knight:"🐎"}[k]||"⚔"; }

// ------------------------------------------------------------------ hud
let rippleFx=null;
function ripple(sx,sy,color){ rippleFx={x:sx,y:sy,t:0,color}; }
let toastT=0;
function toast(msg,bad,big){ const el=document.getElementById("toast"); el.textContent=msg;
  el.className="show"+(bad?" bad":""); toastT=big?2.6:1.6; }
function tickToast(dt){ if(toastT>0){ toastT-=dt; if(toastT<=0) document.getElementById("toast").className=""; } }
let fps=60,fa=0,fn=0;
function hud(dt){
  document.getElementById("res-food").textContent=Math.floor(res.food);
  document.getElementById("res-wood").textContent=Math.floor(res.wood);
  document.getElementById("res-gold").textContent=Math.floor(res.gold);
  document.getElementById("res-pop").textContent=pop+"/"+maxPop;
  const s=sel();
  const st=document.getElementById("sel-title"), sd=document.getElementById("sel-desc"), se=document.getElementById("sel-extra");
  if(s.length===1){ const e=s[0];
    if(e.kind==="unit"){ st.textContent=U[e.cls].name+(e.team==="red"?" (enemy)":"");
      sd.textContent = U[e.cls].worker?"Gathers, builds, fights.":`ATK ${U[e.cls].dmg} · ${U[e.cls].armor} armor · ${U[e.cls].ranged?"ranged":"melee"}`;
      se.textContent = counterHint(e.cls); }
    else { st.textContent=B[e.kind].name; sd.textContent=describeB(e); se.textContent=e.built?"":"Under construction "+Math.round(e.progress*100)+"%"; }
  } else if(s.length>1){ st.textContent=s.length+" selected"; sd.textContent="Right-click to command."; se.textContent=""; }
  else { st.textContent="Duchy of Ashfall"; sd.textContent="Gather, build a Barracks, raise an army. 1–4 sets control groups · Space pauses.";
    const ek=buildings.find(b=>b.team==="red"&&b.kind==="keep");
    se.textContent="⚔ Objective: destroy the enemy Keep"+(ek?"":" — enemy Keep down!"); }
  // hero panel
  const H=units.find(u=>u.team==="blue"&&u.hero); const hpEl=document.getElementById("hero-panel");
  if(H){ hpEl.classList.remove("hidden");
    document.getElementById("hero-lvl").textContent="Lv "+H.level;
    document.getElementById("hero-hp").style.width=Math.max(0,H.hp/H.maxHp*100)+"%";
    document.getElementById("hero-mana").style.width=H.mana+"%";
    document.getElementById("hero-xp").style.width=Math.min(100,H.xp/(60+H.level*70)*100)+"%";
  } else hpEl.classList.add("hidden");
}
function counterHint(cls){ const m={spearman:"Strong vs Knights, weak vs Archers",archer:"Strong vs Spearmen, weak vs Knights",knight:"Strong vs Archers, weak vs Spearmen"}; return m[cls]||""; }
function describeB(e){ const d=B[e.kind]; if(d.trains)return "Trains: "+d.trains.map(c=>U[c].name).join(", ");
  if(d.drop)return "Drop-off: "+d.drop.join(", "); if(d.foodSrc)return "Villagers gather Food here";
  if(d.pop)return "+"+d.pop+" population"; if(d.dmg)return "Auto-fires at enemies"; return ""; }

// ------------------------------------------------------------------ fog + minimap
function initFog(){ for(let r=0;r<MAP;r++) fog[r]=new Array(MAP).fill(0);
  fogCanvas=document.createElement("canvas"); fogCanvas.width=bakeW; fogCanvas.height=bakeH; updateFog(); }
function seen(col,row){ const c=Math.round(col),r=Math.round(row); return r>=0&&r<MAP&&c>=0&&c<MAP&&fog[r][c]===2; }
function explored(col,row){ const c=Math.round(col),r=Math.round(row); return r>=0&&r<MAP&&c>=0&&c<MAP&&fog[r][c]>=1; }
function updateFog(){
  for(let r=0;r<MAP;r++)for(let c=0;c<MAP;c++) if(fog[r][c]===2) fog[r][c]=1;
  const reveal=(cx,cy,rad)=>{ const r0=Math.max(0,Math.floor(cy-rad)),r1=Math.min(MAP-1,Math.ceil(cy+rad)),
    c0=Math.max(0,Math.floor(cx-rad)),c1=Math.min(MAP-1,Math.ceil(cx+rad));
    for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++) if((c-cx)*(c-cx)+(r-cy)*(r-cy)<=rad*rad) fog[r][c]=2; };
  for(const u of units) if(u.team==="blue") reveal(u.col,u.row,U[u.cls].sight);
  for(const b of buildings) if(b.team==="blue") reveal(b.col,b.row,B[b.kind].sight||4);
  const g=fogCanvas.getContext("2d"); g.clearRect(0,0,bakeW,bakeH);
  for(let r=0;r<MAP;r++)for(let c=0;c<MAP;c++){ const s=fog[r][c]; if(s===2)continue;
    const i=cartToIso(c,r); const cx=worldOriginX+i.x, cy=worldOriginY+i.y;
    g.fillStyle= s===0?"rgba(5,5,9,0.98)":"rgba(5,6,12,0.42)";
    g.beginPath(); g.moveTo(cx,cy-TILE_H/2); g.lineTo(cx+TILE_W/2,cy); g.lineTo(cx,cy+TILE_H/2); g.lineTo(cx-TILE_W/2,cy); g.closePath(); g.fill(); }
}
function renderMinimap(){ const el=document.getElementById("minimap"); if(!el)return; if(!mmCtx)mmCtx=el.getContext("2d");
  const g=mmCtx, sc=MM/MAP; g.clearRect(0,0,MM,MM); g.fillStyle="#07070d"; g.fillRect(0,0,MM,MM);
  for(let r=0;r<MAP;r++)for(let c=0;c<MAP;c++){ const f=fog[r][c]; if(f===0)continue;
    const t=grid[r][c]; g.fillStyle= t==="water"?"#274f6a": t==="dirt"?"#5c4028": (t==="ash"||t.indexOf("stone")===0)?"#4d525e":"#33502b";
    g.globalAlpha=f===1?0.55:1; g.fillRect(c*sc,r*sc,Math.ceil(sc),Math.ceil(sc)); }
  g.globalAlpha=1;
  for(const n of nodes){ if(n.dead||!explored(n.col,n.row))continue; g.fillStyle= n.res==="gold"?"#e6c46a":n.res==="wood"?"#4a7a3a":n.res==="food"?"#c85a5a":"#8a8a92"; g.fillRect(n.col*sc-0.5,n.row*sc-0.5,1.6,1.6); }
  for(const b of buildings){ if(b.team==="red"&&!explored(b.col,b.row))continue; g.fillStyle=b.team==="blue"?"#5aa0ff":"#ff6a6a"; g.fillRect(b.col*sc-1.5,b.row*sc-1.5,4,4); }
  for(const u of units){ if(u.team==="red"&&!seen(u.col,u.row))continue; g.fillStyle= u.hero?"#ffe08a":u.team==="blue"?"#9fd4ff":"#ff8a8a"; const s2=u.hero?3:2; g.fillRect(u.col*sc-s2/2,u.row*sc-s2/2,s2,s2); }
  const cs=[s2grid(0,0),s2grid(CW,0),s2grid(CW,CH),s2grid(0,CH)];
  g.strokeStyle="rgba(255,255,255,.75)"; g.lineWidth=1; g.beginPath();
  cs.forEach((p,i)=>{ const x=p.col*sc,y=p.row*sc; i?g.lineTo(x,y):g.moveTo(x,y); }); g.closePath(); g.stroke();
}

// ------------------------------------------------------------------ render
function render(dt){
  ctx.imageSmoothingEnabled=false; ctx.fillStyle="#0b0a12"; ctx.fillRect(0,0,CW,CH);
  const sh=shakeMag>0.25, shx=sh?(Math.random()*2-1)*shakeMag:0, shy=sh?(Math.random()*2-1)*shakeMag:0;
  ctx.save(); ctx.translate(Math.round(shx),Math.round(shy));
  const z=cam.zoom, o=w2s(0,0);
  if(bake) ctx.drawImage(bake,0,0,bakeW,bakeH,Math.round(o.x),Math.round(o.y),Math.round(bakeW*z),Math.round(bakeH*z));
  const hg=s2grid(mouse.x,mouse.y);
  if(placing) drawGhost(hg); else drawTileOutline(Math.round(hg.col),Math.round(hg.row),"rgba(230,196,106,.5)");
  if(rippleFx){ const a=1-rippleFx.t/0.6; ctx.strokeStyle=hex(rippleFx.color,a); ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(rippleFx.x,rippleFx.y,6+rippleFx.t*34,0,7); ctx.stroke(); }
  const draw=[];
  for(const n of nodes){ if(!n.dead) draw.push(n); }
  for(const b of buildings) draw.push(b);
  for(const u of units) draw.push(u);
  draw.sort((a,b)=>(a.col+a.row)-(b.col+b.row));
  for(const e of draw){
    if(e.res!==undefined && NODE[e.kind]){ if(explored(e.col,e.row)) drawNode(e,z); }
    else if(e.kind2==="building"){ if(e.team!=="red"||explored(e.col,e.row)) drawBuilding(e,z); }
    else { if(e.team!=="red"||seen(e.col,e.row)) drawUnit(e,z); }
  }
  if(fogCanvas) ctx.drawImage(fogCanvas,0,0,bakeW,bakeH,Math.round(o.x),Math.round(o.y),Math.round(bakeW*z),Math.round(bakeH*z));
  for(const p of projectiles) drawProjectile(p,z);
  for(const e of effects) drawEffect(e,z);
  ctx.restore();
  fa+=dt; fn++; if(fa>=0.5){ fps=Math.round(fn/fa); fa=0; fn=0; }
}
function hex(c,a){ if(c&&c[0]==="#"){ const n=parseInt(c.slice(1),16); return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`; } return c; }
function drawTileOutline(col,row,style){ if(col<0||row<0||col>=MAP||row>=MAP)return; const w=tileWorld(col,row),s=w2s(w.x,w.y);
  ctx.strokeStyle=style; ctx.lineWidth=1.5; ctx.beginPath();
  ctx.moveTo(s.x,s.y-TILE_H/2*cam.zoom); ctx.lineTo(s.x+TILE_W/2*cam.zoom,s.y);
  ctx.lineTo(s.x,s.y+TILE_H/2*cam.zoom); ctx.lineTo(s.x-TILE_W/2*cam.zoom,s.y); ctx.closePath(); ctx.stroke(); }
function drawNode(n,z){ const w=tileWorld(n.col,n.row),s=w2s(w.x,w.y); const img=Assets.node(n.kind);
  const aw=Assets.NODE_W*z,ah=Assets.NODE_H*z; if(img) ctx.drawImage(img,0,0,Assets.NODE_W,Assets.NODE_H,Math.round(s.x-Assets.NODE_W/2*z),Math.round(s.y-Assets.NODE_ANCHOR_Y*z),aw,ah);
  if(n.amount<n.max){ bar(s.x,s.y-Assets.NODE_ANCHOR_Y*z-4,16*z,n.amount/n.max,"#7ce0a0"); } }
function drawBuilding(b,z){ const w=tileWorld(b.col,b.row),s=w2s(w.x,w.y); const img=Assets.building(b.kind);
  const bw=Assets.BLD_W*z,bh=Assets.BLD_H*z, dx=Math.round(s.x-Assets.BLD_W/2*z), dy=Math.round(s.y-Assets.BLD_ANCHOR_Y*z);
  ctx.save(); if(!b.built) ctx.globalAlpha=0.45+0.5*b.progress;
  if(img) ctx.drawImage(img,0,0,Assets.BLD_W,Assets.BLD_H,dx,dy,bw,bh); ctx.restore();
  if(b.hitFlash>0){ ctx.save(); ctx.globalAlpha=b.hitFlash*4; ctx.globalCompositeOperation="lighter";
    if(img)ctx.drawImage(img,0,0,Assets.BLD_W,Assets.BLD_H,dx,dy,bw,bh); ctx.restore(); }
  // team flag
  const fy=s.y-Assets.BLD_ANCHOR_Y*z - (B[b.kind].w*10)*z - 6;
  ctx.fillStyle=b.team==="blue"?"#5aa0ff":"#ff6a6a"; ctx.fillRect(Math.round(s.x),Math.round(fy),Math.round(7*z),Math.round(5*z));
  ctx.strokeStyle="#2a2436"; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(Math.round(s.x),Math.round(fy)); ctx.lineTo(Math.round(s.x),Math.round(fy+11*z)); ctx.stroke();
  if(b.sel){ ctx.strokeStyle="#7ce0a0"; ctx.lineWidth=2; ctx.strokeRect(dx+4,dy+bh*0.35,bw-8,bh*0.6); }
  if(b.built && b.hp<b.maxHp) bar(s.x,s.y+4,26*z,b.hp/b.maxHp, b.team==="blue"?"#6ad06a":"#e0685a");
  if(!b.built) bar(s.x,s.y+4,26*z,b.progress,"#e6c46a");
}
function drawUnit(u,z){ const w=tileWorld(u.col,u.row),s=w2s(w.x,w.y);
  if(s.x<-60||s.x>CW+60||s.y<-60||s.y>CH+90) return;
  if(u.sel){ ctx.strokeStyle=u.team==="blue"?"#7ce0a0":"#e0685a"; ctx.lineWidth=2; ctx.beginPath(); ctx.ellipse(s.x,s.y,11*z,5*z,0,0,7); ctx.stroke(); }
  const sheet=Assets.unit(u.cls,u.team); const dw=UNIT_W*z,dh=UNIT_H*z;
  const moving=(u.state==="move"||u.state==="attack_move"||u.state==="gather_move"||u.state==="deposit_move"||u.state==="build_move");
  const f = moving ? UNIT_IDLE+(Math.floor(u.anim*9)%UNIT_WALK) : Math.floor(u.anim*1.8)%UNIT_IDLE;
  const dx=Math.round(s.x-UNIT_ANCHOR_X*z), dy=Math.round(s.y-UNIT_ANCHOR_Y*z);
  if(sheet){ if(u.facing<0){ ctx.save(); ctx.translate(Math.round(s.x),0); ctx.scale(-1,1);
      ctx.drawImage(sheet,f*UNIT_W,0,UNIT_W,UNIT_H,Math.round(-UNIT_ANCHOR_X*z),dy,dw,dh); ctx.restore(); }
    else ctx.drawImage(sheet,f*UNIT_W,0,UNIT_W,UNIT_H,dx,dy,dw,dh);
    if(u.hitFlash>0){ ctx.save(); ctx.globalAlpha=Math.min(1,u.hitFlash*6); ctx.globalCompositeOperation="lighter";
      ctx.drawImage(sheet,f*UNIT_W,0,UNIT_W,UNIT_H,dx,dy,dw,dh); ctx.restore(); }
  } else { ctx.fillStyle=u.team==="blue"?"#3a6ad0":"#d04040"; ctx.beginPath(); ctx.ellipse(s.x,s.y-8*z,7*z,11*z,0,0,7); ctx.fill(); }
  if(u.hp<u.maxHp) bar(s.x,s.y-UNIT_H*z-2,15*z,u.hp/u.maxHp,u.team==="blue"?"#6ad06a":"#e0685a");
  if(u.carry&&u.carry.amt>0){ ctx.fillStyle="#e6c46a"; ctx.fillRect(Math.round(s.x+6*z),Math.round(s.y-UNIT_H*z),Math.round(4*z),Math.round(4*z)); }
}
function drawProjectile(p,z){ const s=w2s(p.x,p.y); ctx.save(); ctx.translate(s.x,s.y); ctx.rotate(p.a||0);
  ctx.fillStyle="#e9dcc0"; ctx.fillRect(-5*z,-1*z,10*z,2*z); ctx.fillStyle="#8a6a3a"; ctx.fillRect(4*z,-1*z,3*z,2*z); ctx.restore(); }
function drawEffect(e,z){
  if(e.t==="txt"){ const s=w2s(e.x,e.y); ctx.font=`bold ${Math.round(12*z)}px Trebuchet MS`;
    ctx.fillStyle=e.color; ctx.globalAlpha=Math.max(0,e.life/0.9); ctx.textAlign="center"; ctx.fillText(e.txt,s.x,s.y); ctx.globalAlpha=1; return; }
  if(e.t==="ring"){ const p=Math.max(0,Math.min(1,1-e.life/0.55)); const s=w2s(e.x,e.y);
    ctx.strokeStyle=hex(e.color,Math.max(0,e.life/0.55)); ctx.lineWidth=Math.max(1,3*z*(1-p));
    ctx.beginPath(); ctx.arc(s.x,s.y,(e.r0+(e.r1-e.r0)*p)*z,0,7); ctx.stroke(); return; }
  const s=w2s(e.x,e.y); ctx.fillStyle=e.color; ctx.globalAlpha=Math.max(0,e.life*2);
  ctx.fillRect(s.x,s.y,Math.max(1,2*z),Math.max(1,2*z)); ctx.globalAlpha=1;
}
function bar(cx,cy,w,frac,color){ w=Math.max(10,w); const h=Math.max(3,3*cam.zoom); const x=cx-w/2;
  ctx.fillStyle="rgba(0,0,0,.6)"; ctx.fillRect(x-1,cy-1,w+2,h+2); ctx.fillStyle="#241b30"; ctx.fillRect(x,cy,w,h);
  ctx.fillStyle=color; ctx.fillRect(x,cy,w*Math.max(0,Math.min(1,frac)),h); }
function drawGhost(hg){ const kind=placing.kind,w=B[kind].w; const bc=Math.round(hg.col-(w-1)/2),br=Math.round(hg.row-(w-1)/2);
  let ok=afford(B[kind].cost); for(let dc=0;dc<w;dc++)for(let dr=0;dr<w;dr++){ if(occupied(bc+dc,br+dr))ok=false;
    drawTileOutline(bc+dc,br+dr, ok?"rgba(120,224,160,.7)":"rgba(224,104,90,.7)"); }
  const cw=tileWorld(bc+(w-1)/2,br+(w-1)/2), s=w2s(cw.x,cw.y); const img=Assets.building(kind);
  if(img){ ctx.save(); ctx.globalAlpha=0.55; ctx.drawImage(img,0,0,Assets.BLD_W,Assets.BLD_H,
    Math.round(s.x-Assets.BLD_W/2*cam.zoom),Math.round(s.y-Assets.BLD_ANCHOR_Y*cam.zoom),Assets.BLD_W*cam.zoom,Assets.BLD_H*cam.zoom); ctx.restore(); } }

// ------------------------------------------------------------------ bake terrain
function bakeTerrain(){ bake=document.createElement("canvas"); bake.width=bakeW; bake.height=bakeH;
  const b=bake.getContext("2d"); b.imageSmoothingEnabled=false;
  for(let s=0;s<=MAP+MAP-2;s++)for(let col=Math.max(0,s-(MAP-1));col<=Math.min(MAP-1,s);col++){ const row=s-col;
    const i=cartToIso(col,row); const img=Assets.tile(grid[row][col])||Assets.tile("grass");
    if(img) b.drawImage(img,Math.round(worldOriginX+i.x-TILE_CX),Math.round(worldOriginY+i.y-TILE_CY)); } }

// ------------------------------------------------------------------ end
function endGame(win){ gameOver=true; Sfx.play(win?"win":"lose");
  const r=document.getElementById("result"); r.classList.remove("hidden");
  document.getElementById("result-title").textContent=win?"VICTORY":"DEFEAT";
  document.getElementById("result-title").className="load-title"+(win?"":" lose");
  document.getElementById("result-sub").textContent=win?"The Ember Crown holds. You survived the siege.":"The Keep has fallen.";
}

// ------------------------------------------------------------------ loop
let last=0;
function frame(t){ const dt=Math.min(0.05,(t-last)/1000||0); last=t;
  if(canvas.width!==(innerWidth||1280)||canvas.height!==(innerHeight||720)) resize();
  let ts=1; if(slowmo>0){ ts=0.45; slowmo-=dt; } if(hitStop>0){ ts=0.02; hitStop-=dt; }
  if(!paused) update(dt*ts); tickToast(dt); render(dt); hud(dt);
  requestAnimationFrame(frame); }

// ------------------------------------------------------------------ boot
function startSound(){ if(soundStarted)return; soundStarted=true;
  try{ Sfx.init(); Sfx.resume(); Music.start(Sfx.context()); }catch(e){} }
function boot(){ genMap();
  Assets.load((failed)=>{ scatterNodes(); setup(); bakeTerrain(); initFog();
    const keep=buildings.find(b=>b.kind==="keep"&&b.team==="blue"); if(keep) centerCam(keep);
    renderMinimap(); renderCmd(); hud(0);
    document.getElementById("loading").classList.add("hidden");
    document.getElementById("hud").classList.remove("hidden");
    document.getElementById("sound-btn").addEventListener("click",()=>{ const on=!Sfx.on;
      Sfx.setEnabled(on); Music.setEnabled(on); Voice.setEnabled(on);
      document.getElementById("sound-btn").textContent=on?"🔊":"🔇"; });
    requestAnimationFrame(frame);
    if(failed) console.warn("[Ashfall] "+failed+" assets missing (fallbacks in use).");
  }, (p,l)=>{ document.getElementById("load-fill").style.width=Math.round(p*100)+"%";
    document.getElementById("load-text").textContent="Forging the realm… "+l; });
}

// dev/verification hook (rAF pauses while tab hidden)
window.__ashfall={
  step(n,dt){ n=n||1; dt=dt||0.016; for(let i=0;i<n;i++){ update(dt); render(dt); hud(dt); } return "ok"; },
  res:()=>({...res,pop,maxPop}),
  aiInfo:()=>({res:{...RES.red}, pop:redPop(), maxPop:redMaxPop(), vills:redVills().length, mil:redMil().length,
    buildings:redBlds().map(b=>b.kind+(b.built?"":"*")), pushing:AI.pushing, attackTimer:Math.round(AI.attackTimer)}),
  counts:()=>({units:units.length,blue:units.filter(u=>u.team==="blue").length,red:units.filter(u=>u.team==="red").length,buildings:buildings.length,nodes:nodes.filter(n=>!n.dead).length}),
  selectVillagers(){ clearSel(); units.forEach(u=>{ if(u.team==="blue"&&U[u.cls].worker)u.sel=true; }); renderCmd(); },
  gatherNearest(kind){ const v=selVillagers(); const n=nearestNodeOf(kind, v[0]?v[0].col:20, v[0]?v[0].row:20);
    if(n) v.forEach(u=>{u.state="gather_move";u.target=n;u.gatherKind=n.res;}); return n?[n.col,n.row]:null; },
  place(kind,col,row){ const w=B[kind].w,bc=Math.round(col-(w-1)/2),br=Math.round(row-(w-1)/2);
    if(!afford(B[kind].cost))return "poor"; spend(B[kind].cost);
    const b=placeBuilding(kind,"blue",bc+(w-1)/2,br+(w-1)/2,false);
    selVillagers().forEach(u=>{u.state="build_move";u.target=b;}); return b.id; },
  train(kind){ const k=buildings.find(b=>b.built&&B[b.kind].trains&&B[b.kind].trains.includes(kind)); if(k){trainUnit(k,kind);return "queued";} return "no-building"; },
  spawnRed(cls,col,row){ const u=spawnUnit(cls||"spearman","red",col||24,row||22); u.state="attack_move"; const keep=buildings.find(b=>b.kind==="keep"); if(keep){u.tcol=keep.col;u.trow=keep.row;} return u.id; },
  addRes(){ res.food+=500;res.wood+=500;res.gold+=500; RES.red.food+=500;RES.red.wood+=500;RES.red.gold+=500; },
  hero:()=>{ const h=units.find(u=>u.team==="blue"&&u.hero); return h?{lvl:h.level,xp:Math.round(h.xp),hp:Math.round(h.hp),maxHp:h.maxHp,mana:Math.round(h.mana),dmg:h.dmg,cd:{q:+h.abil.q.toFixed(1),w:+h.abil.w.toFixed(1),e:+h.abil.e.toFixed(1)}}:null; },
  cast(k){ const h=units.find(u=>u.team==="blue"&&u.hero); if(h){ h.mana=100; castAbility(h,k); } return "cast "+k; },
  fog:()=>{ let v=0,ex=0; for(let r=0;r<MAP;r++)for(let c=0;c<MAP;c++){ if(fog[r][c]===2)v++; else if(fog[r][c]===1)ex++; } return {visible:v,explored:ex}; },
  music:()=>({intensity:+(Music.intensity||0).toFixed(2), heat:+combatHeat.toFixed(2)}),
  killRedKeep(){ const k=buildings.find(b=>b.team==="red"&&b.kind==="keep"); if(k)killEntity(k); return "boom"; },
  dumpUnits(team){ return units.filter(u=>!team||u.team===team).map(u=>({cls:u.cls,team:u.team,st:u.state,hp:Math.round(u.hp),col:+u.col.toFixed(1),row:+u.row.toFixed(1),tgt:u.target?(u.target.kind||u.target.kind2||u.target.res):null})); },
  dumpBuildings(){ return buildings.map(b=>({kind:b.kind,team:b.team,built:b.built,prog:+b.progress.toFixed(2),hp:Math.round(b.hp),q:b.queue.length})); },
  cam:()=>({...cam}), gameOver:()=>gameOver
};
boot();
})();
