/* Original local audio assets, shared by the main menu and game.
   A user gesture starts playback; independent settings persist locally. */
(() => {
  "use strict";
  const read=(key,def)=>{try{return localStorage.getItem(key)??def;}catch{return def;}};
  const write=(key,val)=>{try{localStorage.setItem(key,String(val));}catch{}};
  const clamp=(v)=>Math.min(1,Math.max(0,Number(v)||0));
  let musicEnabled=read("spiritMusic","on")==="on";
  let effectsEnabled=read("iggleSound","on")==="on";
  let musicVolume=clamp(read("spiritMusicVolume",".38"));
  let effectsVolume=clamp(read("spiritEffectsVolume",".70"));
  let currentTrack="", music=null, wantsMusic=false;
  let active=[], preload={};
  const validTracks=["grass","ice","volcano"];
  const validEffects=["bubble_pop","deliver","combo","dash","chain_cut","hit","freeze","guard","sort","start","win","lose","button"];
  const supported=typeof Audio!=="undefined";
  function attempt(a){
    try{
      const p=a.play();
      if(p&&p.catch)p.catch(error=>console.warn("Audio playback failed:",a.currentSrc||a.src,error));
    }catch(error){console.warn("Audio playback failed:",a.currentSrc||a.src,error);}
  }
  function playMusic(track=currentTrack||"grass"){
    wantsMusic=true;
    if(!validTracks.includes(track))track="grass";
    if(!supported)return;
    if(track!==currentTrack||!music){
      if(music)music.pause();
      currentTrack=track;music=new Audio("assets/audio/music/"+track+".mp3");
      music.loop=true;music.preload="auto";
    }
    music.volume=musicVolume;
    if(musicEnabled)attempt(music);
  }
  function pauseMusic(){wantsMusic=false;if(music)music.pause();}
  function effect(name){
    if(!supported||!effectsEnabled||!validEffects.includes(name))return;
    try{
      active=active.filter(a=>!a.ended&&!a.paused);
      while(active.length>=10){active.shift().pause();}
      if(!preload[name]){preload[name]=new Audio("assets/audio/sfx/"+name+".wav");preload[name].preload="auto";}
      const sound=preload[name].cloneNode(true);
      sound.volume=effectsVolume;active.push(sound);attempt(sound);
    }catch{}
  }
  function setMusic(on){
    musicEnabled=Boolean(on);write("spiritMusic",musicEnabled?"on":"off");
    if(!musicEnabled&&music)music.pause();
    else if(musicEnabled&&wantsMusic)playMusic();
  }
  function setEffects(on){
    effectsEnabled=Boolean(on);write("iggleSound",effectsEnabled?"on":"off");
    if(!effectsEnabled){active.forEach(a=>a.pause());active=[];}
  }
  function setVolume(which,value){
    const v=clamp(value);
    if(which==="music"){musicVolume=v;write("spiritMusicVolume",v);if(music)music.volume=v;}
    else {effectsVolume=v;write("spiritEffectsVolume",v);active.forEach(a=>{a.volume=v;});}
  }
  function warmup(){
    if(!supported)return;
    for(const name of validEffects){
      if(preload[name])continue;
      try{const a=new Audio("assets/audio/sfx/"+name+".wav");a.preload="auto";preload[name]=a;}catch{}
    }
  }
  window.SpiritAudio={playMusic,pauseMusic,effect,setMusic,setEffects,setVolume,warmup,
    settings:()=>({musicEnabled,effectsEnabled,musicVolume,effectsVolume})};
})();
