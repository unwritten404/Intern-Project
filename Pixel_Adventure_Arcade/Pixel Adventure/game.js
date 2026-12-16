"use strict";

const canvas = document.getElementById("game");
const context = canvas.getContext("2d");
const previewCanvas = document.getElementById("avatarPreview");
const previewContext = previewCanvas.getContext("2d");
const gameMenu = document.getElementById("gameMenu");
const gameMessage = document.getElementById("gameMessage");
const sceneLabel = document.getElementById("sceneLabel");
const sceneProgress = document.getElementById("sceneProgress");
const levelTitle = document.getElementById("levelTitle");
const levelEyebrow = document.getElementById("levelEyebrow");
const difficultyBadge = document.getElementById("difficultyBadge");
const livesLabel = document.getElementById("livesLabel");
const scoreLabel = document.getElementById("scoreLabel");
const fruitCount = document.getElementById("fruitCount");
const collectible = document.querySelector(".collectible");
const sceneToast = document.getElementById("sceneToast");
const pauseButton = document.getElementById("pauseGame");
const menuPrimary = document.getElementById("menuPrimary");
const menuSecondary = document.getElementById("menuSecondary");
const menuTertiary = document.getElementById("menuTertiary");
const menuTip = document.getElementById("menuTip");
const characterPicker = document.getElementById("characterPicker");
const difficultyPicker = document.getElementById("difficultyPicker");
const levelGridWrap = document.getElementById("levelGridWrap");
const levelGrid = document.getElementById("levelGrid");
const assetGuide = document.getElementById("assetGuide");
const guideOpen = document.getElementById("guideOpen");
const guideImage = document.getElementById("guideImage");
const guideToggle = document.getElementById("guideToggle");
const guideClose = document.getElementById("guideClose");
const sceneWidth = canvas.width;
const sceneHeight = canvas.height;
const levelCount = 50;
const frameDuration = 50;
const tileSize = 48;
const floorY = 496;
const gravity = 1850;
const maxSpeed = 285;
const jumpSpeed = 690;

const characters = [
  { name: "Virtual Guy", folder: "Virtual Guy" },
  { name: "Mask Dude", folder: "Mask Dude" },
  { name: "Ninja Frog", folder: "Ninja Frog" },
  { name: "Pink Man", folder: "Pink Man" }
];

const animationFiles = {
  idle: "Idle (32x32).png",
  run: "Run (32x32).png",
  jump: "Jump (32x32).png",
  fall: "Fall (32x32).png",
  doubleJump: "Double Jump (32x32).png",
  wallJump: "Wall Jump (32x32).png",
  hit: "Hit (32x32).png"
};

const fruitTypes = ["Apple", "Bananas", "Cherries", "Kiwi", "Melon", "Orange", "Pineapple", "Strawberry"];
const difficultySettings = {
  easy: { name: "Easy", lives: 6, gap: [50, 86], step: 32, platform: [188, 240], hazards: 0.13, sections: 7, jump: 730 },
  medium: { name: "Medium", lives: 4, gap: [70, 108], step: 50, platform: [164, 220], hazards: 0.29, sections: 9, jump: 690 },
  hard: { name: "Hard", lives: 2, gap: [88, 128], step: 64, platform: [142, 194], hazards: 0.48, sections: 11, jump: 660 }
};

const biomes = [
  { name: "Green Hills", background: "backgroundGreen", tint: "#b9e8f4", hills: ["#92d0ca", "#76b7a9"], terrain: [96, 0] },
  { name: "Amber Canyon", background: "backgroundBrown", tint: "#f6d5aa", hills: ["#e6b887", "#d59968"], terrain: [96, 64] },
  { name: "Frosty Peaks", background: "backgroundBlue", tint: "#c5e8f2", hills: ["#9ec9da", "#75a9c5"], terrain: [0, 0] },
  { name: "Berry Heights", background: "backgroundPink", tint: "#f3c8dc", hills: ["#e2a8c7", "#c77fae"], terrain: [96, 128] },
  { name: "Twilight Woods", background: "backgroundPurple", tint: "#d4c7f5", hills: ["#b6a8df", "#9289c7"], terrain: [0, 128] },
  { name: "Cloudstone Ruins", background: "backgroundGray", tint: "#d1dce5", hills: ["#aebecb", "#8699a9"], terrain: [192, 64] },
  { name: "Sunburst Sands", background: "backgroundYellow", tint: "#ffe6a4", hills: ["#f3d37e", "#d5ad55"], terrain: [288, 128] }
];

const assetPaths = {
  backgroundBlue: "Background/Blue.png",
  backgroundBrown: "Background/Brown.png",
  backgroundGray: "Background/Gray.png",
  backgroundGreen: "Background/Green.png",
  backgroundPink: "Background/Pink.png",
  backgroundPurple: "Background/Purple.png",
  backgroundYellow: "Background/Yellow.png",
  terrain: "Terrain/Terrain (16x16).png",
  start: "Items/Checkpoints/Start/Start (Idle).png",
  startMoving: "Items/Checkpoints/Start/Start (Moving) (64x64).png",
  appearing: "Main Characters/Appearing (96x96).png",
  disappearing: "Main Characters/Desappearing (96x96).png",
  checkpointIdle: "Items/Checkpoints/Checkpoint/Checkpoint (Flag Idle)(64x64).png",
  checkpointOut: "Items/Checkpoints/Checkpoint/Checkpoint (Flag Out) (64x64).png",
  checkpointEmpty: "Items/Checkpoints/Checkpoint/Checkpoint (No Flag).png",
  finish: "Items/Checkpoints/End/End (Idle).png",
  finishPressed: "Items/Checkpoints/End/End (Pressed) (64x64).png",
  shadow: "Other/Shadow.png",
  dust: "Other/Dust Particle.png",
  confetti: "Other/Confetti (16x16).png",
  transition: "Other/Transition.png",
  spikes: "Traps/Spikes/Idle.png",
  fireOn: "Traps/Fire/On (16x32).png",
  fireOff: "Traps/Fire/Off.png",
  fireHit: "Traps/Fire/Hit (16x32).png",
  sawOn: "Traps/Saw/On (38x38).png",
  sawOff: "Traps/Saw/Off.png",
  sawChain: "Traps/Saw/Chain.png",
  spikedBall: "Traps/Spiked Ball/Spiked Ball.png",
  spikedBallChain: "Traps/Spiked Ball/Chain.png",
  arrowIdle: "Traps/Arrow/Idle (18x18).png",
  arrowHit: "Traps/Arrow/Hit (18x18).png",
  fanOn: "Traps/Fan/On (24x8).png",
  fanOff: "Traps/Fan/Off.png",
  trampolineIdle: "Traps/Trampoline/Idle.png",
  trampolineJump: "Traps/Trampoline/Jump (28x28).png",
  fallingOn: "Traps/Falling Platforms/On (32x10).png",
  fallingOff: "Traps/Falling Platforms/Off.png",
  platformBrown: "Traps/Platforms/Brown On (32x8).png",
  platformGray: "Traps/Platforms/Grey On (32x8).png",
  platformChain: "Traps/Platforms/Chain.png",
  blockIdle: "Traps/Blocks/Idle.png",
  blockHitSide: "Traps/Blocks/HitSide (22x22).png",
  blockHitTop: "Traps/Blocks/HitTop (22x22).png",
  blockPart1: "Traps/Blocks/Part 1 (22x22).png",
  blockPart2: "Traps/Blocks/Part 2 (22x22).png",
  rockIdle: "Traps/Rock Head/Idle.png",
  rockBlink: "Traps/Rock Head/Blink (42x42).png",
  rockTopHit: "Traps/Rock Head/Top Hit (42x42).png",
  rockBottomHit: "Traps/Rock Head/Bottom Hit (42x42).png",
  rockLeftHit: "Traps/Rock Head/Left Hit (42x42).png",
  rockRightHit: "Traps/Rock Head/Right Hit (42x42).png",
  spikeHeadIdle: "Traps/Spike Head/Idle.png",
  spikeHeadBlink: "Traps/Spike Head/Blink (54x52).png",
  spikeHeadTopHit: "Traps/Spike Head/Top Hit (54x52).png",
  spikeHeadBottomHit: "Traps/Spike Head/Bottom Hit (54x52).png",
  spikeHeadLeftHit: "Traps/Spike Head/Left Hit (54x52).png",
  spikeHeadRightHit: "Traps/Spike Head/Right Hit (54x52).png",
  mudIceTile: "Traps/Sand Mud Ice/Sand Mud Ice (16x6).png",
  sandParticle: "Traps/Sand Mud Ice/Sand Particle.png",
  mudParticle: "Traps/Sand Mud Ice/Mud Particle.png",
  iceParticle: "Traps/Sand Mud Ice/Ice Particle.png"
};

characters.forEach((character, heroIndex) => {
  Object.entries(animationFiles).forEach(([animation, filename]) => {
    assetPaths[`hero${heroIndex}_${animation}`] = `Main Characters/${character.folder}/${filename}`;
  });
});

fruitTypes.forEach((fruit) => {
  assetPaths[`fruit_${fruit.toLowerCase()}`] = `Items/Fruits/${fruit}.png`;
});
assetPaths.fruitCollected = "Items/Fruits/Collected.png";

for (let boxIndex = 1; boxIndex <= 3; boxIndex += 1) {
  assetPaths[`box${boxIndex}Idle`] = `Items/Boxes/Box${boxIndex}/Idle.png`;
  assetPaths[`box${boxIndex}Hit`] = `Items/Boxes/Box${boxIndex}/Hit (28x24).png`;
  assetPaths[`box${boxIndex}Break`] = `Items/Boxes/Box${boxIndex}/Break.png`;
}

assetPaths.platformBrownOff="Traps/Platforms/Brown Off.png";
assetPaths.platformGrayOff="Traps/Platforms/Grey Off.png";
assetPaths.textWhite="Menu/Text/Text (White) (8x10).png";
assetPaths.textBlack="Menu/Text/Text (Black) (8x10).png";
const galleryPaths = ["20 Enemies.png", "Background/Blue.png", "Background/Brown.png", "Background/Gray.png", "Background/Green.png", "Background/Pink.png", "Background/Purple.png", "Background/Yellow.png", "Hello.png", "Items/Boxes/Box1/Break.png", "Items/Boxes/Box1/Hit (28x24).png", "Items/Boxes/Box1/Idle.png", "Items/Boxes/Box2/Break.png", "Items/Boxes/Box2/Hit (28x24).png", "Items/Boxes/Box2/Idle.png", "Items/Boxes/Box3/Break.png", "Items/Boxes/Box3/Hit (28x24).png", "Items/Boxes/Box3/Idle.png", "Items/Checkpoints/Checkpoint/Checkpoint (Flag Idle)(64x64).png", "Items/Checkpoints/Checkpoint/Checkpoint (Flag Out) (64x64).png", "Items/Checkpoints/Checkpoint/Checkpoint (No Flag).png", "Items/Checkpoints/End/End (Idle).png", "Items/Checkpoints/End/End (Pressed) (64x64).png", "Items/Checkpoints/Start/Start (Idle).png", "Items/Checkpoints/Start/Start (Moving) (64x64).png", "Items/Fruits/Apple.png", "Items/Fruits/Bananas.png", "Items/Fruits/Cherries.png", "Items/Fruits/Collected.png", "Items/Fruits/Kiwi.png", "Items/Fruits/Melon.png", "Items/Fruits/Orange.png", "Items/Fruits/Pineapple.png", "Items/Fruits/Strawberry.png", "Main Characters/Appearing (96x96).png", "Main Characters/Desappearing (96x96).png", "Main Characters/Mask Dude/Double Jump (32x32).png", "Main Characters/Mask Dude/Fall (32x32).png", "Main Characters/Mask Dude/Hit (32x32).png", "Main Characters/Mask Dude/Idle (32x32).png", "Main Characters/Mask Dude/Jump (32x32).png", "Main Characters/Mask Dude/Run (32x32).png", "Main Characters/Mask Dude/Wall Jump (32x32).png", "Main Characters/Ninja Frog/Double Jump (32x32).png", "Main Characters/Ninja Frog/Fall (32x32).png", "Main Characters/Ninja Frog/Hit (32x32).png", "Main Characters/Ninja Frog/Idle (32x32).png", "Main Characters/Ninja Frog/Jump (32x32).png", "Main Characters/Ninja Frog/Run (32x32).png", "Main Characters/Ninja Frog/Wall Jump (32x32).png", "Main Characters/Pink Man/Double Jump (32x32).png", "Main Characters/Pink Man/Fall (32x32).png", "Main Characters/Pink Man/Hit (32x32).png", "Main Characters/Pink Man/Idle (32x32).png", "Main Characters/Pink Man/Jump (32x32).png", "Main Characters/Pink Man/Run (32x32).png", "Main Characters/Pink Man/Wall Jump (32x32).png", "Main Characters/Virtual Guy/Double Jump (32x32).png", "Main Characters/Virtual Guy/Fall (32x32).png", "Main Characters/Virtual Guy/Hit (32x32).png", "Main Characters/Virtual Guy/Idle (32x32).png", "Main Characters/Virtual Guy/Jump (32x32).png", "Main Characters/Virtual Guy/Run (32x32).png", "Main Characters/Virtual Guy/Wall Jump (32x32).png", "Menu/Buttons/Achievements.png", "Menu/Buttons/Back.png", "Menu/Buttons/Close.png", "Menu/Buttons/Leaderboard.png", "Menu/Buttons/Levels.png", "Menu/Buttons/Next.png", "Menu/Buttons/Play.png", "Menu/Buttons/Previous.png", "Menu/Buttons/Restart.png", "Menu/Buttons/Settings.png", "Menu/Buttons/Volume.png", "Menu/Levels/01.png", "Menu/Levels/02.png", "Menu/Levels/03.png", "Menu/Levels/04.png", "Menu/Levels/05.png", "Menu/Levels/06.png", "Menu/Levels/07.png", "Menu/Levels/08.png", "Menu/Levels/09.png", "Menu/Levels/10.png", "Menu/Levels/11.png", "Menu/Levels/12.png", "Menu/Levels/13.png", "Menu/Levels/14.png", "Menu/Levels/15.png", "Menu/Levels/16.png", "Menu/Levels/17.png", "Menu/Levels/18.png", "Menu/Levels/19.png", "Menu/Levels/20.png", "Menu/Levels/21.png", "Menu/Levels/22.png", "Menu/Levels/23.png", "Menu/Levels/24.png", "Menu/Levels/25.png", "Menu/Levels/26.png", "Menu/Levels/27.png", "Menu/Levels/28.png", "Menu/Levels/29.png", "Menu/Levels/30.png", "Menu/Levels/31.png", "Menu/Levels/32.png", "Menu/Levels/33.png", "Menu/Levels/34.png", "Menu/Levels/35.png", "Menu/Levels/36.png", "Menu/Levels/37.png", "Menu/Levels/38.png", "Menu/Levels/39.png", "Menu/Levels/40.png", "Menu/Levels/41.png", "Menu/Levels/42.png", "Menu/Levels/43.png", "Menu/Levels/44.png", "Menu/Levels/45.png", "Menu/Levels/46.png", "Menu/Levels/47.png", "Menu/Levels/48.png", "Menu/Levels/49.png", "Menu/Levels/50.png", "Menu/Text/Text (Black) (8x10).png", "Menu/Text/Text (White) (8x10).png", "Other/Confetti (16x16).png", "Other/Dust Particle.png", "Other/Shadow.png", "Other/Transition.png", "Terrain/Terrain (16x16).png", "Traps/Arrow/Hit (18x18).png", "Traps/Arrow/Idle (18x18).png", "Traps/Blocks/HitSide (22x22).png", "Traps/Blocks/HitTop (22x22).png", "Traps/Blocks/Idle.png", "Traps/Blocks/Part 1 (22x22).png", "Traps/Blocks/Part 2 (22x22).png", "Traps/Falling Platforms/Off.png", "Traps/Falling Platforms/On (32x10).png", "Traps/Fan/Off.png", "Traps/Fan/On (24x8).png", "Traps/Fire/Hit (16x32).png", "Traps/Fire/Off.png", "Traps/Fire/On (16x32).png", "Traps/Platforms/Brown Off.png", "Traps/Platforms/Brown On (32x8).png", "Traps/Platforms/Chain.png", "Traps/Platforms/Grey Off.png", "Traps/Platforms/Grey On (32x8).png", "Traps/Rock Head/Blink (42x42).png", "Traps/Rock Head/Bottom Hit (42x42).png", "Traps/Rock Head/Idle.png", "Traps/Rock Head/Left Hit (42x42).png", "Traps/Rock Head/Right Hit (42x42).png", "Traps/Rock Head/Top Hit (42x42).png", "Traps/Sand Mud Ice/Ice Particle.png", "Traps/Sand Mud Ice/Mud Particle.png", "Traps/Sand Mud Ice/Sand Mud Ice (16x6).png", "Traps/Sand Mud Ice/Sand Particle.png", "Traps/Saw/Chain.png", "Traps/Saw/Off.png", "Traps/Saw/On (38x38).png", "Traps/Spike Head/Blink (54x52).png", "Traps/Spike Head/Bottom Hit (54x52).png", "Traps/Spike Head/Idle.png", "Traps/Spike Head/Left Hit (54x52).png", "Traps/Spike Head/Right Hit (54x52).png", "Traps/Spike Head/Top Hit (54x52).png", "Traps/Spiked Ball/Chain.png", "Traps/Spiked Ball/Spiked Ball.png", "Traps/Spikes/Idle.png", "Traps/Trampoline/Idle.png", "Traps/Trampoline/Jump (28x28).png"];
const assets = {};
const keys = new Set();
const particles = [];
const projectiles = [];
const player = {
  x: 48, y: floorY - 36, width: 28, height: 36, dashUsed:false,dashTime:0,squash:0,
  velocityX: 0, velocityY: 0, facing: 1, grounded: true,
  checkpointX: 48, checkpointY: floorY - 36, coyoteTime: 0.12,
  jumpBuffer: 0, jumpCount: 0, wallSide: 0, standingPlatformId: null,
  invulnerable: 0, animation: "idle", animationFrame: 0, animationTimer: 0
};

function readSave(){try{return JSON.parse(localStorage.getItem('pixel-adventure-arcade-v3'))||{}}catch{return {}}}
const saved=readSave();
let difficulty = Object.hasOwn(difficultySettings,saved.difficulty) ? saved.difficulty : "easy";
let currentLevel = 1;
let levelData;
let heroIndex = Number.isInteger(saved.hero)&&saved.hero>=0&&saved.hero<4?saved.hero:0;
let cameraX = 0;
let lastTime = 0;
let levelTime = 0;
let lives = difficultySettings[difficulty].lives;
let score = 0;
let collected = new Set();
let active = false;
let started = false;
let paused = true;
let menuMode = "start";
let finished = false;
let toastTimer;
let shakeTime = 0;
let shakeStrength = 0;
let audioContext;
let soundEnabled = saved.sound!==false;
const records=saved.records&&typeof saved.records==='object'?saved.records:{};
let combo=0,lastFruit=-99,damageCount=0,earnedStars=0,accumulator=0,musicStep=0,nextNote=0,dustClock=0;
const popups=[], fruitEffects=[]; let nextGateHint=0;
function saveProgress(){try{localStorage.setItem('pixel-adventure-arcade-v3',JSON.stringify({difficulty,hero:heroIndex,sound:soundEnabled,records}))}catch{}}
function recordKey(n=currentLevel){return `${difficulty}-${n}`;}
function sawActive(h){return (levelTime+h.phase)%4<3.2;}
function fireActive(h){return (levelTime+h.phase)%3<1.85;}
function fanActive(h){return (levelTime+h.phase)%4<3;}
function dash(){if(!started||paused||finished||player.dashUsed||player.dashTime>0)return;if(player.grounded){player.y-=8;player.grounded=false;player.jumpCount=1;player.coyoteTime=0;}player.dashUsed=true;player.dashTime=.16;player.velocityX=player.facing*650;player.velocityY=0;playSound('dash');spawnParticles(player.x+14,player.y+20,10,'#d8faff',130,45,4);}

let showingEnemyGuide = true;
let confetti = [];

function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

// Compact arcade rooms: ten hand-designed challenge families, five progressively harder chapters.
const roomNames=['Fruit Staircase','Sky Bridge','Pendulum Playground','Crusher Maze','Bounce Orchard','Clockwork Lift','Frost Dash','Crate Quest','Fire Tunnel','Crown Run'];
const roomTips=['Follow the fruit up the steps.','Leap across the falling bridge.','Watch the chain, then dash past.','Watch the warning before a slam.','Bounce to the high fruit.','Ride the moving platforms.','Brake early on slippery ice.','Dash or jump to smash the crates.','Wait for the flames to go out.','Mix your moves and beat the clock.'];
const chapterNames=['First Adventure','Tricky Trails','Fruit Frenzy','Master Moves','Champion Trials'];
const roomBiomes=[0,1,3,5,3,5,2,4,1,6];
function stageInfo(number) {
 const chapter=Math.floor((number-1)/10), template=(number-1)%10;
 const world=(roomBiomes[template]+chapter)%7;
 return {chapter,template,world,stage:template,biome:biomes[world],plan:{names:roomNames}};
}
function createLevel(number,mode) {
 const {chapter,template,world,biome}=stageInfo(number);
 const random=seededRandom(number*7919); const platforms=[],movingPlatforms=[],hazards=[],springs=[],fans=[],boxes=[],fruits=[],checkpoints=[];
 const challenge=chapter+(mode==='hard'?2:mode==='medium'?1:0);
 const mirror=chapter%2===1; const mat=chapter%3; let startX=62,startFloor=496,finishX=850,finishY=496;
 const P=(x,y,w,d=32,material=null,surface=null)=>platforms.push({x,y,width:w,depth:d,kind:'terrain',id:'p'+platforms.length,material,surface});
 const ground=(x=16,w=928,surface=null)=>P(x,496,w,32,'stone',surface);
 const F=(x,y,type)=>fruits.push({x:x-16,y:y-16,type:fruitTypes[type??((number+fruits.length)%8)],phase:random()*6});
 const row=(x,y,n,step=44,type)=>{for(let i=0;i<n;i++)F(x+i*step,y,type);};
 const H=(type,x,y,extra={})=>hazards.push({type,x,surfaceY:y,phase:random()*2,timer:1.6,hitAt:-99,speed:1+challenge*.075,...extra});
 const M=(x,y,w=64,kind='moving',range=38,vertical=false)=>movingPlatforms.push({id:'m'+movingPlatforms.length,kind,x,previousX:x,baseX:x,y,baseY:y,previousY:y,width:w,depth:14,phase:random()*2,range,vertical,triggered:false,dropSpeed:0,resetTimer:0});
 const S=(x,y)=>springs.push({x,y:y-27,activeUntil:0});
 const B=(x,y,v)=>boxes.push({x,y,variant:v,hitAt:-99,broken:false,hidden:false});
 const A=(x,y)=>fans.push({x,y:y-14,phase:random()*2});
 const C=(x,y)=>checkpoints.push({x,y:y-64,platformY:y,active:false});
 const offset=chapter*8;
 switch(template){
 case 0: // Two routes: a high fruit staircase and a low fruit trail.
  ground();P(120,416,160,80);P(314+offset,336,192,64);P(550,256,160,64);P(770,368,174,128);
  row(155,390,3);row(350+offset,302,4);row(575,223,3);row(570,455,3);row(795,335,3);finishY=368;H('saw',700,496,{axis:'x',range:45,anchorX:700,anchorY:390});if(challenge>1)H('spikes',460,496);break;
 case 1: // The bottom is safe but the high bridge has the biggest combo.
  ground();P(16,352,160,144);startFloor=352;P(784,320,160,176);finishY=320;
  M(222+offset,320,64,'falling',0);M(352,288,64,'falling',0);M(486,304,64,'falling',0);M(620-offset,272,64,'falling',0);
  row(240,260,3,55);row(440,228,3,55);row(640,245,3,48);row(240,456,5,100);if(challenge>0)H('spikes',530,496);if(challenge>3)H('arrow',735,496);break;
 case 2: // Swinging hazards with clear pivot points and a central safe perch.
  ground();P(16,416,160,80);startFloor=416;P(240,304,208,48);P(576,304,184,48);P(800,416,144,80);finishY=416;
  H('ball',220,360,{anchorX:220,anchorY:145,length:112+offset});H('ball',520,410,{anchorX:520,anchorY:190,length:110+offset,phase:1.6});H('ball',780,352,{anchorX:780,anchorY:120,length:90+offset,phase:2.7});
  row(265,265,4);row(605,265,3);row(300,455,5,85);if(challenge>3)H('saw',500,496,{axis:'x',range:65});break;
 case 3: // Lower tunnel and upper route with alternating rock heads.
  ground();P(160,288,208,32,'brick');P(480,240,192,32,'brick');P(730,368,214,128);finishY=368;P(16,384,112,112);startFloor=384;
  H('rock',230,496,{travel:108});H('rock',435,496,{travel:136,phase:1.6});H('rock',630,496,{travel:110,phase:2.5});H('rock',570,240,{travel:76,phase:1.2});
  row(185,250,4);row(490,202,4);row(285,455,4,95);row(760,330,3);if(challenge>2)H('spikes',690,496);break;
 case 4: // Bouncing through vertically stacked orchards.
  ground();P(250,352,176,48);P(540,240,176,48);P(790,368,154,128);finishY=368;S(174,496);S(325+offset,352);S(665,240);A(480,496);
  row(152,360,3,36);row(280,308,3);row(560,202,4);row(460,410,3,40);row(800,330,3);if(challenge>1)H('ball',735,350,{anchorX:735,anchorY:120,length:95+offset});break;
 case 5: // Elevators and moving platforms across a central shaft.
  ground();P(16,416,152,80);startFloor=416;P(320,304,144,48,'metal');P(640,224,144,48,'metal');P(816,352,128,144);finishY=352;
  M(215,380,64,'moving',64+offset,true);M(490,282,64,'moving',48+offset,false);M(745,350,64,'moving',65,true);A(570,496);
  row(340,266,3);row(660,186,3);row(225,448,5,100);H('saw',520,400,{axis:'y',range:60+offset,anchorX:520,anchorY:180});if(challenge>3)H('spikeHead',690,496,{range:45});break;
 case 6: // Ice changes movement, with a safe landing shelf.
  ground(16,928,'ice');P(16,384,176,112,null,'ice');startFloor=384;P(270,320,192,32,null,'ice');P(560,272,160,32,null,'ice');P(800,384,144,112);finishY=384;
  row(300,282,3);row(580,234,3);row(240,455,5,115);H('saw',510,450,{axis:'x',range:70+offset,anchorX:510,anchorY:340});H('spikes',400,496);if(challenge>1)H('spikes',690,496);break;
 case 7: // Smash breakable crates for extra points, with optional high route.
  ground();P(16,400,160,96);startFloor=400;P(230,320,160,32,'metal');P(460,368,192,48);P(730,288,214,208);finishY=288;
  B(205,405,1);B(390,395,2);B(550,295,3);B(675,405,1);row(260,282,3);row(480,330,3);row(755,250,4);row(300,455,4,90);H('block',435,496);if(challenge>1)H('block',685,496);break;
 case 8: // Flames alternate and patrols make the low route interesting.
  ground();P(16,352,160,144);startFloor=352;P(240,304,160,32,'brick');P(520,304,160,32,'brick');P(800,368,144,128);finishY=368;
  H('fire',225,496,{phase:0});H('fire',410,496,{phase:1});H('fire',600,496,{phase:2});H('fire',760,496,{phase:1.5});H('spikeHead',470,496,{range:45+offset});row(260,266,3);row(540,266,3);row(280,455,4,110);if(challenge>2)H('arrow',740,496);break;
 case 9: // Combined challenge and a par-time bonus, never a forced time-out.
  ground();P(16,416,144,80);startFloor=416;P(230,344,144,32);P(460,272,144,48);P(720,352,224,144);finishY=352;
  S(180,496);M(385,305,64,'falling',0);A(650,496);H('ball',390,395,{anchorX:390,anchorY:130,length:115+offset});H('rock',670,496,{travel:100,phase:1.2});H('fire',570,496,{phase:2});row(245,308,3);row(475,235,3);row(750,316,4);row(280,455,3,95);if(challenge>2)H('saw',830,330,{axis:'x',range:50});break;
 }
 // Small variations make each chapter more than a palette change.
 if(chapter>=2 && template!==3 && template!==7){const candidates=[{x:390,y:412},{x:600,y:410},{x:310,y:412}];const c=candidates[template%3];if(!platforms.some(p=>c.x<p.x+p.width&&c.x+34>p.x&&c.y<p.y+p.depth&&c.y+30>p.y))B(c.x,c.y,1+chapter%3);}
 if(chapter>=3 && template!==5){const x=template%2?480:540,y=380; if(!platforms.some(p=>x-25<p.x+p.width&&x+89>p.x&&y-55<p.y+p.depth&&y+14>p.y)){M(x,y,64,'moving',25);row(x+12,y-30,2,32);}}
 // A checkpoint at the start is always safe. Rooms mirror left/right in alternate chapters.
 const mx=(x,w=0)=>960-x-w;
 if(mirror){for(const p of platforms)p.x=mx(p.x,p.width);for(const p of movingPlatforms){p.x=p.baseX=p.previousX=mx(p.x,p.width);}for(const h of hazards){h.x=mx(h.x);if(h.anchorX!=null)h.anchorX=mx(h.anchorX);}for(const f of fruits)f.x=mx(f.x,32);for(const b of boxes)b.x=mx(b.x,34);for(const a of fans)a.x=mx(a.x,48);for(const a of springs)a.x=mx(a.x,28);for(const c of checkpoints)c.x=mx(c.x,64);startX=mx(startX,28);finishX=mx(finishX,64);}
 const quota=Math.ceil(fruits.length*(mode==='easy'?.55:mode==='medium'?.70:.82));
 return {number,biome,world,chapter,template,name:`${chapterNames[chapter]} · ${roomNames[template]}`,tip:roomTips[template],worldWidth:960,platforms,movingPlatforms,hazards,springs,fans,boxes,fruits,checkpoints,finishX,finishY,startX,startY:startFloor-player.height,startFloor,mirror,quota,par:32+chapter*4+(template===9?0:8)};
}

levelData = createLevel(currentLevel, difficulty);

function loadImage(name, path) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve([name, image]);
    image.onerror = () => reject(new Error(`Could not load game asset: assests/${path}`));
    image.src = `assests/${path}`;
  });
}

async function loadAssetManifest() {
  const entries = Object.entries(assetPaths);
  const batch = await Promise.all(entries.map(([name,path])=>loadImage(name,path)));
  batch.forEach(([name,image])=>{assets[name]=image;});
}

function currentBiome() {
  return levelData.biome;
}

function heroAsset(animation) {
  return assets[`hero${heroIndex}_${animation}`];
}

function allPlatforms() {
  return levelData.platforms.concat(levelData.movingPlatforms.filter((platform) => !platform.hidden));
}

function frameImage(targetContext, image, frameWidth, frameHeight, frameIndex, x, y, width, height, flip) {
  const frameCount = Math.max(1, Math.floor(image.width / frameWidth));
  const frame = ((frameIndex % frameCount) + frameCount) % frameCount;
  targetContext.save();
  targetContext.imageSmoothingEnabled = false;
  if (flip) {
    targetContext.translate(x + width, y);
    targetContext.scale(-1, 1);
    targetContext.drawImage(image, frame * frameWidth, 0, frameWidth, frameHeight, 0, 0, width, height);
  } else {
    targetContext.drawImage(image, frame * frameWidth, 0, frameWidth, frameHeight, x, y, width, height);
  }
  targetContext.restore();
}

function updateLabels() {
  const biome = currentBiome();
  const settings = difficultySettings[difficulty];
  sceneLabel.textContent = biome.name;
  sceneProgress.textContent = `LEVEL ${String(currentLevel).padStart(2, "0")} / ${levelCount}`;
  levelEyebrow.textContent = `LEVEL ${String(currentLevel).padStart(2, "0")} · ${difficulty.toUpperCase()}`;
  levelTitle.textContent = levelData.name;
  difficultyBadge.textContent = difficulty.toUpperCase();
  livesLabel.textContent = `♥ ${lives}`;
  scoreLabel.textContent = `SCORE ${String(score).padStart(5, "0")}`;
  fruitCount.textContent = `${collected.size} / ${levelData.fruits.length}`;
  document.querySelectorAll(".difficulty-option").forEach((button) => {
    button.classList.toggle("selected", button.dataset.difficulty === difficulty);
  });
  document.querySelectorAll(".level-card").forEach((button) => {
    button.classList.toggle("selected", Number(button.dataset.level) === currentLevel);
  });
  if (!settings) throw new Error(`Unknown difficulty: ${difficulty}`);
}

function showToast(text) {
  sceneToast.textContent = text;
  sceneToast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => sceneToast.classList.remove("visible"), 1650);
}

function showMenu(mode) {
  menuMode = mode;
  if(mode==="levels") renderLevelGrid();
  paused = true;
  keys.clear();
  gameMenu.hidden = false;
  gameMenu.dataset.mode = mode;
  const eyebrow = document.getElementById("menuEyebrow");
  const title = document.getElementById("menuTitle");
  const copy = document.getElementById("menuCopy");
  const primaryIcon = menuPrimary.querySelector("img");
  const primaryText = menuPrimary.querySelector("span");
  const secondaryIcon = menuSecondary.querySelector("img");
  const secondaryText = menuSecondary.querySelector("span");
  const showPicker = mode === "start";
  difficultyPicker.hidden = !(mode === "start" || mode === "levels");
  characterPicker.hidden = !showPicker;
  levelGridWrap.hidden = mode !== "levels";
  assetGuide.hidden = mode !== "guide";
  guideOpen.hidden = mode !== "start";
  menuTip.hidden = mode === "levels" || mode === "guide";
  menuPrimary.hidden = mode === "guide";
  menuSecondary.hidden = mode === "levels" || mode === "guide";
  menuTertiary.hidden = !(mode === "paused" || mode === "complete" || mode === "gameover");
  pauseButton.setAttribute("aria-label", mode === "paused" ? "Resume game" : "Pause game");
  pauseButton.title = mode === "paused" ? "Resume game" : "Pause game";

  if (mode === "start") {
    eyebrow.textContent = "50 CHALLENGE ROOMS · 5 CHAPTERS · 4 HEROES";
    title.textContent = "Choose your adventure";
    copy.textContent = "Pick a difficulty and hero. Collect fruit to unlock the exit, dodge traps and beat the par time!";
    primaryIcon.src = "assests/Menu/Buttons/Play.png";
    primaryText.textContent = "Start level";
    secondaryIcon.src = "assests/Menu/Buttons/Levels.png";
    secondaryText.textContent = "Choose from 50 levels";
    menuSecondary.hidden = false;
    menuTip.innerHTML = '<kbd>←</kbd><kbd>→</kbd> move <span>·</span> <kbd>↑</kbd> jump <span>·</span> double jump <span>·</span> <kbd>Shift</kbd> dash';
  } else if (mode === "levels") {
    eyebrow.textContent = "THE PIXEL WORLD MAP";
    title.textContent = "Pick a level";
    copy.textContent = "All 50 rooms are available. Your best stars are saved separately for each difficulty.";
    primaryIcon.src = "assests/Menu/Buttons/Back.png";
    primaryText.textContent = "Back to menu";
  } else if (mode === "paused") {
    eyebrow.textContent = "TAKE A BREATHER";
    title.textContent = "Adventure paused";
    copy.textContent = `Stage ${currentLevel} · ${difficultySettings[difficulty].name} · ${collected.size} fruit collected`;
    primaryIcon.src = "assests/Menu/Buttons/Play.png";
    primaryText.textContent = "Resume game";
    secondaryIcon.src = "assests/Menu/Buttons/Restart.png";
    secondaryText.textContent = "Restart level";
    menuTertiary.textContent = "Choose a level";
    menuTip.innerHTML = '<kbd>Esc</kbd> resume <span>·</span> double jump <span>·</span> <kbd>Shift</kbd> dash';
  } else if (mode === "complete") {
    eyebrow.textContent = currentLevel === levelCount ? "FINAL ROOM COMPLETE!" : "LEVEL COMPLETE";
    title.textContent = currentLevel === levelCount ? "Pixel champion!" : "Beautifully done!";
    copy.textContent = `${"★".repeat(earnedStars)}${"☆".repeat(3-earnedStars)} · ${collected.size}/${levelData.fruits.length} fruit · ${score} points · ${levelTime.toFixed(1)}s${levelTime<=levelData.par?" · +500 speed bonus!":""}`;
    primaryIcon.src = currentLevel === levelCount ? "assests/Menu/Buttons/Play.png" : "assests/Menu/Buttons/Next.png";
    primaryText.textContent = currentLevel === levelCount ? "Play again" : "Next level";
    secondaryIcon.src = "assests/Menu/Buttons/Restart.png";
    secondaryText.textContent = "Replay this level";
    menuTertiary.textContent = "Choose a level";
  } else if (mode === "gameover") {
    eyebrow.textContent = "TRY ANOTHER ROUTE";
    title.textContent = "Out of hearts!";
    copy.textContent = `Stage ${currentLevel} is ready for another try. Pick an easier mode or restart.`;
    primaryIcon.src = "assests/Menu/Buttons/Restart.png";
    primaryText.textContent = "Try again";
    secondaryIcon.src = "assests/Menu/Buttons/Levels.png";
    secondaryText.textContent = "Choose a level";
    menuTertiary.textContent = "Change difficulty";
  } else if (mode === "guide") {
    eyebrow.textContent = "YOUR SPRITE COLLECTION";
    title.textContent = "Field guide";
    copy.textContent = "A peek at the wonderful characters and scenes packed into your asset collection.";
  }
}

function hideMenu() {
  gameMenu.hidden = true;
  paused = false;
  keys.clear();
  pauseButton.setAttribute("aria-label", "Pause game");
  pauseButton.title = "Pause game";
  canvas.focus({ preventScroll: true });
}

function resetPlayer() {
  keys.clear();
  player.x = levelData.startX;
  player.dashUsed=false; player.dashTime=0; player.squash=0; player.surface=null; combo=0; lastFruit=-99; damageCount=0; earnedStars=0; musicStep=0; nextNote=0; dustClock=0; popups.length=0; fruitEffects.length=0;
  player.y = levelData.startY;
  player.velocityX = 0;
  player.velocityY = 0;
  player.facing = levelData.mirror?-1:1;
  player.checkpointX = levelData.startX;
  player.checkpointY = levelData.startY;
  player.coyoteTime = 0.12;
  player.jumpBuffer = 0;
  player.jumpCount = 0;
  player.wallSide = 0;
  player.standingPlatformId = null;
  player.invulnerable = 0;
  player.grounded = true;
  player.animation = "idle";
  player.animationFrame = 0;
  player.animationTimer = 0;
  cameraX = 0;
  levelTime = 0; nextGateHint=0;
  shakeTime = 0;
  particles.length = 0;
  projectiles.length = 0;
  confetti = [];
  levelData.movingPlatforms.forEach((platform) => {
    platform.x = platform.baseX;
    platform.previousX = platform.baseX;
    platform.y = platform.baseY;
    platform.triggered = false;
    platform.dropSpeed = 0;
    platform.resetTimer = 0;
    platform.hidden = false;
  });
  levelData.hazards.forEach((hazard) => { hazard.timer = 1 + hazard.phase; });
  levelData.checkpoints.forEach((checkpoint) => { checkpoint.active = false; });
  levelData.boxes.forEach((box) => { box.hitAt = -1; box.broken = false; });
  levelData.springs.forEach((spring) => { spring.activeUntil = 0; });
}

function startLevel(number, begin = true) {
  currentLevel = Math.max(1, Math.min(levelCount, number));
  levelData = createLevel(currentLevel, difficulty);
  collected.clear();
  score=0;
  lives = difficultySettings[difficulty].lives;
  finished = false;
  resetPlayer();
  updateLabels();
  if (begin) {
    started = true;
    pauseButton.disabled = false;
    hideMenu();
    showToast(`${levelData.name} · ${difficultySettings[difficulty].name}`);
    playSound("start");
  }
}

function selectLevel(number) {
  startLevel(number, true);
}

function setDifficulty(value) {
  if (!difficultySettings[value]) return;
  difficulty = value;
  saveProgress();
  levelData = createLevel(currentLevel, difficulty);
  lives = difficultySettings[difficulty].lives;
  collected.clear();
  resetPlayer();
  updateLabels();
  if (menuMode === "levels") renderLevelGrid();
}

function changeLevel(direction) {
  const previousMenu = menuMode;
  const nextLevel = ((currentLevel - 1 + direction + levelCount) % levelCount) + 1;
  startLevel(nextLevel, started && !paused);
  if (paused) {
    showMenu(!started ? "start" : previousMenu === "levels" ? "levels" : "paused");
  }
}

function renderLevelGrid() {
  levelGrid.replaceChildren();
  for (let level = 1; level <= levelCount; level += 1) {
    const button = document.createElement("button");
    const image = document.createElement("img");
    const number = String(level).padStart(2, "0");
    button.type = "button";
    button.className = "level-card";
    button.dataset.level = String(level);
    button.setAttribute("aria-label", `Play level ${level}`);
    const info=stageInfo(level), best=records[recordKey(level)]?.stars||0;
    button.title=`${chapterNames[info.chapter]}: ${roomNames[info.template]}`;
    image.src = `assests/Menu/Levels/${number}.png`;
    image.alt = "";
    image.loading = "lazy";
    const label = document.createElement("span");
    label.textContent = number;
    const stars=document.createElement("small"); stars.className="level-stars"; stars.textContent="★".repeat(best)+"☆".repeat(3-best);
    const name=document.createElement("small"); name.textContent=info.plan.names[info.stage];
    button.style.setProperty("--world",info.biome.tint);
    if(info.template===0){const heading=document.createElement("h3"); heading.className="world-heading";heading.textContent=chapterNames[info.chapter];levelGrid.append(heading);}
    button.append(image,label,name,stars);
    button.addEventListener("click", () => selectLevel(level));
    levelGrid.append(button);
  }
  updateLabels();
}

function chooseHero(direction) {
  heroIndex = (heroIndex + direction + characters.length) % characters.length;
  saveProgress();
  document.getElementById("heroName").textContent = characters[heroIndex].name;
  document.getElementById("heroPosition").textContent = `HERO ${heroIndex + 1} / ${characters.length}`;
  drawAvatarPreview(performance.now());
}

function spawnParticles(x, y, count, color, spread, upwardSpeed, size, useConfetti = false) {
  for (let index = 0; index < count; index += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 25 + Math.random() * spread;
    particles.push({
      x, y,
      velocityX: Math.cos(angle) * speed,
      velocityY: -Math.random() * upwardSpeed,
      life: 0.3 + Math.random() * 0.35,
      maxLife: 0.65,
      size: size * (0.65 + Math.random() * 0.7),
      color,
      useConfetti,
      frame: Math.floor(Math.random() * 8)
    });
  }
}

function playSound(type) {
  if (!soundEnabled) return;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;
  if (!audioContext) audioContext = new AudioContextClass();
  if (audioContext.state === "suspended") audioContext.resume();
  const tones = { jump: [440, 620], fruit: [660, 880], hit: [180, 110], start: [392, 523], win: [523, 659, 784] };
  const sequence = tones[type] || tones.jump;
  sequence.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const start = audioContext.currentTime + index * 0.07;
    oscillator.type = "square";
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.035, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.095);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.1);
  });
}

function updateSpecialPlatforms(delta, now) {
  for (const platform of levelData.movingPlatforms) {
    platform.previousX = platform.x; platform.previousY=platform.y;
    if (platform.kind === "moving") {
      if(platform.vertical)platform.y=platform.baseY+Math.sin(now*1.65+platform.phase)*platform.range;else platform.x = platform.baseX + Math.sin(now * 1.65 + platform.phase) * platform.range;
    } else if (platform.hidden) {
      platform.resetTimer -= delta;
      if (platform.resetTimer <= 0) {
        platform.y = platform.baseY;
        platform.triggered = false;
        platform.hidden = false;
        platform.dropSpeed = 0;
      }
    } else if (platform.triggered) {
      if (platform.resetTimer > 0) {
        platform.resetTimer -= delta;
      } else {
        platform.dropSpeed += 1200 * delta;
        platform.y += platform.dropSpeed * delta;
        if (platform.y > sceneHeight + 40) {
          platform.hidden = true;
          platform.resetTimer = 2.4;
        }
      }
    }
    if (player.grounded && player.standingPlatformId === platform.id) {
      player.x += platform.x - platform.previousX;
      player.y += platform.y-platform.previousY;
    }
  }
}

function spawnArrow(hazard) {
  const direction = player.x < hazard.x ? -1 : 1;
  projectiles.push({
    x: hazard.x,
    y: hazard.surfaceY - 30,
    velocityX: direction * 250,
    direction,
    life: 4,
    hit: false
  });
}

function updateArrowTraps(delta) {
  for (const hazard of levelData.hazards) {
    if (hazard.type !== "arrow") continue;
    hazard.timer -= delta;
    if (hazard.timer <= 0) {
      spawnArrow(hazard);
      hazard.timer = 2.2 + hazard.phase % 1.4;
    }
  }
}

function updateProjectiles(delta) {
  for (let index = projectiles.length - 1; index >= 0; index -= 1) {
    const projectile = projectiles[index];
    projectile.x += projectile.velocityX * delta;
    projectile.life -= delta;
    if(levelData.platforms.some(p=>projectile.x>p.x&&projectile.x<p.x+p.width&&projectile.y>p.y&&projectile.y<p.y+p.depth))projectile.life=0;
    if (projectile.life>0 && !projectile.hit && player.invulnerable <= 0 &&
      player.x < projectile.x + 11 && player.x + player.width > projectile.x - 11 &&
      player.y < projectile.y + 11 && player.y + player.height > projectile.y - 11) {
      projectile.hit = true;
      projectile.life = 0.12;
      takeDamage();
    }
    if (projectile.life <= 0 || projectile.x < cameraX - 100 || projectile.x > cameraX + sceneWidth + 100) {
      projectiles.splice(index, 1);
    }
  }
}

function update(delta) {
  if (!started || paused || finished) return;
  levelTime += delta;
  player.invulnerable = Math.max(0, player.invulnerable - delta);
  updateSpecialPlatforms(delta, levelTime);

  const left = keys.has("ArrowLeft") || keys.has("a") || keys.has("A");
  const right = keys.has("ArrowRight") || keys.has("d") || keys.has("D");
  const direction = (right ? 1 : 0) - (left ? 1 : 0);
  const wasGrounded = player.grounded;
  if (wasGrounded) player.coyoteTime = 0.12;
  else player.coyoteTime = Math.max(0, player.coyoteTime - delta);

  const surface=player.surface;
  const targetVelocity = direction * maxSpeed * (surface==="mud"?.67:surface==="sand"?.83:1);
  const acceleration = direction ? (player.grounded ? 2100 : 1350) : (player.grounded ? 2350 : 520);
  if(player.dashTime>0){player.dashTime=Math.max(0,player.dashTime-delta);player.velocityX=player.facing*650;player.velocityY=0;}else player.velocityX = approach(player.velocityX, targetVelocity, acceleration * delta * (surface==="ice"?.22:1));
  if (Math.abs(player.velocityX) < 1) player.velocityX = 0;
  if (direction && player.dashTime<=0) player.facing = direction;
  if (player.jumpBuffer > 0 && player.dashTime<=0) {
    if (player.grounded || (player.coyoteTime > 0 && player.jumpCount === 0) || player.jumpCount === 1 || player.wallSide !== 0) {
      performJump();
    }
    player.jumpBuffer = Math.max(0, player.jumpBuffer - delta);
  }

  const previousX = player.x;
  const previousY = player.y;
  const previousBottom = player.y + player.height;
  player.x = Math.max(16, Math.min(levelData.worldWidth - player.width - 16, player.x + player.velocityX * delta));
  player.wallSide = 0;
  for (const platform of allPlatforms()) {
    const verticalOverlap = player.y + player.height > platform.y + 5 && player.y < platform.y + platform.depth;
    if (!verticalOverlap) continue;
    if (player.velocityX > 0 && previousX + player.width <= platform.x && player.x + player.width > platform.x) {
      player.x = platform.x - player.width;
      player.velocityX = 0;
      player.wallSide = 1;
    } else if (player.velocityX < 0 && previousX >= platform.x + platform.width && player.x < platform.x + platform.width) {
      player.x = platform.x + platform.width;
      player.velocityX = 0;
      player.wallSide = -1;
    }
  }

  player.y += player.velocityY * delta;
  if(player.y<88){player.y=88;player.velocityY=Math.max(0,player.velocityY);}
  player.velocityY += gravity * delta;
  player.grounded = false;
  player.surface=null;
  player.standingPlatformId = null;
  let landing = null;

  for (const platform of allPlatforms()) {
    const overlapsX = player.x + player.width > platform.x && player.x < platform.x + platform.width;
    const bottom = player.y + player.height;
    if (overlapsX && player.velocityY >= 0 && previousBottom <= platform.y + 5 && bottom >= platform.y) {
      if (!landing || platform.y < landing.y) landing = platform;
    }
    const previousTop = previousY;
    if (overlapsX && player.velocityY < 0 && platform.depth > 14 &&
      previousTop >= platform.y + platform.depth && player.y <= platform.y + platform.depth) {
      player.y = platform.y + platform.depth;
      player.velocityY = 0;
    }
  }

  if (landing) {
    player.y = landing.y - player.height;
    player.velocityY = 0;
    player.grounded = true;
    player.surface=landing.surface;player.dashUsed=false;player.dashTime=0;
    if(!wasGrounded)player.squash=.14;
    player.jumpCount = 0;
    player.coyoteTime = 0.12;
    player.standingPlatformId = landing.id;
    if (!wasGrounded) spawnParticles(player.x + player.width / 2, landing.y, 5, "#f7fff8", 65, 38, 3);
    if (landing.kind === "falling") {
      if(!landing.triggered){landing.triggered = true; landing.resetTimer = 0.45;}
    }
    const spring = levelData.springs.find((item) => player.x + player.width > item.x && player.x < item.x + 28 && Math.abs(item.y+27-landing.y)<5);
    if (spring && spring.activeUntil <= levelTime) {
      player.velocityY = -difficultySettings[difficulty].jump * 1.18;
      player.grounded = false;
      player.jumpCount = 1;
      spring.activeUntil = levelTime + 0.35;
      showToast("Boing! Super bounce!");
      playSound("jump");
    }
  }

  collideWithBoxes(previousY);
  applyFans(delta);
  checkHazards();
  updateArrowTraps(delta);
  updateProjectiles(delta);
  updateCheckpoints();
  collectFruits();
  updateCrates();

  if (player.y > sceneHeight + 80){player.invulnerable=0;takeDamage();}
  const atExit=Math.abs(player.x+player.width/2-(levelData.finishX+32))<36 && Math.abs(player.y+player.height-levelData.finishY)<24;
  if(!paused&&atExit){if(collected.size>=levelData.quota)completeLevel();else if(levelTime>nextGateHint){showToast(`Collect ${levelData.quota-collected.size} more fruit to open the exit!`);nextGateHint=levelTime+2;}}
  player.squash=Math.max(0,(player.squash||0)-delta);
  if(player.grounded && Math.abs(player.velocityX)>60 && levelTime>dustClock){dustClock=levelTime+.08;spawnParticles(player.x+14,player.y+33,2,"#f5fff8",35,35,4);particles.slice(-2).forEach(p=>p.sprite=player.surface?player.surface+"Particle":"dust");}
  updateMusic();

  const targetCamera = player.x + player.width / 2 - sceneWidth * 0.5 + player.facing*95;
  cameraX += (Math.max(0, Math.min(levelData.worldWidth - sceneWidth, targetCamera)) - cameraX) * Math.min(1, delta * 8);
  updateParticles(delta);
  updateAnimation(delta);
  shakeTime = Math.max(0, shakeTime - delta);
}

function approach(value, target, amount) {
  return value < target ? Math.min(value + amount, target) : Math.max(value - amount, target);
}

function performJump() {
  if (player.wallSide && !player.grounded) {
    player.velocityY = -difficultySettings[difficulty].jump * 0.95;
    player.velocityX = -player.wallSide * 310;
    player.facing = -player.wallSide;
    player.jumpCount = 1;
    player.animation = "wallJump";
    showToast("Wall jump!");
  } else if (player.grounded || (player.coyoteTime > 0 && player.jumpCount === 0)) {
    player.jumpCount = 1;
    player.velocityY = -difficultySettings[difficulty].jump;
    player.animation = "jump";
    playSound("jump");
    spawnParticles(player.x + player.width / 2, player.y + player.height, 7, "#f5fff8", 90, 75, 4);
  } else if (player.jumpCount < 2) {
    player.jumpCount = 2;
    player.velocityY = -difficultySettings[difficulty].jump * 0.9;
    player.animation = "doubleJump";
    playSound("jump");
    spawnParticles(player.x + player.width / 2, player.y + player.height / 2, 9, "#ffe89b", 125, 120, 4);
    showToast("Double jump!");
  }
  player.grounded = false;
  player.squash=.12;
  player.coyoteTime = 0;
  player.jumpBuffer = 0;
  player.animationFrame = 0;
  player.animationTimer = 0;
}

function collideWithBoxes(previousY) {
  for (const box of levelData.boxes) {
    if (box.broken) continue;
    const overlapsX = player.x + player.width > box.x && player.x < box.x + 28;
    const crossedBottom = player.velocityY < 0 && previousY >= box.y + 24 && player.y <= box.y + 24;
    if ((overlapsX && crossedBottom)||(player.dashTime>0&&overlapsPlayer({x:box.x,y:box.y,width:34,height:30}))) {
      box.broken = true;
      box.hitAt = levelTime;
      if(crossedBottom){player.y = box.y + 24;player.velocityY = 0;}
      score += 50;
      updateLabels();
      spawnParticles(box.x + 14, box.y + 12, 8, "#f8d880", 100, 95, 4);
      playSound("fruit");
      showToast("Crate smashed! +50");
    }
  }
}

function applyFans(delta) {
  for (const fan of levelData.fans) {
    const withinColumn = player.x + player.width > fan.x - 25 && player.x < fan.x + 70;
    const aboveFan = player.y + player.height < fan.y + 22 && player.y + player.height > fan.y - 150;
    if (withinColumn && aboveFan && fanActive(fan)) player.velocityY = Math.max(-460,player.velocityY-2550*delta);
  }
}

function rockPhase(h,now){return (now/1000*(h.speed||1)+h.phase)%3.4;}
function hazardRect(h,now) {
 const y=h.surfaceY,x=h.x;
 switch(h.type){
 case 'spikes':return {x:x-24,y:y-16,width:48,height:16};
 case 'fire':return {x:x-16,y:y-48,width:32,height:48};
 case 'saw':{const wave=Math.sin(now/600*h.speed+h.phase)*(h.range??24);return {x:x+(h.axis==='y'?0:wave)-27,y:y-48+(h.axis==='y'?wave:0),width:54,height:54};}
 case 'ball':{const angle=Math.sin(now/800*h.speed+h.phase)*1.05,len=h.length??95;return {x:(h.anchorX??x)+Math.sin(angle)*len-22,y:(h.anchorY??(y-180))+Math.cos(angle)*len-22,width:44,height:44};}
 case 'rock':{const t=rockPhase(h,now), drop=t<1.1?0:t<1.45?(t-1.1)/.35:t<2.1?1:Math.max(0,1-(t-2.1)/1.05);return {x:x-21,y:y-42-(h.travel??100)*(1-drop),width:42,height:42};}
 case 'spikeHead':return {x:x+Math.sin(now/700*h.speed+h.phase)*(h.range??30)-27,y:y-52,width:54,height:52};
 case 'block':return {x:x-18,y:y-36,width:36,height:36};
 default:return null;
 }
}

function overlapsPlayer(rect) {
  return rect && player.x + player.width - 5 > rect.x && player.x + 5 < rect.x + rect.width &&
    player.y + player.height - 4 > rect.y && player.y + 4 < rect.y + rect.height;
}

function checkHazards() {
  for (const hazard of levelData.hazards) {
    if (hazard.type === "arrow" || hazard.broken || (hazard.type==='fire'&&!fireActive(hazard)) || (hazard.type==='saw'&&!sawActive(hazard))) continue;
    if(hazard.type==='rock'){const t=rockPhase(hazard,levelTime*1000);if(t>=1.45&&t<1.53&&!hazard.slammed){hazard.slammed=true;if(Math.abs(player.x-hazard.x)<450){shakeTime=.16;shakeStrength=4;spawnParticles(hazard.x,hazard.surfaceY,10,'#b5a28a',90,75,4);}}if(t<1.45||t>2.1)hazard.slammed=false;}
    if(hazard.type==='block'&&(player.dashTime>0||player.velocityY>150&&player.y+player.height<hazard.surfaceY-12)&&overlapsPlayer(hazardRect(hazard,levelTime*1000))){hazard.broken=true;hazard.hitAt=levelTime;hazard.breakSide=player.dashTime>0?'Side':'Top';if(hazard.breakSide==='Top')player.velocityY=-360;score+=75;updateLabels();continue;}
    if (player.invulnerable<=0 && overlapsPlayer(hazardRect(hazard, levelTime * 1000))) {
      hazard.hitAt=levelTime;hazard.hitSide=player.y+player.height<hazardRect(hazard,levelTime*1000).y+16?"Top":player.y>hazardRect(hazard,levelTime*1000).y+26?"Bottom":player.x<hazard.x?"Left":"Right";
      takeDamage();
      return;
    }
  }
}

function updateCheckpoints() {
  for (const checkpoint of levelData.checkpoints) {
    if (!checkpoint.active && Math.abs(player.x-checkpoint.x)<65 && Math.abs(player.y+player.height-checkpoint.platformY)<50) {
      checkpoint.active = true; checkpoint.activatedAt=levelTime;
      player.checkpointX = checkpoint.x;
      player.checkpointY = checkpoint.platformY - player.height;
      showToast("Checkpoint saved!");
    }
  }
}

function collectFruits() {
  levelData.fruits.forEach((fruit, index) => {
    if (collected.has(index)) return;
    const nearX = Math.abs(player.x + player.width / 2 - fruit.x - 16) < 30;
    const nearY = Math.abs(player.y + player.height / 2 - fruit.y - 16) < 30;
    if (!nearX || !nearY) return;
    collected.add(index);
    combo=levelTime-lastFruit<=2.5?Math.min(5,combo+1):1;lastFruit=levelTime;
    const points=100*combo;score+=points;
    popups.push({x:fruit.x+16,y:fruit.y,text:`+${points} ×${combo}`,time:levelTime});fruitEffects.push({x:fruit.x,y:fruit.y,time:levelTime});
    updateLabels();
    collectible.classList.remove("pulse");
    requestAnimationFrame(() => collectible.classList.add("pulse"));
    setTimeout(() => collectible.classList.remove("pulse"), 260);
    spawnParticles(fruit.x + 16, fruit.y + 16, 11, "#ffd26b", 145, 140, 4);
    playSound("fruit");
    // Floating combo score appears directly above the collected fruit.
  });
}

function takeDamage() {
  if (player.invulnerable > 0 || paused || finished) return;
  lives -= 1; damageCount++; combo=0;lastFruit=-99;
  fruitEffects.push({x:player.x-22,y:player.y-25,time:levelTime,vanish:true});
  player.dashTime=0;player.dashUsed=false;
  updateLabels();
  playSound("hit");
  shakeTime = 0.2;
  shakeStrength = 6;
  spawnParticles(player.x + player.width / 2, player.y + player.height / 2, 8, "#ff9b9b", 130, 110, 4);
  if (lives <= 0) {
    showMenu("gameover");
    return;
  }
  player.x = player.checkpointX;
  player.y = player.checkpointY;
  player.velocityX = 0;
  player.velocityY = 0;
  player.jumpCount = 0;
  player.grounded = false;
  player.invulnerable = 1.35;
  player.animation = "hit";
  player.animationFrame = 0;
  showToast("Ouch! Back to your checkpoint.");
}

function updateCrates() {
  levelData.boxes.forEach((box) => {
    if (box.broken && levelTime - box.hitAt > 0.28) box.hidden = true;
  });
}

function completeLevel() {
  if(finished||paused)return;
  finished = true;
  score += lives * 50;
  if(levelTime<=levelData.par)score+=500;
  earnedStars=1+Number(collected.size===levelData.fruits.length)+Number(damageCount===0);
  const key=recordKey(), old=records[key]||{};records[key]={stars:Math.max(old.stars||0,earnedStars),score:Math.max(old.score||0,score),time:Math.min(old.time||Infinity,levelTime)};saveProgress();
  updateLabels();
  confetti = Array.from({ length: 42 }, () => ({
    x: cameraX + Math.random() * sceneWidth,
    y: -Math.random() * sceneHeight * 0.6,
    velocityX: (Math.random() - 0.5) * 90,
    velocityY: 70 + Math.random() * 140,
    frame: Math.floor(Math.random() * 8),
    life: 3
  }));
  playSound("win");
  showMenu("complete");
}

function updateParticles(delta) {
  particles.forEach((particle) => {
    particle.x += particle.velocityX * delta;
    particle.y += particle.velocityY * delta;
    particle.velocityY += 340 * delta;
    particle.life -= delta;
  });
  for (let index = particles.length - 1; index >= 0; index -= 1) {
    if (particles[index].life <= 0) particles.splice(index, 1);
  }
  confetti.forEach((piece) => {
    piece.x += piece.velocityX * delta;
    piece.y += piece.velocityY * delta;
    piece.life -= delta;
  });
  confetti = confetti.filter((piece) => piece.life > 0 && piece.y < sceneHeight + 30);
}

function updateAnimation(delta) {
  let nextAnimation = "idle";
  if (player.invulnerable > 1.1) nextAnimation = "hit";
  else if (!player.grounded) {
    if (player.wallSide) nextAnimation = "wallJump";
    else if (player.jumpCount > 1 && player.velocityY < 130) nextAnimation = "doubleJump";
    else nextAnimation = player.velocityY < 40 ? "jump" : "fall";
  } else if (Math.abs(player.velocityX) > 45) nextAnimation = "run";
  if (player.animation !== nextAnimation) {
    player.animation = nextAnimation;
    player.animationFrame = 0;
    player.animationTimer = 0;
  }
  const image = heroAsset(player.animation);
  const frames = Math.max(1, Math.floor(image.width / 32));
  player.animationTimer += delta * 1000;
  while (player.animationTimer >= frameDuration) {
    player.animationTimer -= frameDuration;
    player.animationFrame = (player.animationFrame + 1) % frames;
  }
}

function drawBackground(now) {
 const b=currentBiome();context.fillStyle='#202031';context.fillRect(0,0,960,540);
 context.save();context.beginPath();context.rect(16,80,928,448);context.clip();
 context.fillStyle=b.tint;context.fillRect(16,80,928,448);
 const img=assets[b.background];if(img){context.globalAlpha=.90;for(let x=16;x<944;x+=96)for(let y=80;y<528;y+=96)context.drawImage(img,x,y,96,96);}
 const shade=context.createLinearGradient(0,80,0,528);shade.addColorStop(0,'rgba(255,255,255,.10)');shade.addColorStop(1,'rgba(25,25,45,.13)');context.globalAlpha=1;context.fillStyle=shade;context.fillRect(16,80,928,448);context.restore();
}
function drawTerrainPlatform(p){
 const terrain=assets.terrain, styles={stone:[0,0],brick:[272,64],metal:[192,64]};
 const [tx,ty]=styles[p.material]||[96,(levelData.world%3)*64];
 const unit=32;const sx=Math.round(p.x-cameraX);
 for(let x=0;x<p.width;x+=unit){const w=Math.min(unit,p.width-x),col=x===0?0:x+unit>=p.width?32:16;
  for(let y=0;y<p.depth;y+=unit){const h=Math.min(unit,p.depth-y),row=y===0?0:y+unit>=p.depth?32:16;
   // Brick atlas is a single repeating surface. Stone floor uses the top border row.
   const ax=p.material==='brick'?272+(Math.floor(x/unit)%2)*16:p.material==='stone'?16:tx+col;
   const ay=p.material==='brick'?64+(Math.floor(y/unit)%2)*16:p.material==='stone'?0:ty+row;
   if(p.material==='stone'){context.fillStyle='#494858';context.fillRect(sx+x,p.y+y,w,h);}
   context.drawImage(terrain,ax,ay,16,16,sx+x,p.y+y,w,h);}
  if(p.surface){const off={sand:0,mud:64,ice:128}[p.surface];context.drawImage(assets.mudIceTile,off+16,0,16,6,sx+x,p.y,w,8);}
 }
}
function drawPlatforms(now) {
  levelData.platforms.forEach(drawTerrainPlatform);
  levelData.movingPlatforms.filter((platform) => !platform.hidden).forEach((platform) => {
    const x = Math.round(platform.x - cameraX);
    if (x + platform.width < -50 || x > sceneWidth + 50) return;
    const sheet = platform.kind === "falling" ? (platform.triggered?assets.fallingOff:assets.fallingOn) : (Math.abs(Math.cos(levelTime*1.65+platform.phase))<.15?(currentLevel%2?assets.platformBrownOff:assets.platformGrayOff):(currentLevel%2?assets.platformBrown:assets.platformGray));
    const frameHeight = platform.kind === "falling" ? 10 : 8;
    const frame = Math.floor(now / frameDuration);
    for(let dx=0;dx<platform.width;dx+=32)frameImage(context,sheet,32,frameHeight,frame,x+dx,platform.y,Math.min(32,platform.width-dx),14,false);
    for (let chainX = x + 12; chainX < x + platform.width; chainX += 32) {
      context.drawImage(assets.platformChain, chainX, platform.y - 24, 8, 24);
    }
  });
}

function drawCollectibles(now) {
  levelData.fruits.forEach((fruit, index) => {
    if (collected.has(index)) return;
    const x = Math.round(fruit.x - cameraX);
    if (x < -40 || x > sceneWidth + 40) return;
    const image = assets[`fruit_${fruit.type.toLowerCase()}`];
    const bob = Math.sin(now / 300 + fruit.phase) * 4;
    const pulse = 1 + Math.sin(now / 230 + fruit.phase) * 0.045;
    frameImage(context, image, 32, 32, Math.floor(now / frameDuration), x + 16 - 16 * pulse, fruit.y + bob + 16 - 16 * pulse, 32 * pulse, 32 * pulse, false);
  });
}

function drawHazards(now) {
 const frame=Math.floor(now/frameDuration), time=levelTime*1000;
 for(const h of levelData.hazards){const x=h.x-cameraX,y=h.surfaceY,r=hazardRect(h,time);if(x<-120||x>sceneWidth+120)continue;
 const draw=(im,w,hh,rect=r)=>frameImage(context,im,w,hh,frame,rect.x-cameraX,rect.y,rect.width,rect.height,false);
 if(h.type==='spikes'){for(let i=0;i<3;i++)context.drawImage(assets.spikes,x-24+i*16,y-16,16,16);}
 else if(h.type==='fire'){if(fireActive(h))draw(levelTime-h.hitAt<.22?assets.fireHit:assets.fireOn,16,32);else frameImage(context,assets.fireOff,16,32,0,x-16,y-48,32,48,false);}
 else if(h.type==='saw'||h.type==='ball'){
  const chain=h.type==='saw'?assets.sawChain:assets.spikedBallChain, cx=r.x+r.width/2-cameraX,cy=r.y+r.height/2;
  const ax=(h.anchorX??h.x)-cameraX,ay=h.anchorY??(h.surfaceY-140),dist=Math.hypot(cx-ax,cy-ay);for(let k=0;k<dist;k+=10){let f=k/Math.max(1,dist);context.drawImage(chain,ax+(cx-ax)*f-4,ay+(cy-ay)*f-4,8,8);}context.fillStyle='#40354a';context.fillRect(ax-5,ay-5,10,10);
  draw(h.type==='saw'?(sawActive(h)?assets.sawOn:assets.sawOff):assets.spikedBall,h.type==='saw'?38:28,h.type==='saw'?38:28);
 }else if(h.type==='arrow')frameImage(context,assets.arrowIdle,18,18,frame,x-12,y-28,24,24,false);
 else if(h.type==='rock'){const t=rockPhase(h,time);draw(levelTime-h.hitAt<.2?assets['rock'+h.hitSide+'Hit']:t>1.45&&t<2.1?assets.rockBottomHit:t>1&&t<1.45?assets.rockBlink:assets.rockIdle,42,42);}
 else if(h.type==='spikeHead')draw(levelTime-h.hitAt<.2?assets['spikeHead'+h.hitSide+'Hit']:Math.abs(Math.sin(time/700+h.phase))>.95?assets.spikeHeadBlink:assets.spikeHeadIdle,54,52);
 else if(h.type==='block'){if(!h.broken)draw(assets.blockIdle,22,22);else if(levelTime-h.hitAt<.10){draw(assets['blockHit'+h.breakSide],22,22);}else if(levelTime-h.hitAt<.4){const t=(levelTime-h.hitAt)*60;draw(assets.blockPart1,22,22,{...r,x:r.x-t,y:r.y+t,width:22,height:22});draw(assets.blockPart2,22,22,{...r,x:r.x+18+t,y:r.y+t,width:22,height:22});}}
 }
 projectiles.forEach(p=>frameImage(context,p.hit?assets.arrowHit:assets.arrowIdle,18,18,frame,p.x-11-cameraX,p.y-11,22,22,p.direction>0));
}

function drawMechanisms(now) {
  levelData.springs.forEach((spring) => {
    const jumping = spring.activeUntil > levelTime;
    frameImage(context, jumping ? assets.trampolineJump : assets.trampolineIdle, 28, 28, Math.floor(now / frameDuration), spring.x - cameraX, spring.y, 28, 28, false);
  });

  levelData.fans.forEach((fan) => {
    const x = fan.x - cameraX;
    context.save();
    context.globalAlpha = 0.1 + (Math.sin(now / 130 + fan.phase) + 1) * 0.08;
    context.fillStyle = "#e9fbff";
    context.beginPath();
    context.moveTo(x + 12, fan.y);
    context.lineTo(x - 15, fan.y - 145);
    context.lineTo(x + 60, fan.y - 145);
    context.lineTo(x + 36, fan.y);
    context.fill();
    context.restore();
    frameImage(context, fanActive(fan)?assets.fanOn:assets.fanOff, 24, 8, Math.floor(now / frameDuration), x, fan.y, 48, 16, false);
  });
}

function drawBoxes() {
  levelData.boxes.forEach((box) => {
    if (box.hidden) return;
    const idle = assets[`box${box.variant}Idle`];
    const hit = assets[`box${box.variant}Hit`];
    const broken = assets[`box${box.variant}Break`];
    if (box.broken) {
      frameImage(context, broken, 28, 24, Math.floor((levelTime - box.hitAt) * 16), box.x - cameraX, box.y, 34, 30, false);
    } else if (box.hitAt >= 0 && levelTime - box.hitAt < 0.18) {
      frameImage(context, hit, 28, 24, Math.floor((levelTime - box.hitAt) * 18), box.x - cameraX, box.y, 34, 30, false);
    } else {
      frameImage(context, idle, 28, 24, 0, box.x - cameraX, box.y, 34, 30, false);
    }
  });
}

function drawCheckpoints(now) {
  frameImage(context, levelTime<1?assets.startMoving:assets.start, 64, 64, Math.floor(now / frameDuration), levelData.startX-18-cameraX, levelData.startFloor-64, 64, 64, false);
  levelData.checkpoints.forEach((checkpoint) => {
    const image = checkpoint.active ? (levelTime-(checkpoint.activatedAt||0)<1.3?assets.checkpointOut:assets.checkpointIdle) : assets.checkpointEmpty;
    frameImage(context, image, 64, 64, Math.floor(now / frameDuration), checkpoint.x - cameraX, checkpoint.y, 64, 64, false);
  });
}

function drawFinish(now){
 const ready=collected.size>=levelData.quota,x=levelData.finishX,y=levelData.finishY;
 context.save();context.globalAlpha=ready?.25:.12;context.fillStyle=ready?'#6dff95':'#ffdd68';context.fillRect(x+5,y-72,54,72);context.restore();
 frameImage(context,finished?assets.finishPressed:assets.finish,64,64,Math.floor(now/frameDuration),x,y-64,64,64,false);
 context.save();context.textAlign='center';context.font='bold 13px monospace';context.lineWidth=3;context.strokeStyle='#29263a';context.fillStyle=ready?'#a7ffc0':'#ffe08b';const label=ready?'EXIT OPEN':'NEED '+Math.max(0,levelData.quota-collected.size);context.strokeText(label,x+32,y-76);context.fillText(label,x+32,y-76);context.restore();
}
function drawLivesAndBorder(){const terrain=assets.terrain;const ty=(levelData.chapter%3)*64;for(let x=0;x<960;x+=32){context.drawImage(terrain,16,ty,16,16,x,72,32,16);context.drawImage(terrain,16,ty+32,16,16,x,528,32,12);}for(let y=88;y<528;y+=32){context.drawImage(terrain,0,ty+16,16,16,0,y,16,Math.min(32,528-y));context.drawImage(terrain,32,ty+16,16,16,944,y,16,Math.min(32,528-y));}}
function drawParticles() {
  particles.forEach((particle) => {
    context.save();
    context.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    if (particle.useConfetti) {
      frameImage(context, assets.confetti, 16, 16, particle.frame, particle.x - cameraX, particle.y, particle.size * 2, particle.size * 2, false);
    } else if(particle.sprite && assets[particle.sprite]) {
      context.drawImage(assets[particle.sprite],particle.x-cameraX,particle.y,particle.size*2,particle.size*2);
    } else {
      context.fillStyle = particle.color;
      context.fillRect(Math.round(particle.x - cameraX), Math.round(particle.y), particle.size, particle.size);
    }
    context.restore();
  });
  confetti.forEach((piece) => frameImage(context, assets.confetti, 16, 16, piece.frame, piece.x - cameraX, piece.y, 26, 26, false));
}

function drawPlayer(now) {
  if (player.invulnerable > 0 && Math.floor(now / 90) % 2 === 0) return;
  if (player.grounded) {
    context.save();
    context.globalAlpha = 0.22;
    context.drawImage(assets.shadow, player.x - cameraX - 4, player.y + player.height - 5, 36, 12);
    context.restore();
  }
  const image = heroAsset(player.animation);
  const frame = player.grounded && player.animation === "idle" ? Math.floor(now / frameDuration) : player.animationFrame;
  const stretch=player.squash>0?(player.grounded?.78:1.18):player.dashTime>0?.80:1;
  const w=48/stretch,h=48*stretch;
  frameImage(context,image,32,32,frame,Math.round(player.x-cameraX+14-w/2),Math.round(player.y+41-h),w,h,player.facing<0);
  if (player.invulnerable > 0.9) {
    frameImage(context, assets.appearing, 96, 96, Math.floor(now / frameDuration), player.x - cameraX - 28, player.y - 30, 84, 84, false);
  }
}

function drawAvatarPreview(now) {
  if (!assets[`hero${heroIndex}_idle`]) return;
  previewContext.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
  const idle = assets[`hero${heroIndex}_idle`];
  const frame = Math.floor(now / 145) % Math.max(1, Math.floor(idle.width / 32));
  frameImage(previewContext, idle, 32, 32, frame, 16, 15, 64, 64, false);
}

function render(now) {
  context.save();
  if (shakeTime > 0) {
    const amount = shakeStrength * (shakeTime / 0.2);
    context.translate((Math.random() - 0.5) * amount, (Math.random() - 0.5) * amount);
  }
  drawBackground(now);
  drawPlatforms(now);
  drawMechanisms(now);
  drawCollectibles(now);
  drawCheckpoints(now);
  drawHazards(now);
  drawBoxes();
  drawFinish(now);
  drawParticles();
  drawPlayer(now);
  drawLivesAndBorder();
  drawEffects();
  context.restore();
  drawHUD();
  if(started && levelTime<.25){context.save();context.globalAlpha=(.25-levelTime)*.7;const pattern=context.createPattern(assets.transition,"repeat");if(pattern){context.fillStyle=pattern;context.fillRect(0,0,sceneWidth,sceneHeight);}context.restore();}
  drawAvatarPreview(now);
}

function drawEffects(){
 for(const e of fruitEffects){const t=levelTime-e.time;if(t<.3)frameImage(context,e.vanish?assets.disappearing:assets.fruitCollected,e.vanish?96:32,e.vanish?96:32,Math.floor(t*20),e.x-cameraX,e.y,e.vanish?80:32,e.vanish?80:32,false);}
 while(fruitEffects.length&&levelTime-fruitEffects[0].time>.4)fruitEffects.shift();
 context.save();context.font='bold 18px monospace';context.textAlign='center';for(const p of popups){const t=levelTime-p.time;if(t<.85){context.globalAlpha=1-t/.85;context.strokeStyle='#14233b';context.lineWidth=4;context.strokeText(p.text,p.x-cameraX,p.y-t*45);context.fillStyle='#ffdf71';context.fillText(p.text,p.x-cameraX,p.y-t*45);}}context.restore();while(popups.length&&levelTime-popups[0].time>.85)popups.shift();
}
function pixelText(text,x,y,scale=1){const chars="ABCDEFGHIJKLMNOPQRSTUVWXYZ    0123456789";for(const c of text){const i=chars.indexOf(c);if(i>=0&&c!==" "){for(const [im,offset] of [[assets.textBlack,1],[assets.textWhite,0]])context.drawImage(im,(i%10)*8,Math.floor(i/10)*10,8,10,x+offset,y+offset,8*scale,10*scale);}x+=8*scale;}}
function drawHUD(){
 context.save();context.fillStyle='#202031';context.fillRect(0,0,960,72);context.fillStyle='#37364c';context.fillRect(12,8,936,56);
 context.font='bold 16px monospace';context.fillStyle='#ff879d';context.fillText('♥'.repeat(Math.max(0,lives)),24,30);context.fillStyle='#fff3d0';context.fillText(`SCORE ${score}`,190,30);context.fillStyle='#b6f6cc';context.fillText(`FRUIT ${collected.size}/${levelData.fruits.length}`,350,30);context.fillStyle='#e3e9ff';context.fillText(`${Math.floor(levelTime/60)}:${String(Math.floor(levelTime%60)).padStart(2,'0')} / ${levelData.par}s`,540,30);context.fillStyle='#ffd96c';context.fillText(levelTime-lastFruit<=2.5?`COMBO ×${combo}`:'COMBO —',770,30);
 context.font='bold 12px monospace';context.fillStyle='#d0d6ee';pixelText('DASH',24,43,1);context.fillText(levelData.tip,200,53);context.fillStyle=collected.size>=levelData.quota?'#a7ffc0':'#ffe08b';context.fillText(collected.size>=levelData.quota?'EXIT OPEN':`EXIT ${collected.size}/${levelData.quota}`,620,53);context.fillStyle='#5b5b70';context.fillRect(70,44,104,10);context.fillRect(770,44,150,10);context.fillStyle=player.dashUsed?'#8794a8':'#7ef0c1';if(!player.dashUsed)context.fillRect(70,44,104,10);context.fillStyle='#ffd96c';context.fillRect(770,44,150*Math.max(0,Math.min(1,1-(levelTime-lastFruit)/2.5)),10);context.restore();
}
function updateMusic(){if(!soundEnabled||!audioContext||audioContext.state!=='running'||levelTime<nextNote)return;nextNote=levelTime+.24;const notes=[0,4,7,12,7,4,2,7,0,4,9,12,9,4,2,7];const freq=220*2**((levelData.world*2+notes[musicStep++%notes.length])/12);const o=audioContext.createOscillator(),g=audioContext.createGain(),t=audioContext.currentTime;o.type='triangle';o.frequency.value=freq;g.gain.setValueAtTime(.018,t);g.gain.exponentialRampToValueAtTime(.001,t+.20);o.connect(g);g.connect(audioContext.destination);o.start(t);o.stop(t+.21);}
function gameLoop(now) {
 if(!active)return;
 const delta=Math.min(Math.max(0,(now-lastTime)/1000),.1);lastTime=now;
 if(paused||finished){accumulator=0;if(finished)updateParticles(delta);}else{accumulator+=delta;while(accumulator>=1/120){update(1/120);accumulator-=1/120;}}
 render(now);requestAnimationFrame(gameLoop);
}

function startGame() {
  document.getElementById('toggleAudio').classList.toggle('muted',!soundEnabled);
  document.getElementById('toggleAudio').title=soundEnabled?'Mute sounds':'Enable sounds';
  loadAssetManifest()
    .then(() => {
      gameMessage.hidden = true;
      renderLevelGrid();
      updateLabels();
      document.getElementById("heroName").textContent = characters[heroIndex].name;
      document.getElementById("heroPosition").textContent = `HERO ${heroIndex + 1} / ${characters.length}`;
      showMenu("start");
      active = true;
      lastTime = performance.now();
      render(lastTime);
      requestAnimationFrame(gameLoop);
    })
    .catch((error) => {
      gameMessage.textContent = `${error.message}. Check that the assests folder is beside this page.`;
      gameMessage.classList.add("error");
      console.error(error);
    });
}

function restartLevel() {
  startLevel(currentLevel, true);
  showToast("Level restarted");
}

function togglePause() {
  if (!started || finished) return;
  if (paused && menuMode==="paused") hideMenu();
  else showMenu("paused");
}

document.getElementById("previousScene").addEventListener("click", () => changeLevel(-1));
document.getElementById("nextScene").addEventListener("click", () => changeLevel(1));
document.getElementById("previousHero").addEventListener("click", () => chooseHero(-1));
document.getElementById("nextHero").addEventListener("click", () => chooseHero(1));
document.getElementById("restartGame").addEventListener("click", restartLevel);
document.getElementById("openLevels").addEventListener("click", () => showMenu("levels"));
pauseButton.addEventListener("click", togglePause);

document.querySelectorAll(".difficulty-option").forEach((button) => {
  button.addEventListener("click", () => setDifficulty(button.dataset.difficulty));
});

menuPrimary.addEventListener("click", () => {
  if (menuMode === "start") {
    score = 0;
    startLevel(currentLevel, true);
  } else if (menuMode === "levels") {
    showMenu(started ? "paused" : "start");
  } else if (menuMode === "complete") {
    startLevel(currentLevel === levelCount ? 1 : currentLevel + 1, true);
  } else if (menuMode === "gameover") {
    score = 0;
    startLevel(currentLevel, true);
  } else {
    hideMenu();
  }
});

menuSecondary.addEventListener("click", () => {
  if (menuMode === "start") showMenu("levels");
  else if (menuMode === "paused" || menuMode === "complete") restartLevel();
  else if (menuMode === "gameover") showMenu("levels");
});

menuTertiary.addEventListener("click", () => {
  if (menuMode === "gameover") {
    started = false;
    pauseButton.disabled = true;
    showMenu("start");
  } else {
    showMenu("levels");
  }
});

guideOpen.addEventListener("click", () => showMenu("guide"));
guideClose.addEventListener("click", () => showMenu(started ? "paused" : "start"));
guideToggle.addEventListener("click", () => {
  showingEnemyGuide = !showingEnemyGuide;
  guideImage.src = showingEnemyGuide ? "assests/20%20Enemies.png" : "assests/Hello.png";
  guideImage.alt = showingEnemyGuide ? "The asset pack's illustrated enemy collection" : "Pixel Adventure illustrated thank-you scene";
  guideToggle.textContent = showingEnemyGuide ? "Show thank-you card" : "Show enemy collection";
});

document.getElementById("toggleAudio").addEventListener("click", (event) => {
  soundEnabled = !soundEnabled;
  saveProgress();
  const button = event.currentTarget;
  button.setAttribute("aria-label", soundEnabled ? "Mute sounds" : "Enable sounds");
  button.title = soundEnabled ? "Mute sounds" : "Enable sounds";
  button.classList.toggle("muted", !soundEnabled);
  if (soundEnabled) playSound("start");
});

window.addEventListener("keydown", (event) => {
  const jumpKeys = ["ArrowUp", " ", "w", "W"];
  if(event.repeat && ['Shift','x','X','k','K','Enter','m','M'].includes(event.key))return;
  if(event.key==='Enter'&&paused&&active){event.preventDefault();if(menuMode==='levels')startLevel(currentLevel,true);else if(menuMode==='guide')showMenu(started?'paused':'start');else menuPrimary.click();return;}
  if(event.key.toLowerCase()==='m'){document.getElementById('toggleAudio').click();return;}
  if(['Shift','x','X','k','K'].includes(event.key)){event.preventDefault();dash();return;}
  const gameKeys = ["ArrowLeft", "ArrowRight", ...jumpKeys, "a", "A", "d", "D"];
  if (gameKeys.includes(event.key)) event.preventDefault();
  if (event.key === "Escape" || event.key === "p" || event.key === "P") {
    if (started) {
      event.preventDefault();
      togglePause();
    }
    return;
  }
  if (event.key === "r" || event.key === "R") {
    if (started) {
      event.preventDefault();
      restartLevel();
    }
    return;
  }
  if (!started || paused) return;
  keys.add(event.key);
  if (jumpKeys.includes(event.key) && !event.repeat) player.jumpBuffer = 0.14;
}, { passive: false });

window.addEventListener("keyup", (event) => {
  keys.delete(event.key);
  if (["ArrowUp", " ", "w", "W"].includes(event.key) && player.velocityY < -230) player.velocityY *= 0.48;
});
window.addEventListener("blur", () => keys.clear());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started&&!paused&&!finished)showMenu('paused');});

document.querySelectorAll(".mobile-controls button").forEach((button) => {
  const key = button.dataset.key;
  const release = () => {
    button.classList.remove("is-pressed");
    keys.delete(key);
    if (key === "ArrowUp" && player.velocityY < -230) player.velocityY *= 0.48;
  };
  button.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    if (!started || paused) return;
    button.setPointerCapture(event.pointerId);
    button.classList.add("is-pressed");
    keys.add(key);
    if (key === "ArrowUp") player.jumpBuffer = 0.14;
    if(key==="Shift")dash();
  });
  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

const gallery=document.getElementById('spriteGallery');
document.getElementById('galleryToggle').addEventListener('click',()=>{
 gallery.hidden=!gallery.hidden;if(!gallery.hidden&&!gallery.children.length){for(const path of galleryPaths){const card=document.createElement('figure'),img=document.createElement('img'),caption=document.createElement('figcaption');img.src='assests/'+path;img.loading='lazy';img.alt=path;caption.textContent=path;card.append(img,caption);gallery.append(card);}}
});
startGame();
