# ಹೊಸಪೇಟೆ ಆಟೋ | Hosapete Auto

<img src="icons/icon-512.png" alt="Yellow and black auto rickshaw" width="180">

A 3D auto rickshaw driving game set in **Hosapete, Karnataka**. Pick up customers, bargain the fare, and drive them to TB Dam, Hampi and 23 other places around the town.

**Developed by Rajesh Gotur**

**Play it here:** https://nimble-profiterole-701484.netlify.app

---

## Contents

1. [Features](#features)
2. [How to play](#how-to-play)
3. [What we used](#what-we-used)
4. [How we built it](#how-we-built-it)
5. [Project structure](#project-structure)
6. [Run it on your computer](#run-it-on-your-computer)
7. [SOP: making a change](#sop-making-a-change)
8. [SOP: testing](#sop-testing)
9. [SOP: releasing](#sop-releasing)
10. [Known limits](#known-limits)
11. [Credits](#credits)

---

## Features

- **25 real places:** Appu Circle, Cafe Purva Taranga, Hosapete Junction, City Bus Stand, VNC Ground, PDIT College, DAV Public School, MJ Nagar Pani Puri, TB Dam, Virupaksha Temple, Stone Chariot, Lotus Mahal and more.
- **20 levels** with 37 customers in 4 chapters, plus Free ride.
- **Bargaining:** customers say where they want to go, then accept your fare, bargain, or walk away.
- **Two voices:** Kannada and English, 112 lines each.
- **Directions:** a blue line on the road, a turn card, a small map and voice prompts.
- **Day, night and rain**, with street lights and wet roads.
- **Garage:** upgrade the engine, tyres and tank, and change the paint.
- **Works on phone and laptop**, in portrait and landscape.

## How to play

1. Drive to the yellow ring and stop to meet your customer.
2. Pick a fare. If you ask too much, the customer will bargain.
3. Follow the blue line to the place before the time runs out.
4. Drive gently. Hard knocks upset the customer and reduce your tip.

| Action | Laptop | Phone |
|---|---|---|
| Drive | Up arrow or W | Go |
| Brake, then reverse | Hold Down arrow or S | Hold Brake |
| Steer | Left and Right arrows, or A and D | Arrow buttons, or the slider (Settings) |
| Hand brake | Space | |
| Horn | H | Horn button |
| Change camera | C | Pause menu |
| Map | M | Tap the small map |
| Pause | P or Esc | Pause button |

---

## What we used

| Part | Tool | Why |
|---|---|---|
| 3D graphics | [Three.js](https://threejs.org/) r186 (WebGL 2) | Draws the 3D town in the browser |
| Game code | Plain HTML, CSS and JavaScript | No build step, easy to edit and host |
| Vehicles and people | [Blender](https://www.blender.org/) 5.3, run with Python | Smooth, realistic models |
| Roads and places | [OpenStreetMap](https://www.openstreetmap.org/) | Real road shapes of Hosapete |
| Kannada voice | [AI4Bharat Indic-TTS](https://github.com/AI4Bharat/Indic-TTS) | Clear Kannada speech |
| English voice | [Kokoro](https://github.com/hexgrad/kokoro) | Clear English speech |
| Voice checking | sherpa-onnx speech recognition | Finds unclear lines |
| Sound | Web Audio API, FFmpeg | Engine, horn, rain and loudness |
| Lettering | Baloo Tamma 2 | Supports Kannada and English |
| Testing | Playwright with an autopilot | Plays the levels by itself |
| Hosting | Netlify | Free link for everyone |
| Android app | Small WebView app in Java | Plays without internet |
| Coding help | Claude (AI assistant) | Code, models and testing |

---

## How we built it

1. **Map.** We traced the main roads, canal, railway and landmarks from OpenStreetMap. The roads to the dam and Hampi are shortened so that rides stay fun.
2. **Town.** JavaScript builds the roads, footpaths, shops with Kannada signs, houses, poles and trees when the game loads.
3. **Landmarks.** Each monument is modelled in code from its real shape. Soft shadows in the corners were calculated once with ray casting and saved.
4. **Vehicles and people.** The auto, car, bike, bus and people were made in Blender with Python. Each has lighter versions for when it is far away.
5. **Driving.** The auto can go forward, reverse, turn and slide along walls. Traffic keeps left.
6. **Customers.** Every ride follows the same steps: meet, talk and bargain, sit, ride, get down and pay.
7. **Directions.** The game finds the shortest route, draws the blue line and speaks the turns.
8. **Voices.** Every line was generated, checked with speech recognition, and made equally loud.
9. **Screens.** One card, a map and big buttons, checked on 16 screen sizes.
10. **Speed.** On a slow device the game lowers sharpness, shadows and viewing distance by itself.
11. **Release.** The same files go to Netlify and into the Android app.

---

## Project structure

```
Hosapete-Auto/
├── index.html              Page, styles and driving screen
├── manifest.webmanifest    Install details for phones
├── sw.js                   Lets the game open offline after the first visit
├── _headers                Netlify settings
├── fonts/                  Baloo Tamma 2
├── icons/                  App icons
├── lib/three.min.js        Three.js
├── sounds/
│   ├── music-town.mp3, music-hampi.mp3
│   └── v3/en, v3/kn        One mp3 per spoken line
└── js/
    ├── config.js           Places, roads, levels, customers, prices, driving values
    ├── voice.js            Text of every spoken line
    ├── kit.js              Shapes, materials, road map, collisions, quality settings
    ├── baked.js            Blender models, packed (do not edit)
    ├── shade.js            Monument shading, packed (do not edit)
    ├── bake.js             Reads the two packed files
    ├── models.js           Vehicles, people, animals, trees
    ├── world.js            Ground, roads, shops, houses
    ├── landmarks.js        Monuments and named buildings
    ├── sky.js              Sun, sky, rain, fireworks
    ├── nav.js              Route line, turns, autopilot
    ├── sound.js            Engine, music, effects, voices
    ├── game.js             Driving, traffic, rides, levels, camera
    └── ui.js               Menus, talk panel, driving screen
```

---

## Run it on your computer

You need [Python](https://www.python.org/) or any simple web server. Opening `index.html` by double-click will not load the sounds.

```bash
git clone YOUR-REPO-LINK
cd YOUR-REPO-FOLDER
python -m http.server 8000
```

Open http://localhost:8000 in Chrome.

Useful endings for the address:

| Add to the address | What it does |
|---|---|
| `?q=smooth`, `?q=high`, `?q=ultra` | Sets the picture quality |
| `?touch` | Shows the phone controls on a laptop |

---

## SOP: making a change

**Every change**

1. Get the latest code: `git pull`
2. Edit the file and test it on your computer.
3. Follow the testing steps below.
4. Save and push:

```bash
git add .
git commit -m "Short note about the change"
git push
```

**Add a level** (`js/config.js`)

Add one entry to `levels`. The place names are the `id` values in `places`, and the customer is a type from `riders`.

```js
{ n: 'Evening Chai', c: 0, h: 17.5, pay: 150, rides: [['bus', 'cafe', 'Student']] }
```

`n` is the name, `c` the chapter (0 to 3), `h` the hour of the day and `pay` the bonus. Time limits are calculated by the game.

**Add a place**

1. Add it to `places` in `js/config.js`.
2. Build it in `js/landmarks.js`.
3. Add its lines to `js/voice.js`: `go_f_<id>`, `go_m_<id>` and `at_<id>`.
4. Add the mp3 files with the same names in `sounds/v3/en` and `sounds/v3/kn`.

**Change a voice**

1. Change the text in `js/voice.js` and replace the mp3 in the same language folder.
2. Rename the `v3` folder (for example `v4`) and change that name in `js/sound.js`. Otherwise phones may keep playing the old sound for a week.

---

## SOP: testing

- [ ] The game opens with no red errors in the browser console (F12).
- [ ] Reverse works, also while turning left and right.
- [ ] A full ride works: meet, bargain, sit, drive, get down.
- [ ] The voice says the correct place on arrival, in both languages.
- [ ] Nothing overlaps on a phone (portrait and landscape) or a laptop.
- [ ] The Exit button works.
- [ ] "Developed by Rajesh Gotur" shows at launch and on the home screen.

---

## SOP: releasing

1. Finish the testing list.
2. Push the code to GitHub.
3. Update Netlify by uploading the game folder. If the repo is connected to Netlify, this happens by itself. No build command is needed, and the publish folder is the main folder.
4. Open the live link in an incognito window and play one ride.
5. For Android, attach the new APK under **Releases** on GitHub. Do not add it to the code.

**Never push** passwords, API keys or the Android signing key.

---

## Known limits

- Speed depends on the phone. If it is slow, choose Settings, Picture quality, Smooth.
- Progress is saved only on the device you play on.
- The website and the Android app keep separate progress.
- Buildings and monuments are game versions, not exact copies.

---

## Credits

- **Game by:** Rajesh Gotur, Hosapete
- **Map data:** © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)
- **3D library:** Three.js (MIT License)
- **Font:** Baloo Tamma 2 (SIL Open Font License, see `fonts/OFL.txt`)
- **Music:** original loops made for this game
- **Ideas from:** rickshawdriver.com, rickshawbench.com and DelhiDash. No code or models were copied from them.
