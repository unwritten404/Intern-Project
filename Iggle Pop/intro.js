(() => {
  const heroes = [
    { id: "clover", name: "Pip", image: "assets/hero/clover.png" },
    { id: "ember", name: "Bella", image: "assets/hero/ember.png" },
    { id: "sunny", name: "Minty", image: "assets/hero/sunny.png" },
    { id: "violet", name: "Rainbow", image: "assets/hero/violet.png" }
  ];
  const get = id => document.getElementById(id);
  const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };
  const write = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const selected = read("iggleHero", "clover");
  let pendingHero = heroes.some(hero => hero.id === selected) ? selected : heroes[0].id;

  function showScreen(id) {
    document.querySelectorAll(".menu-screen").forEach(screen => {
      const active = screen.id === id;
      screen.hidden = !active;
      screen.classList.toggle("active", active);
    });
    if(id==="mainMenu")refreshSummary();
    if(id==="settingsMenu")loadSettings();
  }

  function refreshSummary(){
    const d=read("iggleDifficulty","normal");
    get("menuDifficulty").textContent=d[0].toUpperCase()+d.slice(1);
    get("menuWorld").textContent=({grass:"Grass Grove",ice:"Ice Cavern",volcano:"Volcano Ridge"})[read("iggleWorld","grass")]||"Grass Grove";
    get("menuBest").textContent="Best "+(Number(read("spiritTrailBest-adventure-"+d,0))||0).toLocaleString();
  }

  function updateHeroPreview() {
    const hero = heroes.find(item => item.id === pendingHero) || heroes[0];
    get("heroPreview").src = hero.image;
    get("heroPreview").alt = hero.name;
    get("heroCaption").textContent = `Your hero: ${hero.name}`;
  }

  function renderHeroes() {
    const grid = get("heroGrid");
    grid.replaceChildren();
    heroes.forEach(hero => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = `hero-card${hero.id === pendingHero ? " selected" : ""}`;
      card.setAttribute("aria-pressed", String(hero.id === pendingHero));
      const image = document.createElement("img");
      image.src = hero.image;
      image.alt = "";
      const name = document.createElement("strong");
      name.textContent = hero.name;
      card.append(image, name);
      card.addEventListener("click", () => {
        pendingHero = hero.id;
        renderHeroes();
      });
      grid.appendChild(card);
    });
  }

  document.querySelectorAll("[data-screen]").forEach(button => {
    button.addEventListener("click", () => showScreen(button.dataset.screen));
  });
  document.querySelectorAll('[data-screen="heroMenu"]').forEach(button => button.addEventListener("click", () => {
    pendingHero = read("iggleHero", heroes[0].id);
    renderHeroes();
  }));
  get("confirmHero").addEventListener("click", () => {
    write("iggleHero", pendingHero);
    updateHeroPreview();
    showScreen("mainMenu");
  });

  const difficulty = get("difficulty");
  const world = get("world");
  const sound = get("sound");
  const music = get("music"),musicVolume=get("musicVolume"),effectsVolume=get("effectsVolume");
  const audio=window.SpiritAudio;
  const graphics=get("graphics"),guide=get("guide");
  function loadSettings(){
    const settings=audio.settings();
    difficulty.value=read("iggleDifficulty","normal");
    world.value=read("iggleWorld","grass");
    graphics.value=read("spiritGraphics","full");
    guide.checked=read("spiritGuide","on")!=="off";
    sound.checked=settings.effectsEnabled;music.checked=settings.musicEnabled;
    musicVolume.value=Math.round(settings.musicVolume*100);effectsVolume.value=Math.round(settings.effectsVolume*100);
  }
  loadSettings();
  document.addEventListener("click",e=>{if(e.target.closest("button")){audio.effect("button");audio.playMusic(read("iggleWorld","grass"));}});
  musicVolume.addEventListener("input",()=>audio.setVolume("music",musicVolume.value/100));
  effectsVolume.addEventListener("change",()=>{audio.setVolume("effects",effectsVolume.value/100);audio.effect("button");});
  music.addEventListener("change",()=>{audio.setMusic(music.checked);if(music.checked)audio.playMusic(world.value);});
  sound.addEventListener("change",()=>{audio.setEffects(sound.checked);audio.effect("button");});
  get("saveSettings").addEventListener("click", () => {
    write("iggleDifficulty", difficulty.value);
    write("iggleWorld", world.value);
    write("spiritGraphics",graphics.value);write("spiritGuide",guide.checked?"on":"off");
    audio.setEffects(sound.checked);audio.setMusic(music.checked);
    audio.setVolume("music",musicVolume.value/100);audio.setVolume("effects",effectsVolume.value/100);
    audio.playMusic(world.value);
    showScreen("mainMenu");
  });

  updateHeroPreview();refreshSummary();
  document.addEventListener("keydown",e=>{if(e.key==="Escape")showScreen("mainMenu");});
})();
