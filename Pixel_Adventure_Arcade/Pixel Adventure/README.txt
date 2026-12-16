PIXEL ADVENTURE — ARCADE ROOMS
==============================
Open index.html in a modern browser, or open the folder in VS Code and use Live Server.
No installation, package manager, external image service or network connection is required.

WHAT'S NEW
50 compact single-screen rooms, grouped into 5 chapters. Ten designed challenge families
repeat with mirrored layouts, variations in obstacle positions, bonus platforms, fruit patterns,
trap speeds and difficulty. Seven original background textures and all 175 original PNG assets
are preserved. The gallery includes illustrative and unused alternate sprites as well.

GAMEPLAY
Collect the fruit quota shown in the HUD to unlock the trophy exit. Easy needs 55% rounded up,
Medium 70%, Hard 82%. Collect every fruit for a star. Take no damage for another star. Completing
the room earns the first star. Finish within the displayed par time for +500 points; there is no
time-out penalty. Fruit collected within 2.5 seconds chains up to x5. Crates award extra points.
You can select any room, replay it and improve your saved star rating and score.

CONTROLS
A/D or Left/Right = move; W/Up/Space = jump; jump again = double jump; Shift/X/K = dash.
Hold a direction against a wall and jump to wall jump. M = sound, R = restart, Esc/P = pause.
Mobile controls are displayed on small screens. Hold Jump for a higher jump.

ROOM TYPES
Fruit Staircase, Sky Bridge, Pendulum Playground, Crusher Maze, Bounce Orchard,
Clockwork Lift, Frost Dash, Crate Quest, Fire Tunnel, Crown Run.
The later chapters introduce faster hazards, mirrored routes and additional challenges.

FILES
index.html, style.css, game.js, assests/ (original spelling preserved).
The revised room records use a new local storage key because the old scrolling levels are different.

TESTING
Syntax checked. All 150 room/difficulty configurations checked for buried fruit and supported
start/finish positions. Headless Chromium rendered 11 representative rooms using embedded local
assets because the test environment blocked direct file navigation. Keyboard movement, jump,
dash, and the locked/unlocked finish logic were exercised. Full manual playthrough of all 50
rooms on all difficulties is not yet verified.
