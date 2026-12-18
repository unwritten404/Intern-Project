(() => {
  "use strict";

  // Game configuration: all levels are original, seeded maze layouts.
  const COLS = 21, ROWS = 15, TILE = 40;
  const WIDTH=COLS*TILE, HEIGHT=ROWS*TILE;
  const START = { x: 10, y: 7 };
  const DIRS = [{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}];
  const KEY_DIRS = {arrowup:DIRS[0],w:DIRS[0],arrowright:DIRS[1],d:DIRS[1],
                    arrowdown:DIRS[2],s:DIRS[2],arrowleft:DIRS[3],a:DIRS[3]};
  const HEROES = {
    clover: {name:"Pip", image:"assets/hero/clover.png", color:"#24d8b2"},
    ember: {name:"Bella", image:"assets/hero/ember.png", color:"#ff6570"},
    sunny: {name:"Minty", image:"assets/hero/sunny.png", color:"#ffcc52"},
    violet: {name:"Rainbow", image:"assets/hero/violet.png", color:"#b98aff"}
  };
  const WORLDS = {
    grass: {name:"Grass Grove",floor:"assets/grasstexture.png",wall:"assets/platform/grassRock.png",base:"#426b42",tint:"#153c2b"},
    ice: {name:"Ice Cavern",floor:"assets/iceTile.png",wall:"assets/platform/iceRock.png",base:"#6c9caf",tint:"#17495f"},
    volcano: {name:"Volcano Ridge",floor:"assets/volcanoTile.png",wall:"assets/platform/lavaRock.png",base:"#51403d",tint:"#70482d"}
  };
  const spiritImage = id => "assets/spirit/"+(id==="sapphire"?"saphire":id)+".webp";
  const villainImage = type => "assets/villains/"+({patrol:"evilClouds",chaser:"evilChaser",scout:"evilScout"}[type]||"evilClouds")+".webp";
  const COLORS = [
    {id:"emerald",name:"Fern",color:"#79e58a",dark:"#197447",symbol:"✿",image:"assets/base/emerald_grove.png",shrine:{x:1,y:1}},
    {id:"ruby",name:"Ember",color:"#ff8582",dark:"#a63e52",symbol:"◆",image:"assets/base/ruby_hearth.png",shrine:{x:19,y:1}},
    {id:"sapphire",name:"Dew",color:"#70d7ff",dark:"#2464b4",symbol:"●",image:"assets/base/sapphire_pool.png",shrine:{x:19,y:13}},
    {id:"sunbeam",name:"Glimmer",color:"#ffe17a",dark:"#a2681b",symbol:"★",image:"assets/base/sunbeam_altar.png",shrine:{x:1,y:13}}
  ];
  const LEVELS = [
    {name:"First crossing",seed:12391,count:3,bots:1,obstacles:13,par:85},
    {name:"Hidden passage",seed:48722,count:4,bots:2,obstacles:16,par:105},
    {name:"Winding circuit",seed:87230,count:4,bots:2,obstacles:19,par:110},
    {name:"Twisting trails",seed:90316,count:5,bots:3,obstacles:22,par:125},
    {name:"Echo labyrinth",seed:49863,count:6,bots:3,obstacles:24,par:145},
    {name:"The final lantern",seed:67217,count:6,bots:4,obstacles:26,par:150}
  ];
  const POWERS = {
    freeze:{name:"Freeze",symbol:"❄",color:"#bcecff"},
    guard:{name:"Guard",symbol:"◇",color:"#ffe48d"},
    sort:{name:"Sort",symbol:"↕",color:"#e9b7ff"}
  };
  const $ = id => document.getElementById(id);
  const read = (key, fallback) => {try {return localStorage.getItem(key) || fallback;} catch {return fallback;}};
  const write = (key,value) => {try { localStorage.setItem(key,String(value)); } catch {}};
  const hero = HEROES[read("iggleHero","clover")] || HEROES.clover;
  const startWorld = read("iggleWorld","grass");
  const difficulty = read("iggleDifficulty","normal");
  const easy = difficulty === "easy", hard = difficulty === "hard";
  const maxLives = easy ? 4 : hard ? 2 : 3;
  const query = new URLSearchParams(location.search);
  const sprint = query.get("mode")==="sprint";
  const runLevels = sprint ? [{...LEVELS[0],name:"Lantern sprint",count:3,bots:2,par:65}] : LEVELS;
  const scoreKey = "spiritTrailBest-" + (sprint ? "sprint" : "adventure") + "-" + difficulty;
  const canvas=$("game"), ctx=canvas.getContext("2d",{alpha:false});
  const lowPower=read("spiritGraphics","full")==="low";
  const reduceMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches||false;
  const routeGuide=read("spiritGuide","on")!=="off";
  const ratio=lowPower?1:Math.min(2,window.devicePixelRatio||1);
  canvas.width=WIDTH*ratio;canvas.height=HEIGHT*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  const terrain=document.createElement("canvas");
  terrain.width=WIDTH;terrain.height=HEIGHT;
  const tc=terrain.getContext("2d",{alpha:false});
  const pos = (x,y) => ({x,y});
  const same = (a,b) => a.x===b.x && a.y===b.y;
  const key = p => p.x + "," + p.y;
  const manhattan = (a,b) => Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
  const clamp = (n,a,b) => Math.min(b,Math.max(a,n));
  const center = p => ({x:(p.x+.5)*TILE,y:(p.y+.5)*TILE});
  const copy = p => ({x:p.x,y:p.y});
  const imgCache={},scaledSprites=new Map();
  let maze, world, level, player, spirits=[], chain=[], bots=[], pickups=[], trail=[];
  let stage=0, score=0, bestScore=Number(read(scoreKey,0))||0, lives=maxLives, elapsed=0;
  let hits=0, bestCombo=0, runCombo=0, dash=100, freeze=0, guard=0, invuln=0;
  let status="ready", lastTime=0, raf=0, motionLeft=0, pointerTarget=null, effects=[], medals=[], arrivals=[];
  let keys=new Set(), facing=1, message="", lastDashSound=-999;
  let pointerRoute=[], hudElapsed=0, savedBest=bestScore, stageStartScore=0, stageStartLives=maxLives, stageStartCombo=0;
  let particles=[], dashTrail=[], lastRender=0, celebration=null, lastDir=null, nextDir=null,turnUntil=0,pendingArrival=false;
  let hudWrites=0, renderedFrames=0;
  const isDashing=()=>keys.has(" ")||keys.has("shift");
  const clearRoute=()=>{pointerTarget=null;pointerRoute=[];};
  const clearInput=()=>{keys.clear();nextDir=null;clearRoute();document.querySelectorAll("[data-key]").forEach(el=>el.classList.remove("pressed"));};
  const setText=(id,value)=>{const el=$(id),str=String(value);if(el.textContent!==str){el.textContent=str;hudWrites++;}};
  function commitBest(){if(savedBest!==bestScore){write(scoreKey,bestScore);savedBest=bestScore;}}
  function targetTile(tile){
    if(status!=="playing"||!open(tile))return;
    keys.forEach(k=>{if(KEY_DIRS[k])keys.delete(k);});nextDir=null;clearRoute();
    document.querySelectorAll(".directions [data-key]").forEach(el=>el.classList.remove("pressed"));
    pointerRoute=path(player,tile);pointerTarget=pointerRoute.length?copy(tile):null;
  }
  const sound=window.SpiritAudio;
  const sfx=name=>sound?.effect(name);

  function randomSeed(seed) {
    return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  }
  function shuffle(arr,rng) {
    for(let i=arr.length-1;i>0;i--) { const j=Math.floor(rng()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
    return arr;
  }
  function open(p, grid=maze) {return p.x>=0 && p.y>=0 && p.x<COLS && p.y<ROWS && grid[p.y][p.x]===0;}
  function neighbors(p,grid=maze){return DIRS.map(d=>pos(p.x+d.x,p.y+d.y)).filter(n=>open(n,grid));}
  function flood(from,grid=maze) {
    const q=[from], visited=new Set([key(from)]);
    for(let i=0;i<q.length;i++) for(const n of neighbors(q[i],grid)) if(!visited.has(key(n))) {visited.add(key(n));q.push(n);}
    return q;
  }
  // Breadth-first search with numeric cells and bounded typed buffers.
  const pathParent=new Int16Array(COLS*ROWS), pathQueue=new Int16Array(COLS*ROWS);
  function path(from,to){
    if(!open(to)||same(from,to))return [];
    const start=from.y*COLS+from.x, goal=to.y*COLS+to.x;
    pathParent.fill(-1);pathParent[start]=start;pathQueue[0]=start;
    let head=0,tail=1;
    while(head<tail&&pathParent[goal]===-1){
      const cell=pathQueue[head++],x=cell%COLS,y=(cell/COLS)|0;
      for(const d of DIRS){
        const nx=x+d.x,ny=y+d.y;
        if(nx<0||ny<0||nx>=COLS||ny>=ROWS||maze[ny][nx])continue;
        const next=ny*COLS+nx;if(pathParent[next]!==-1)continue;
        pathParent[next]=cell;pathQueue[tail++]=next;
      }
    }
    if(pathParent[goal]===-1)return [];
    const result=[];
    for(let cell=goal;cell!==start;cell=pathParent[cell])result.push(pos(cell%COLS,(cell/COLS)|0));
    return result.reverse();
  }

  // Generate obstacle islands with looping paths; reject disconnected designs.
  function buildMaze(config) {
    const rng=randomSeed(config.seed);
    const grid=Array.from({length:ROWS},(_,y)=>Array.from({length:COLS},(_,x)=>
      x===0||y===0||x===COLS-1||y===ROWS-1 ? 1:0));
    let placed=0;
    for(let tries=0;tries<400 && placed<config.obstacles;tries++){
      const x=2+Math.floor(rng()*(COLS-5)), y=2+Math.floor(rng()*(ROWS-5));
      const horizontal=rng()<.55, len=2+Math.floor(rng()*3);
      const cells=Array.from({length:len},(_,i)=>pos(x+(horizontal?i:0),y+(horizontal?0:i)));
      if(cells.some(p=>p.x>=COLS-2||p.y>=ROWS-2||p.x===10||p.y===7||grid[p.y][p.x]||
        COLORS.some(c=>manhattan(c.shrine,p)<2))) continue;
      // Keep corridors open; avoid compressing all tiles into a solid block.
      const allowed=cells.every(p=>neighbors(p,grid).length>=2);
      if(!allowed) continue;
      cells.forEach(p=>grid[p.y][p.x]=1);
      const count=grid.flat().filter(t=>t===0).length;
      if(flood(START,grid).length!==count || count<155){cells.forEach(p=>grid[p.y][p.x]=0);continue;}
      placed++;
    }
    return grid;
  }

  function loadImage(src){
    if(imgCache[src]) return imgCache[src];
    const im=new Image();
    imgCache[src]=im;
    im.addEventListener("load",()=>{if(maze){if(world&&src===world.floor)renderTerrain();draw();}});
    im.src=src;
    return im;
  }
  function ready(im){return im && im.complete && im.naturalWidth>0;}
  function sprite(src,x,y,size){
    const im=imgCache[src];if(!ready(im))return false;
    const cacheKey=src+":"+size;let scaled=scaledSprites.get(cacheKey);
    if(!scaled){
      scaled=document.createElement("canvas");const px=Math.ceil(size*ratio);
      scaled.width=px;scaled.height=px;const g=scaled.getContext("2d");g.imageSmoothingEnabled=true;g.imageSmoothingQuality="high";
      g.drawImage(im,0,0,px,px);scaledSprites.set(cacheKey,scaled);
    }
    ctx.drawImage(scaled,x,y,size,size);return true;
  }
  Object.values(WORLDS).forEach(w=>loadImage(w.floor));
  Object.values(HEROES).forEach(h=>loadImage(h.image));
  loadImage("assets/bubble.webp");loadImage("assets/pop.webp");
  COLORS.forEach(c=>{loadImage(c.image);loadImage(spiritImage(c.id));});
  ["patrol","chaser","scout"].forEach(type=>loadImage(villainImage(type)));

  // Connected terrain geometry. Only the visual cap animates; the maze's
  // collision cells never move. Rounded outside corners blend adjacent tiles.
  const MATERIALS = {
    grass:{floor:"#56824d",floorGlaze:"#2b69343a",side:"#244f35",rim:"#6f9845",top:"#507d3b",light:"#a2cc62",shade:"#315d34",spark:"#f0ffd0"},
    ice:{floor:"#57869e",floorGlaze:"#2d658e75",side:"#315b85",rim:"#97d6ef",top:"#8abedc",light:"#ebfdff",shade:"#527fba",spark:"#ebffff"},
    volcano:{floor:"#514037",floorGlaze:"#402c3e40",side:"#342330",rim:"#b87755",top:"#705052",light:"#c88d70",shade:"#4b333e",spark:"#ffc177"}
  };
  let decorationFX=[];
  function themeKey(){return Object.keys(WORLDS).find(k=>WORLDS[k]===world)||"grass";}
  function isWall(x,y){return x>=0&&x<COLS&&y>=0&&y<ROWS&&maze[y][x]===1;}
  function wallShape(g,offset=0,inset=3,radius=9){
    g.beginPath();
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(isWall(x,y)){
      const n=isWall(x,y-1),s=isWall(x,y+1),w=isWall(x-1,y),e=isWall(x+1,y);
      const l=x*TILE+(w?0:inset),r=(x+1)*TILE-(e?0:inset);
      const t=y*TILE+(n?0:inset)+offset,b=(y+1)*TILE-(s?0:inset)+offset;
      g.roundRect(l,t,r-l,b-t,[!n&&!w?radius:0,!n&&!e?radius:0,!s&&!e?radius:0,!s&&!w?radius:0]);
    }
  }
  function fillEllipse(g,x,y,rx,ry,color){
    g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  function paintCrystal(g,x,y,size){
    g.save();g.translate(x,y);
    g.beginPath();g.moveTo(-size*.5,size*.3);g.lineTo(-size*.28,-size*.45);g.lineTo(0,-size);g.lineTo(size*.45,-size*.28);g.lineTo(size*.4,size*.32);g.closePath();
    const grad=g.createLinearGradient(-size,-size,size,size);
    grad.addColorStop(0,"#eaffff");grad.addColorStop(.42,"#addbf9");grad.addColorStop(1,"#4c86bd");
    g.fillStyle=grad;g.fill();g.strokeStyle="#f4feffb0";g.lineWidth=.8;g.stroke();
    g.beginPath();g.moveTo(0,-size);g.lineTo(0,size*.3);g.stroke();g.restore();
  }
  function renderTerrain(){
    if(!maze||!world)return;
    const type=themeKey(),m=MATERIALS[type],rng=randomSeed(level.seed+9823);
    decorationFX=[];
    // A quiet, unbroken floor surface lets the small plush faces read clearly.
    tc.fillStyle=m.floor;tc.fillRect(0,0,terrain.width,terrain.height);
    const floor=imgCache[world.floor];
    if(ready(floor)){
      tc.save();tc.globalAlpha=type==="grass"?.11:type==="ice"?.24:.25;
      tc.imageSmoothingEnabled=true;tc.imageSmoothingQuality="high";
      tc.drawImage(floor,0,0,terrain.width,terrain.height);tc.restore();
    }
    const floorLight=tc.createRadialGradient(terrain.width*.45,terrain.height*.38,45,terrain.width*.5,terrain.height*.5,500);
    floorLight.addColorStop(0,"#f6ffdf0a");floorLight.addColorStop(.55,"#10252800");floorLight.addColorStop(1,"#0a202d45");
    tc.fillStyle=floorLight;tc.fillRect(0,0,terrain.width,terrain.height);
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(!isWall(x,y)){
      const px=x*TILE,py=y*TILE;
      // A restrained inset border defines walkable tiles without overwhelming sprites.
      tc.strokeStyle=type==="ice"?"#ecfcff20":type==="grass"?"#c9ec951c":"#ffd1a31b";
      tc.lineWidth=.65;tc.strokeRect(px+1,py+1,TILE-2,TILE-2);
      if(rng()<.6)fillEllipse(tc,px+5+rng()*30,py+5+rng()*30,1+rng(),.7+rng()*.7,m.spark+"35");
      if(type==="grass"&&rng()<.16){
        const gx=px+8+rng()*24,gy=py+8+rng()*24;
        tc.strokeStyle="#b5d47740";tc.lineWidth=1;
        tc.beginPath();tc.moveTo(gx,gy+3);tc.quadraticCurveTo(gx-1,gy,gx-3,gy-2);tc.moveTo(gx,gy+3);tc.quadraticCurveTo(gx+1,gy,gx+3,gy-3);tc.stroke();
      }
    }
    // Wide, continuous platform silhouette: soft shadow, raised side and lip.
    tc.save();tc.shadowColor="#091d2b85";tc.shadowBlur=6;tc.shadowOffsetY=3;
    wallShape(tc,4,3,10);tc.fillStyle=m.side;tc.fill();tc.restore();
    wallShape(tc,2,3,10);tc.fillStyle=m.side;tc.fill();
    wallShape(tc,-1,3,10);tc.fillStyle=m.rim;tc.fill();
    wallShape(tc,-4,4,9);tc.fillStyle=m.top;tc.fill();
    // Material detail is clipped to the joined top surface.
    tc.save();wallShape(tc,-4,4,9);tc.clip();
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(isWall(x,y)){
      const px=x*TILE,py=y*TILE-4,cx=px+20,cy=py+19;
      const g=tc.createRadialGradient(cx-6,cy-8,2,cx,cy,28);
      g.addColorStop(0,m.light+"b0");g.addColorStop(.55,m.light+"29");g.addColorStop(1,m.shade+"60");
      tc.fillStyle=g;tc.fillRect(px,py,TILE,TILE);
      if(type==="grass"){
        // Soft moss clusters and tiny buds, not separate square blocks.
        for(let j=0;j<9;j++){
          const a=px+4+rng()*32,b=py+4+rng()*32;
          fillEllipse(tc,a+1,b+1,3.7+rng()*3,2.4+rng()*2,"#234d2c55");
          fillEllipse(tc,a,b,3+rng()*2.5,2+rng()*1.9,j%2?"#8db7517e":"#6da655a0");
        }
        if(rng()<.19){
          const a=cx-8+rng()*16,b=cy-9+rng()*18;
          for(let j=0;j<5;j++){let theta=j*Math.PI*2/5;fillEllipse(tc,a+Math.cos(theta)*2.5,b+Math.sin(theta)*2.5,2.3,2.3,"#fff3c7");}
          fillEllipse(tc,a,b,1.5,1.5,"#f4b14e");
        }
        if(rng()<.32)decorationFX.push({x:cx+rng()*8-4,y:cy+rng()*8-4,phase:rng()*7,type:"leaf"});
      }else if(type==="ice"){
        // Broad diagonal reflections, softly rounded ice, occasional crystals.
        const offset=rng()*8;tc.fillStyle="#e9fcff32";tc.beginPath();tc.moveTo(px+1,py+13+offset);tc.lineTo(px+15+offset,py);tc.lineTo(px+22+offset,py);tc.lineTo(px+1,py+22+offset);tc.closePath();tc.fill();
        tc.strokeStyle="#e5fcff62";tc.lineWidth=1.15;tc.beginPath();tc.moveTo(px+7,py+33);tc.lineTo(px+31,py+7);tc.stroke();
        if(rng()<.19){paintCrystal(tc,cx-5,cy+4,8);paintCrystal(tc,cx+5,cy+5,5);}
        if(rng()<.34)decorationFX.push({x:cx,y:cy,phase:rng()*7,type:"glint"});
      }else{
        // Dark rounded basalt with glowing veins.
        tc.strokeStyle="#402c346e";tc.lineWidth=2;tc.beginPath();
        const v=rng()*8-4;tc.moveTo(px+1,py+16+v);tc.lineTo(px+9,py+20-v);tc.lineTo(px+15,py+14+v);tc.lineTo(px+22,py+19-v);tc.lineTo(px+39,py+13+v);tc.stroke();
        tc.strokeStyle="#f3a05b8d";tc.lineWidth=1;tc.beginPath();tc.moveTo(px+6,py+29-v);tc.lineTo(px+16,py+24+v);tc.lineTo(px+19,py+19);tc.lineTo(px+30,py+28-v);tc.lineTo(px+39,py+24+v);tc.stroke();
        if(rng()<.5)decorationFX.push({x:cx,y:cy+5,phase:rng()*7,type:"ember"});
      }
    }
    tc.restore();
    // Only the exposed edges are outlined; no grid seams across platforms.
    tc.lineCap="round";tc.lineWidth=1.75;
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(isWall(x,y)){
      const px=x*TILE,py=y*TILE-4;
      tc.strokeStyle=m.light+"b0";tc.beginPath();
      if(!isWall(x,y-1)){tc.moveTo(px+12,py+5);tc.lineTo(px+28,py+5);}
      if(!isWall(x-1,y)){tc.moveTo(px+5,py+12);tc.lineTo(px+5,py+23);}
      tc.stroke();tc.strokeStyle=m.shade+"c0";tc.beginPath();
      if(!isWall(x,y+1)){tc.moveTo(px+11,py+35);tc.lineTo(px+29,py+35);}
      if(!isWall(x+1,y)){tc.moveTo(px+35,py+13);tc.lineTo(px+35,py+28);}
      tc.stroke();
    }
    const c=center(START);
    tc.strokeStyle="#e9ffd03d";tc.lineWidth=1.5;tc.beginPath();tc.arc(c.x,c.y,15,0,Math.PI*2);tc.stroke();
  }
  function drawAmbience(now){
    // Gentle platform animation: moss motes, icy sparkle and breathing ember glow.
    if(reduceMotion)return;
    for(let i=0;i<decorationFX.length;i+=(lowPower?4:1)){const d=decorationFX[i];
      const phase=now/1200+d.phase, pulse=(Math.sin(phase*1.6)+1)*.5;
      ctx.save();
      if(d.type==="leaf"){
        ctx.globalAlpha=.18+pulse*.55;
        ctx.translate(d.x+Math.sin(phase)*3,d.y+Math.cos(phase*.83)*2);
        ctx.rotate(Math.sin(phase)*.8);
        fillEllipse(ctx,0,0,2.7,1.1,"#e0f2a6");
      }else if(d.type==="glint"){
        ctx.globalAlpha=Math.pow(pulse,3)*.85; const size=2+pulse*4;
        ctx.strokeStyle="#e9ffff";ctx.lineWidth=1.25;ctx.beginPath();
        ctx.moveTo(d.x-size,d.y);ctx.lineTo(d.x+size,d.y);
        ctx.moveTo(d.x,d.y-size);ctx.lineTo(d.x,d.y+size);ctx.stroke();
      }else{
        ctx.globalAlpha=.12+pulse*.4;
        circle(d.x,d.y,5+pulse*3,"#ffbc6b22");circle(d.x,d.y,2+pulse,"#ffd59440");
        circle(d.x+Math.sin(phase)*2,d.y-pulse*4,1.1,"#ffcd86");
      }
      ctx.restore();
    }
  }

  function placeEntities(){
    const rng=randomSeed(level.seed+777);
    const blocked=new Set([key(START),...COLORS.map(c=>key(c.shrine))]);
    const free=flood(START).filter(p=>!blocked.has(key(p))&&manhattan(p,START)>2);
    const take=(p)=>{blocked.add(key(p));return copy(p);};
    spirits=[];
    // Each color spawns in a group, on the opposite half to its shrine.
    COLORS.forEach((c,ci)=>{
      const target=COLORS[(ci+2)%4].shrine;
      const candidates=shuffle(free.filter(p=>!blocked.has(key(p))&&manhattan(p,target)<10),rng);
      const anchor=candidates[0] || free.find(p=>!blocked.has(key(p)));
      const cluster=flood(anchor).filter(p=>!blocked.has(key(p))&&manhattan(p,START)>2);
      // BFS keeps each cluster close together even around obstacles.
      for(let i=0;i<level.count;i++){
        const p=cluster[i];
        if(!p)throw Error("Cannot place spirit");
        take(p);
        spirits.push({id:ci*100+i,color:ci,...p,state:"bubble",lag:0,motion:null,credited:false});
      }
    });
    bots=[];
    const outer=shuffle(free.filter(p=>!blocked.has(key(p))&&manhattan(p,START)>=7),rng);
    for(let i=0;i<level.bots;i++){
      const p=outer.find(p=>!blocked.has(key(p))&&bots.every(b=>manhattan(b,p)>=4)) || outer.find(p=>!blocked.has(key(p)));
      take(p); bots.push({...p,type:i===0?"patrol":i%2===0?"scout":"chaser",motion:null,timer:1000+i*180,target:null});
    }
    pickups=[];
    Object.keys(POWERS).forEach((type,i)=>{
      const opts=shuffle(free.filter(p=>!blocked.has(key(p))&&manhattan(p,START)>3),rng);
      const p=opts[0];if(p){take(p);pickups.push({...p,type,active:true});}
    });
  }

  function startRun(){
    stage=0;score=0;lives=maxLives;runCombo=0;medals=[];
    loadStage();
  }
  function loadStage(){
    level=runLevels[stage];stageStartScore=score;stageStartLives=lives;stageStartCombo=runCombo;
    const worldIds=Object.keys(WORLDS), w=Math.max(0,worldIds.indexOf(startWorld));
    world=WORLDS[worldIds[(w+stage)%worldIds.length]];
    document.body?.setAttribute("data-world",worldIds[(w+stage)%worldIds.length]);
    maze=buildMaze(level); renderTerrain();
    player={...START,motion:null}; chain=[]; trail=[copy(START)];
    elapsed=0; hits=0;bestCombo=0; dash=100;freeze=0;guard=0;invuln=1.3;
    motionLeft=0;pendingArrival=false;clearInput();effects=[];arrivals=[];particles=[];dashTrail=[];facing=1;lastDir=null;lastDashSound=-999;celebration=null;hudElapsed=0;
    placeEntities();
    message="Pop bubbles and match their shrine.";
    status="ready";
    $("heroIcon").src=hero.image;$("heroLabel").textContent=hero.name;
    $("worldLabel").textContent=world.name+" · "+(sprint?"Sprint":`Stage ${stage+1} of ${runLevels.length}`);
    $("stageName").textContent=level.name;
    $("timeLabel").textContent=sprint?"TIME LEFT":"TIME";
    $("stageDots").replaceChildren(...runLevels.map((_,i)=>{
      const el=document.createElement("span");el.className="stage-dot"+(i<stage?" done":i===stage?" current":"");return el;
    }));
    updateHud();draw();showOverlay("ready",sprint?"Race the clock!":`Stage ${stage+1}: ${level.name}`,
      sprint?"Rescue as many spirits as possible in 90 seconds. Complete all 12 to finish early.":`Free ${spirits.length} spirits, match the four shrines and watch out for Bramble plushies.`,
      "✦","Start rescue");
  }
  function resume(){
    clearInput();lastTime=0;lastRender=0;status="playing";$("gameOverlay").hidden=true;$("pauseBtn").disabled=false;$("pauseBtn").textContent="Ⅱ Pause";
    sound?.playMusic(themeKey());canvas.focus?.({preventScroll:true});
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  }
  function showOverlay(type,title,description,emblem,button){
    status=type;clearInput();cancelAnimationFrame(raf);commitBest();
    sound?.pauseMusic();
    $("resultEyebrow").textContent=type==="ready"?"RESCUE MISSION":type==="paused"?"TAKE A BREATHER":type==="lost"?"TRY AGAIN":"RESCUE REPORT";
    $("resultTitle").textContent=title;$("resultText").textContent=description;$("resultEmblem").textContent=emblem;
    $("playAgain").textContent=button;$("gameOverlay").hidden=false;
    $("readyGuide").hidden=type!=="ready";$("restartBtn").hidden=type!=="paused";
    $("playAgain").focus?.({preventScroll:true});
    $("pauseBtn").textContent=type==="paused"?"▶ Resume":"Ⅱ Pause";
    $("pauseBtn").disabled=type!=="paused";
  }
  function togglePause(){
    if(status==="playing")showOverlay("paused","Paused","Your chain and power-ups are safe while the game is paused.","Ⅱ","Resume");
    else if(status==="paused")resume();
  }
  $("playAgain").addEventListener("click",()=>{
    if(status==="ready"||status==="paused"){sound?.warmup();if(status==="ready")sfx("start");else sfx("button");resume();}
    else if(status==="stageWon"){stage++; lives=Math.min(maxLives,lives+1);loadStage();sfx("start");resume();}
    else startRun();
  });
  $("pauseBtn").addEventListener("click",()=>{sfx("button");togglePause();});
  $("restartBtn").addEventListener("click",()=>{
    if(status!=="paused")return;
    score=stageStartScore;lives=stageStartLives;runCombo=stageStartCombo;loadStage();
  });
  // Keep keyboard navigation within the visible dialog.
  $("gameOverlay").addEventListener("keydown",e=>{
    if(e.key!=="Tab")return;
    const controls=[...$("gameOverlay").querySelectorAll("a,button:not([hidden])")];
    const first=controls[0],last=controls.at(-1);
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
  });
  function refreshAudioControls(){
    if(!sound)return;const settings=sound.settings();
    $("musicToggle").textContent=settings.musicEnabled?"♪ Music on":"♪ Music off";
    $("musicToggle").setAttribute("aria-pressed",String(settings.musicEnabled));
    $("sfxToggle").textContent=settings.effectsEnabled?"◉ SFX on":"◉ SFX off";
    $("sfxToggle").setAttribute("aria-pressed",String(settings.effectsEnabled));
  }
  $("musicToggle").addEventListener("click",()=>{if(!sound)return;sound.setMusic(!sound.settings().musicEnabled);refreshAudioControls();});
  $("sfxToggle").addEventListener("click",()=>{if(!sound)return;sound.setEffects(!sound.settings().effectsEnabled);sfx("button");refreshAudioControls();});
  refreshAudioControls();

  function gain(n){score+=n;if(score>bestScore)bestScore=score;}
  function inform(text){message=text;setText("statusMessage",text);}
  function burst(p,text,color="#fff6b2"){
    const c=center(p);effects.push({x:c.x,y:c.y,text,color,age:0,duration:.95,rays:lowPower?5:10,phase:(c.x+c.y)*.03});
    if(effects.length>16)effects.shift();
    if(!reduceMotion)for(let i=0;i<(lowPower?4:14);i++){
      const angle=Math.random()*Math.PI*2,speed=28+Math.random()*80;
      particles.push({x:c.x,y:c.y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-35,life:.45+Math.random()*.35,max:.8,color,size:1+Math.random()*2.4});
    }
    if(particles.length>180)particles.splice(0,particles.length-180);
  }
  function animate(entity,points,duration){
    entity.motion={points:points.map(copy),elapsed:0,duration};
  }
  function rendered(entity){
    const m=entity.motion;if(!m)return entity;
    const raw=clamp(m.elapsed/m.duration,0,1);let progress=raw*(m.points.length-1);
    const i=Math.min(Math.floor(progress),m.points.length-2), t=progress-i;
    if(i<0)return entity;
    const a=m.points[i],b=m.points[i+1];return pos(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
  }
  function collect(){
    for(const s of spirits)if(s.state==="bubble"&&same(s,player)){
      s.state="chain";s.lag=0;s.motion=null;chain.push(s);
      // A recovered bubble cannot be repeatedly farmed for points.
      if(!s.credited){gain(10);s.credited=true;}
      burst(s,"POP!",COLORS[s.color].color);sfx("bubble_pop");
      inform(`${COLORS[s.color].name} joined your chain!`);
    }
  }
  function advanceChain(duration){
    // The chain follows exact breadcrumb positions, not enemy pathfinding.
    // New followers wait at the pickup spot until the rest of the line passes.
    // Gaps close along the actual path after a partial delivery.
    chain.forEach((s,i)=>{
      const from=copy(s); const desired=i+1;
      const oldLag=s.lag;
      s.lag=clamp(oldLag+Math.sign(desired-oldLag),0,trail.length-1);
      const end=trail[s.lag];
      const points=[from];
      const priorIndex=Math.min(oldLag+1,trail.length-1);
      for(let j=priorIndex-1;j>=s.lag;j--) if(!same(points.at(-1),trail[j]))points.push(trail[j]);
      s.x=end.x;s.y=end.y;
      if(points.length>1)animate(s,points,duration);else s.motion=null;
    });
  }
  function deliver(){
    const ci=COLORS.findIndex(c=>same(c.shrine,player));
    if(ci<0||!chain.some(s=>s.color===ci))return;
    let run=0, bonus=0, delivered=0, longest=0;
    for(const s of chain){
      if(s.color===ci){run++;longest=Math.max(longest,run);bonus+=100*run;delivered++;
        arrivals.push({from:center(rendered(s)),to:center(player),color:s.color,age:-Math.min(.3,(delivered-1)*.035),duration:.48});
        s.state="home";s.motion=null;}
      else run=0;
    }
    chain=chain.filter(s=>s.state==="chain");
    bestCombo=Math.max(bestCombo,longest);runCombo=Math.max(runCombo,longest);
    gain(bonus);
    burst(player,longest>1?`${longest}× COMBO  +${bonus}`:`+${bonus}`,COLORS[ci].color);
    sfx(longest>1?"combo":"deliver");inform(`${delivered} ${COLORS[ci].name} home! +${bonus} points`);
    if(spirits.every(s=>s.state==="home"))completeStage();
  }
  function powerUp(){
    for(const p of pickups)if(p.active&&same(p,player)){
      p.active=false;gain(30);sfx(p.type);
      if(p.type==="freeze"){freeze=8;inform("Freeze! Brambles stop for 8 seconds.");}
      if(p.type==="guard"){guard=10;inform("Guard! Your whole chain is protected.");}
      if(p.type==="sort"){
        // A magical reorder swaps spirits into the existing trail slots.
        const slots=chain.map(s=>({x:s.x,y:s.y,lag:s.lag}));
        chain.sort((a,b)=>a.color-b.color);
        chain.forEach((s,i)=>{Object.assign(s,slots[i]);s.motion=null;});
        inform("Chain sorted! Deliver matching groups for combos.");
      }
      burst(p,POWERS[p.type].name.toUpperCase(),POWERS[p.type].color);
    }
  }
  function releaseFrom(index,at){
    const dropped=chain.splice(index);
    // Re-bubble cut followers in nearby empty, reachable tiles.
    const occupied=new Set([key(player),...COLORS.map(c=>key(c.shrine)),...bots.map(key),
      ...spirits.filter(s=>s.state==="bubble").map(key),...chain.map(key),
      ...pickups.filter(p=>p.active).map(key)]);
    const free=flood(at).filter(p=>!occupied.has(key(p)));
    dropped.forEach((s,i)=>{
      const p=free[i]||s;Object.assign(s,{x:p.x,y:p.y,state:"bubble",lag:0,motion:null});
    });
    if(dropped.length){
      burst(at,`-${dropped.length} CHAIN`,"#ffb39d");inform(`${dropped.length} spirits re-trapped! Rescue them again.`);sfx("chain_cut");
    }
  }
  function hit(b){
    if(guard>0||invuln>0||freeze>0)return;
    lives--;hits++;canvas.classList.remove("shake");void canvas.offsetWidth;canvas.classList.add("shake");invuln=2.5;releaseFrom(0,player);
    burst(player,"OUCH!","#ffb39d");sfx("hit");
    if(lives<=0){finishRun(false,"Out of hearts");return;}
    player={...START,motion:null};trail=[copy(START)];clearRoute();motionLeft=0;pendingArrival=false;
    // Give the player a fair opening after respawning.
    bots.forEach((bot,i)=>{
      if(manhattan(bot,START)<5){
        const safe=flood(START).filter(p=>manhattan(p,START)>8&&!bots.some(other=>other!==bot&&same(other,p))&&!spirits.some(s=>s.state==="bubble"&&same(s,p)));
        if(safe.length)Object.assign(bot,safe[(i*13)%safe.length],{motion:null});
      }
    });
    inform("One heart lost. Brief protection is active!");
  }
  function collisions(){
    if(status!=="playing"||guard>0||freeze>0||invuln>0)return;
    for(const bot of bots){
      if(!pendingArrival&&same(bot,player)){hit(bot);return;}
      const i=chain.findIndex(s=>same(s,bot));
      if(i>=0){releaseFrom(i,bot);invuln=.85;return;}
    }
  }

  function stepPlayer(dir,useDash){
    if(!dir)return false;
    const next=pos(player.x+dir.x,player.y+dir.y);if(!open(next))return false;
    const duration=useDash?70:132, prev=copy(player);
    if(dir.x)facing=dir.x;lastDir=dir;
    player.x=next.x;player.y=next.y;animate(player,[prev,next],duration);
    motionLeft=duration;
    if(useDash&&!reduceMotion){const c=center(prev);dashTrail.push({x:c.x,y:c.y,age:0});if(dashTrail.length>8)dashTrail.shift();}
    trail.unshift(copy(player));if(trail.length>100)trail.pop();
    advanceChain(duration);
    pendingArrival=true;
    if(useDash){dash=Math.max(0,dash-4.5);if(elapsed-lastDashSound>.45){sfx("dash");lastDashSound=elapsed;}}
    return true;
  }
  function arrivePlayer(){
    if(!pendingArrival)return;
    pendingArrival=false;
    powerUp();collect();collisions();
    if(status==="playing")deliver();
    if(pointerTarget&&same(player,pointerTarget))clearRoute();
    updateHud();
  }
  function movePlayer(){
    let direction=null;
    // Buffer a single turn, including quick taps made just before arriving at a junction.
    if(nextDir&&elapsed>turnUntil)nextDir=null;
    if(nextDir&&open(pos(player.x+nextDir.x,player.y+nextDir.y))){direction=nextDir;nextDir=null;}
    if(!direction)for(const k of Array.from(keys).reverse())if(KEY_DIRS[k]){
      const d=KEY_DIRS[k];if(open(pos(player.x+d.x,player.y+d.y))){direction=d;break;}
    }
    if(!direction&&pointerTarget){
      if(same(player,pointerTarget))clearRoute();
      else{
        if(!pointerRoute.length||manhattan(player,pointerRoute[0])!==1)pointerRoute=path(player,pointerTarget);
        const p=pointerRoute.shift();if(p)direction=pos(p.x-player.x,p.y-player.y);else clearRoute();
      }
    }
    return stepPlayer(direction,isDashing()&&dash>=4.5);
  }
  function moveBot(bot){
    const choices=neighbors(bot);
    let target=bot.target;
    const chasing=bot.type!=="patrol"&&manhattan(bot,player)<(bot.type==="scout"?8:6);
    if(chasing)target=player;
    else if(!target||same(bot,target)){
      const waypoints=COLORS.map(c=>c.shrine).filter(p=>!same(bot,p));
      target=waypoints[Math.floor(Math.random()*waypoints.length)];
      bot.target=target;
    }
    const route=path(bot,target);
    const next=route[0]||choices[Math.floor(Math.random()*choices.length)];
    if(next){
      const prev=copy(bot);bot.x=next.x;bot.y=next.y;
      animate(bot,[prev,next],botDelay(bot)*.94);
      collisions();
    }
  }
  function botDelay(bot){return Math.max(185,(easy?720:hard?360:490)-stage*27-(bot.type==="scout"?65:0));}

  function completeStage(){
    const timeBonus=Math.max(0,Math.round((level.par-elapsed)*5)), lifeBonus=lives*75;
    gain(timeBonus+lifeBonus);
    let medal;
    if(elapsed<=level.par&&hits===0&&bestCombo>=Math.min(3,level.count))medal="Platinum";
    else if(elapsed<=level.par*1.4&&bestCombo>=2)medal="Gold";
    else if(bestCombo>=2||hits===0)medal="Silver";
    else medal="Bronze";
    medals.push(medal);sfx("win");
    const summary=`${medal} medal · ${clock(elapsed)} · ${bestCombo}× best combo · +${timeBonus+lifeBonus} stage bonus. Total score: ${score.toLocaleString()}.`;
    updateHud();
    const end=()=>{if(stage===runLevels.length-1)showOverlay("won",sprint?"Sprint complete!":"Every spirit is home!",summary,"🏆","Play again");
      else showOverlay("stageWon",`Stage ${stage+1} complete!`,summary,"✦","Next stage");};
    // Leave a moment for the final rescue flight and celebration.
    if(query.has("test")||reduceMotion){draw();end();}
    else{status="celebrating";clearInput();$("pauseBtn").disabled=true;celebration={remaining:.9,end};burst(player,"ALL HOME!", "#fff3a8");}
  }
  function finishRun(won,title){
    sfx(won?"win":"lose");updateHud();draw();
    const saved=spirits.filter(s=>s.state==="home").length;
    showOverlay(won?"won":"lost",title,`${saved}/${spirits.length} spirits rescued this stage. Final score: ${score.toLocaleString()} · Best combo: ${runCombo}×.`,won?"✦":"♡","Try again");
  }

  function clock(seconds){const s=Math.max(0,Math.floor(seconds));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
  function updateHud(){
    const counts=[0,0,0,0], held=[0,0,0,0];
    for(const s of spirits){if(s.state==="home")counts[s.color]++;else if(s.state==="chain")held[s.color]++;}
    const rescued=counts.reduce((a,b)=>a+b,0);
    setText("score",score.toLocaleString());setText("spiritCount",rescued+"/"+spirits.length);
    const percent=Math.round(rescued/Math.max(1,spirits.length)*100)+"%";
    if($("rescueFill").style.width!==percent)$("rescueFill").style.width=percent;
    setText("lives","♥".repeat(Math.max(0,lives))+"♡".repeat(Math.max(0,maxLives-lives)));
    if($("lives").dataset.lives!==String(lives)){$("lives").dataset.lives=String(lives);$("lives").setAttribute("aria-label",lives+" hearts remaining");}
    setText("clock",sprint?clock(Math.ceil(90-elapsed)):clock(elapsed));
    setText("chainCount",chain.length);
    const order=chain.map(s=>s.id).join(",");
    if($("chainList").dataset.order!==order){
      $("chainList").dataset.order=order;
      if(!chain.length){
        const mark=document.createElement("span");mark.className="chain-empty";mark.textContent="Empty";$("chainList").replaceChildren(mark);
      }else $("chainList").replaceChildren(...chain.map(s=>{
        const c=COLORS[s.color],mark=document.createElement("span");
        mark.className="chain-chip";mark.style.setProperty("--spirit",c.color);mark.title=c.name;
        const portrait=document.createElement("img");portrait.src=spiritImage(c.id);portrait.alt=c.name;
        const symbol=document.createElement("small");symbol.className="shape-dot";symbol.textContent=c.symbol;symbol.setAttribute("aria-hidden","true");
        mark.append(portrait,symbol);return mark;
      }));
    }
    setText("chainNote",chain.length?"Match colors together for bigger combos.":"Pop bubbles to grow your chain.");
    // Update shrine buttons only when deliveries / chain contents change.
    const sig=counts.join(",")+"/"+held.join(",")+"/"+level.count;
    if($("shrineList").dataset.sig!==sig){
      $("shrineList").dataset.sig=sig;
      $("shrineList").replaceChildren(...COLORS.map((c,ci)=>{
        const row=document.createElement("button");row.type="button";row.className="shrine-item"+(held[ci]?" has-chain":"");
        row.style.setProperty("--shrine",c.color);row.disabled=counts[ci]===level.count;
        row.setAttribute("aria-label",`Go to ${c.name} shrine, ${counts[ci]} of ${level.count} rescued, ${held[ci]} in chain`);
        const im=document.createElement("img");im.src=c.image;im.alt="";
        const title=document.createElement("span");title.textContent=c.symbol+" "+c.name;title.style.color=c.color;
        const num=document.createElement("b");num.textContent=counts[ci]+"/"+level.count+(held[ci]?" · +"+held[ci]:"");
        row.append(im,title,num);row.addEventListener("click",()=>{targetTile(c.shrine);if(status==="playing")canvas.focus?.({preventScroll:true});});return row;
      }));
    }
    const energy=Math.round(dash);setText("dashLabel",energy+"%");
    if($("dashTrack").dataset.energy!==String(energy)){
      $("dashTrack").dataset.energy=String(energy);$("dashFill").style.transform="scaleX("+energy/100+")";$("dashTrack").setAttribute("aria-valuenow",energy);
    }
    const powers=[];if(freeze>0)powers.push("❄ Freeze "+Math.ceil(freeze)+"s");if(guard>0)powers.push("◇ Guard "+Math.ceil(guard)+"s");
    setText("powerStatus",powers.join(" · ")||(energy<5?"Dash depleted — release to recharge":"No active power-up"));
    setText("comboRecord",runCombo?runCombo+"×":"—");setText("highScore",bestScore.toLocaleString());setText("statusMessage",message);
  }

  // Canvas rendering: original plush spirits, sprite hero, shrine art,
  // four distinct shapes for color-independent recognition, and arcade FX.
  function circle(x,y,r,fill,stroke=null,width=1){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
  }
  function label(text,x,y,size,color,stroke=null){
    ctx.font=`900 ${size}px "Trebuchet MS", sans-serif`;ctx.textAlign="center";ctx.textBaseline="middle";
    if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.strokeText(text,x,y);}
    ctx.fillStyle=color;ctx.fillText(text,x,y);
  }
  function shapeMark(ci,x,y,r,color){
    ctx.save();ctx.translate(x,y);ctx.fillStyle=color;ctx.strokeStyle=color;
    if(ci===0){for(let k=0;k<5;k++){const a=k*Math.PI*2/5;circle(Math.cos(a)*r*.55,Math.sin(a)*r*.55,r*.43,color);}}
    if(ci===1){ctx.beginPath();ctx.moveTo(0,-r);ctx.lineTo(r,0);ctx.lineTo(0,r);ctx.lineTo(-r,0);ctx.closePath();ctx.fill();}
    if(ci===2)circle(0,0,r*.74,color);
    if(ci===3){ctx.beginPath();for(let k=0;k<10;k++){const a=k*Math.PI/5-Math.PI/2,rr=k%2?r*.45:r;const px=Math.cos(a)*rr,py=Math.sin(a)*rr;if(k)ctx.lineTo(px,py);else ctx.moveTo(px,py);}ctx.closePath();ctx.fill();}
    ctx.restore();
  }
  function shadow(x,y,r=12){ctx.fillStyle="#081b2866";ctx.beginPath();ctx.ellipse(x,y+13,r,4,0,0,Math.PI*2);ctx.fill();}
  function drawShrines(now){
    COLORS.forEach((c,ci)=>{
      const p=center(c.shrine), remaining=spirits.filter(s=>s.color===ci&&s.state!=="home").length;
      ctx.save();
      ctx.globalAlpha=remaining?1:.5;
      circle(p.x,p.y,18,c.dark+"70",c.color,2.2);
      if(remaining&&chain.some(s=>s.color===ci)){const pulse=reduceMotion?.65:.5+.5*Math.sin(now/220)**2;
        ctx.globalAlpha=pulse;circle(p.x,p.y,20+(reduceMotion?0:Math.sin(now/240)*2),null,c.color,2);ctx.globalAlpha=1;}
      if(!sprite(c.image,p.x-18,p.y-18,36))circle(p.x,p.y,14,c.dark,c.color,2);
      // Color + shape marker remains readable over the shrine image.
      circle(p.x+12,p.y-12,7,c.color,"#142f34",1.5);
      if(remaining)shapeMark(ci,p.x+12,p.y-12,4,"#1a3034");else label("✓",p.x+12,p.y-11.5,11,"#1a3034");
      if(chain.some(s=>s.color===ci)){
        ctx.globalAlpha=.4+.4*Math.sin(now/150)**2;circle(p.x,p.y,19,null,c.color,2.5);
      }
      ctx.restore();
    });
  }
  function motionPulse(entity){
    if(!entity.motion)return 0;
    return Math.sin(clamp(entity.motion.elapsed/entity.motion.duration,0,1)*Math.PI);
  }
  function drawSpirit(s,now){
    const c=COLORS[s.color],p=center(rendered(s)),bubbled=s.state==="bubble";
    const phase=reduceMotion?0:now/260+s.id*.71;
    const hop=reduceMotion?0:bubbled?Math.sin(phase)*2.2:motionPulse(s)*2.6+Math.sin(phase)*.65;
    ctx.save();shadow(p.x,p.y,bubbled?11:10);ctx.translate(p.x,p.y-hop);
    if(bubbled){
      circle(0,0,18.5,"#bceeff20",c.color+"e0",1.75);
    }
    const bub=imgCache["assets/bubble.webp"];
    ctx.save();
    const breathe=Math.sin(phase*.8)*.026, squash=motionPulse(s)*.055;
    ctx.scale(1+breathe-squash,1-breathe+squash);
    ctx.rotate(Math.sin(phase)*.035);
    const size=bubbled?35:40;
    if(!sprite(spiritImage(c.id),-size/2,-size/2,size)){circle(0,0,13,c.color,c.dark,1);circle(-4,-2,4,"#fff");circle(4,-2,4,"#fff");circle(-4,-2,1.8,"#243238");circle(4,-2,1.8,"#243238");}
    ctx.restore();
    if(bubbled&&ready(bub)){ctx.globalAlpha=.2;sprite("assets/bubble.webp",-23+Math.sin(phase)*.6,-23,46);ctx.globalAlpha=1;}
    if(bubbled){
      // Animated, glass-like rim and a small travelling specular glint.
      ctx.strokeStyle="#ffffffdb";ctx.lineWidth=1.65;ctx.lineCap="round";
      ctx.beginPath();ctx.arc(0,0,16.7,Math.PI*1.13,Math.PI*1.56);ctx.stroke();
      ctx.strokeStyle=c.color+"c0";ctx.lineWidth=1;ctx.beginPath();ctx.arc(0,0,17.7,.15,1.22);ctx.stroke();
      const t=now/1200+s.id*.3;
      circle(Math.cos(t)*16.7,Math.sin(t)*16.7,1.5,"#ffffffdc");
      fillEllipse(ctx,-10,-11,2.1,1.1,"#ffffffc0");
      circle(12,12,6.1,c.color,"#173832",1.2);shapeMark(s.color,12,12,3.5,"#173832");
    }
    ctx.restore();
  }
  function drawBot(bot,now){
    const p=center(rendered(bot)),stopped=freeze>0;
    const hop=stopped||reduceMotion?0:motionPulse(bot)*3.1+Math.sin(now/170+bot.x*.21)*1.25;
    ctx.save();shadow(p.x,p.y,14);
    // Warm feet-ring distinguishes dangerous plushies from rescue pets.
    ctx.globalAlpha=.78;ctx.strokeStyle=stopped?"#c5f0ff":"#ffab8e";ctx.lineWidth=1.3;
    ctx.beginPath();ctx.ellipse(p.x,p.y+9,16,6,0,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;
    ctx.translate(p.x,p.y-hop);
    const pulse=stopped?0:motionPulse(bot)*.08;
    ctx.save();ctx.scale(1-pulse,1+pulse);ctx.rotate(stopped?0:Math.sin(now/230+bot.y*.3)*.055);
    if(!sprite(villainImage(bot.type),-23,-23,46)){circle(0,0,16,"#a15f9b","#59334f",2);circle(-5,-2,4,"#fff");circle(5,-2,4,"#fff");circle(-5,-2,2,"#673341");circle(5,-2,2,"#673341");}
    ctx.restore();
    if(!stopped&&bot.type!=="patrol"&&manhattan(bot,player)<(bot.type==="scout"?8:6)){ctx.globalAlpha=.6+.4*Math.sin(now/90);label("!",0,-28,16,"#ff6a5a","#2a1020");ctx.globalAlpha=1;}
    if(stopped){
      circle(0,0,20,"#9ee8ff22","#c0f4ffb0",2);
      label("❄",12,-13,12,"#eaffff","#3978a4");
    }
    ctx.restore();
  }
  function drawPlayer(now){
    const p=center(rendered(player));
    ctx.save();
    if(invuln>0&&guard<=0&&freeze<=0){ctx.globalAlpha=reduceMotion?.8:.75+.25*Math.sin(now/140);circle(p.x,p.y,19,null,"#eaf8ad9c",1.5);}
    if(guard>0){circle(p.x,p.y,19,"#fff2aa39","#fff1a1",2);circle(p.x,p.y,22,null,"#fff1a150",1.5);}
    if(isDashing()&&dash>=4.5&&motionLeft>0)circle(p.x,p.y,19,null,"#fff5b199",2);
    if(elapsed<4&&!reduceMotion){ctx.save();ctx.globalAlpha=Math.min(1,(4-elapsed)*1.4);ctx.fillStyle="#f6ffcb";ctx.beginPath();ctx.moveTo(p.x-5,p.y-29);ctx.lineTo(p.x+5,p.y-29);ctx.lineTo(p.x,p.y-23);ctx.closePath();ctx.fill();ctx.restore();}
    shadow(p.x,p.y,13);const hop=reduceMotion?0:motionPulse(player)*2.1;ctx.translate(p.x,p.y-hop-(reduceMotion?0:Math.sin(now/320)*.7));
    const stretch=reduceMotion?0:motionPulse(player)*.10;ctx.scale(facing*(1-stretch),1+stretch);
    ctx.rotate(reduceMotion?0:player.motion?Math.sin(now/85)*.045:0);
    if(ready(imgCache[hero.image])){ctx.shadowColor="#e8f9b77d";ctx.shadowBlur=lowPower?0:4;sprite(hero.image,-25,-25,50);}
    else {circle(0,0,16,hero.color,"#203239",2);circle(-5,-2,4,"#fff");circle(5,-2,4,"#fff");}
    ctx.restore();
  }
  function drawPickup(p,now){
    const power=POWERS[p.type], c=center(p), bob=reduceMotion?0:Math.sin(now/260)*2;
    ctx.save();ctx.translate(c.x,c.y+bob);
    circle(0,0,16,power.color+"32",power.color+"a0",1.5);
    ctx.rotate(Math.PI/4);ctx.fillStyle="#203b48";ctx.strokeStyle=power.color;ctx.lineWidth=2;
    ctx.beginPath();ctx.roundRect(-10,-10,20,20,4);ctx.fill();ctx.stroke();ctx.rotate(-Math.PI/4);
    label(power.symbol,0,0,17,power.color);ctx.restore();
  }
  function draw(){
    if(!maze||!player)return;
    const now=(elapsed+(celebration?.remaining?(.9-celebration.remaining):0))*1000;
    renderedFrames++;
    ctx.drawImage(terrain,0,0,WIDTH,HEIGHT);
    drawAmbience(now);
    if(pointerTarget&&status==="playing"){
      if(routeGuide) {
        // Trace the exact safe route. Dots are subtle and disappear on manual input.
        ctx.save();ctx.globalAlpha=.75;
        for(let i=0;i<pointerRoute.length;i++){const q=center(pointerRoute[i]);circle(q.x,q.y,2.65,"#fff7ac");}
        ctx.restore();
      }
      const c=center(pointerTarget);circle(c.x,c.y,14,null,"#fff8c8eb",2);
      circle(c.x,c.y,4,"#fff8c8cc");
    }
    for(const t of dashTrail){ctx.save();ctx.globalAlpha=Math.max(0,.32-t.age);circle(t.x,t.y,14-t.age*20,hero.color);ctx.restore();}

    drawShrines(now);
    pickups.filter(p=>p.active).forEach(p=>drawPickup(p,now));
    spirits.filter(s=>s.state==="bubble").forEach(s=>drawSpirit(s,now));
    // Render the last follower first so the front of the chain reads clearly.
    [...chain].reverse().forEach(s=>drawSpirit(s,now));
    for(const b of bots)drawBot(b,now);
    for(const a of arrivals){
      const t=clamp(a.age/a.duration,0,1),ease=t*t*(3-2*t);
      const x=a.from.x+(a.to.x-a.from.x)*ease,y=a.from.y+(a.to.y-a.from.y)*ease-Math.sin(Math.PI*t)*22;
      const c=COLORS[a.color],im=imgCache[spiritImage(c.id)];ctx.save();ctx.globalAlpha=1-t*.85;
      const size=35*(1-t*.7);circle(x,y,size*.45,c.color+"52");if(ready(im))ctx.drawImage(im,x-size/2,y-size/2,size,size);ctx.restore();
    }
    drawPlayer(now);
    for(const p of particles){ctx.save();ctx.globalAlpha=clamp(p.life/p.max,0,1);circle(p.x,p.y,p.size,p.color);ctx.restore();}
    for(const e of effects){
      const t=e.age/e.duration;ctx.save();ctx.globalAlpha=Math.max(0,1-t);
      if(t<.46){ctx.globalAlpha=(.46-t)*1.25;circle(e.x,e.y,12+t*35,null,e.color,2.2);ctx.globalAlpha=Math.max(0,1-t);}
      for(let i=0;i<e.rays;i++){
        const a=i/e.rays*Math.PI*2+e.phase,r=5+t*34;
        const x=e.x+Math.cos(a)*r,y=e.y+Math.sin(a)*r-t*8;
        if(i%3===0){ctx.strokeStyle=e.color;ctx.lineWidth=1.5;const d=2*(1-t)+1;ctx.beginPath();ctx.moveTo(x-d,y);ctx.lineTo(x+d,y);ctx.moveTo(x,y-d);ctx.lineTo(x,y+d);ctx.stroke();}
        else circle(x,y,Math.max(.5,2.3*(1-t)),e.color);
      }
      if(e.text==="POP!"){const pop=imgCache["assets/pop.webp"];if(ready(pop)){ctx.save();ctx.globalCompositeOperation="lighter";ctx.globalAlpha=Math.max(0,1-t*1.4);const z=26+t*40;ctx.drawImage(pop,e.x-z/2,e.y-z/2,z,z);ctx.restore();}}
      label(e.text,clamp(e.x,85,WIDTH-85),Math.max(13,e.y-16-t*26),13,e.color,"#172c36");
      ctx.restore();
    }
  }

  function advanceVisuals(dt){
    effects=effects.filter(e=>(e.age+=dt)<e.duration);
    arrivals=arrivals.filter(a=>(a.age+=dt)<a.duration);
    dashTrail=dashTrail.filter(t=>(t.age+=dt)<.32);
    particles=particles.filter(p=>{p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=95*dt;return p.life>0;});
    const ms=dt*1000;
    for(const entity of [player,...chain,...bots])if(entity.motion){
      entity.motion.elapsed+=ms;
      if(entity.motion.elapsed>=entity.motion.duration)entity.motion=null;
    }
  }
  function tick(dt){
    if(status==="celebrating"){
      advanceVisuals(dt);celebration.remaining-=dt;
      if(celebration.remaining<=0){const end=celebration.end;celebration=null;end();}
      return;
    }
    if(status!=="playing")return;
    elapsed+=dt;freeze=Math.max(0,freeze-dt);guard=Math.max(0,guard-dt);invuln=Math.max(0,invuln-dt);
    advanceVisuals(dt);
    const ms=dt*1000;
    if(sprint&&elapsed>=90){elapsed=90;finishRun(true,"Time is up!");return;}
    // Recover unused fractional milliseconds so each tile takes its intended duration.
    const overdue=Math.max(0,ms-motionLeft);
    const wasMoving=motionLeft>0;
    motionLeft=Math.max(0,motionLeft-ms);
    if(!isDashing())dash=Math.min(100,dash+18*dt);
    if(motionLeft<=0&&pendingArrival)arrivePlayer();
    if(status!=="playing")return;
    if(motionLeft<=0&&movePlayer()&&wasMoving&&status==="playing"){
      const offset=Math.min(overdue,motionLeft);
      motionLeft-=offset;
      for(const entity of [player,...chain])if(entity.motion)entity.motion.elapsed=offset;
    }
    if(status!=="playing")return;
    if(freeze<=0)for(const bot of bots){
      bot.timer-=ms;if(bot.timer<=0){bot.timer+=botDelay(bot);moveBot(bot);if(bot.timer<0)bot.timer=botDelay(bot);}
      if(status!=="playing")return;
    }
    collisions();
    hudElapsed+=dt;
    if(hudElapsed>=.10){hudElapsed=0;updateHud();}
    // Persist score only at safe intervals, menus, stage end, or page exit.
    if(Math.floor(elapsed)!==Math.floor(elapsed-dt))commitBest();
  }
  function frame(now){
    if(status!=="playing"&&status!=="celebrating")return;
    let dt=lastTime?Math.min(.25,Math.max(0,(now-lastTime)/1000)):0;lastTime=now;
    // Subdivide slow frames; no simulation step skips a tile or a collision.
    while(dt>.025&&(status==="playing"||status==="celebrating")){tick(.025);dt-=.025;}
    tick(dt);
    if(!lowPower||now-lastRender>=30||!lastRender){draw();lastRender=now;}
    if(status==="playing"||status==="celebrating")raf=requestAnimationFrame(frame);
  }

  // Keyboard, click-to-path and touch buttons all use the same movement logic.
  window.addEventListener("keydown",e=>{
    const k=e.key.toLowerCase();
    if((status==="playing"&&(KEY_DIRS[k]||k===" "||k==="shift"))||k==="p"||k==="escape"){
      if(e.target instanceof HTMLButtonElement && k===" ")return;
      e.preventDefault();
    }
    if((k==="p"||k==="escape")&&!e.repeat){togglePause();return;}
    if(status==="playing"&&(KEY_DIRS[k]||k===" "||k==="shift")){
      if(!keys.has(k)){keys.add(k);if(KEY_DIRS[k]){nextDir=KEY_DIRS[k];turnUntil=elapsed+.35;}}if(KEY_DIRS[k])clearRoute();
    }
  });
  window.addEventListener("keyup",e=>keys.delete(e.key.toLowerCase()));
  window.addEventListener("blur",()=>{clearInput();commitBest();if(status==="playing")togglePause();});
  window.addEventListener("pagehide",commitBest);
  canvas.addEventListener("pointerdown",e=>{
    if(status!=="playing")return;
    const r=canvas.getBoundingClientRect();
    const p=pos(Math.floor((e.clientX-r.left)*COLS/r.width),Math.floor((e.clientY-r.top)*ROWS/r.height));
    if(open(p)){targetTile(p);canvas.focus?.({preventScroll:true});}
  });
  document.querySelectorAll("[data-key]").forEach(button=>{
    const k=button.dataset.key;
    const release=()=>{keys.delete(k);button.classList.remove("pressed");};
    button.addEventListener("pointerdown",e=>{
      e.preventDefault();if(status!=="playing")return;
      button.setPointerCapture(e.pointerId);keys.add(k);button.classList.add("pressed");if(KEY_DIRS[k]){clearRoute();nextDir=KEY_DIRS[k];turnUntil=elapsed+.35;}
    });
    for(const event of ["pointerup","pointercancel","lostpointercapture"])button.addEventListener(event,release);
  });
  document.addEventListener("visibilitychange",()=>{if(document.hidden){commitBest();if(status==="playing")togglePause();}});

  // Optional test API for the supplied regression runner; disabled normally.
  if(query.has("test")){
    window.__spiritTrailTest={
      snapshot:()=>({stage,status,score,lives,elapsed,dash,freeze,guard,bestCombo,maze:maze.map(row=>row.slice()),player:copy(player),
        spirits:spirits.map(s=>({...s,motion:undefined})),chain:chain.map(s=>s.id),bots:bots.map(b=>({...b,motion:undefined})),
        pickups:pickups.map(p=>({...p})),shrines:COLORS.map(c=>c.shrine),medals:[...medals]}),
      start:()=>resume(),
      route:(to)=>path(player,to),
      aim:(to)=>targetTile(to),
      stats:()=>({hudWrites,renderedFrames,routeLength:pointerRoute.length,particles:particles.length}),
      visual:()=>copy(rendered(player)),
      stopClock:()=>cancelAnimationFrame(raf),
      step:(x,y,d=false)=>{status="playing";const ok=stepPlayer(pos(x,y),d);if(ok)arrivePlayer();updateHud();draw();return ok;},
      setPower:(p,t)=>{if(p==="guard")guard=t;if(p==="freeze")freeze=t;},
      setStage:(i)=>{stage=i;loadStage();},
      tick:(dt)=>{tick(dt);draw();},
      cut:(i)=>{releaseFrom(i,chain[i]);updateHud();},
      hit:()=>{guard=0;freeze=0;invuln=0;hit(bots[0]);updateHud();}
    };
  }
  startRun();
})();
