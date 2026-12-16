# Nico's World 4

Nico's World is a private, bilingual, kid-friendly creative playground built around robots, animals, monsters, stories, art, pets, dinosaurs, games, missions, memories, Nico's Clubhouse, and short local movies.

The project does not require child accounts, advertising, analytics, open chat, external generative AI, or cloud storage of child content.

## Product principles

- local-first profiles and creations
- English and Mexican Spanish (`es-MX`)
- large touch-friendly controls
- keyboard, focus, and reduced-motion support
- installable offline-capable PWA
- manual JSON profile backup and restore
- no video uploads or video blobs in localStorage

## React PWA

The primary portable client lives in `web/` and is deployed as static assets.

### Application foundation

The React client mounts through one `AppShell` and one canonical local-profile provider. The world, Nico guide, Clubhouse, Showtime, and synchronized Nico surfaces consume the same store instead of creating independent browser-state owners.

Browser profiles use schema v4. The profile includes explicit active robot, pet, and displayed-artwork IDs; strict bounded import normalization; newest-first reward-history retention; backup timestamps; and lightweight Nico wardrobe slots.

See [`docs/PROFILE_SCHEMA_V4.md`](docs/PROFILE_SCHEMA_V4.md).

### Nico's Clubhouse

- **Ask Nico:** a bounded bilingual answer library stored inside the app. Questions are not sent to an AI service.
- **Nico's Real Wardrobe:** one persistent Nico body with nine independent wearable slots: headwear, eyewear, top, outerwear, bottoms, shoes, backpack, badge, and handheld prop. A child drags the garment itself onto Nico, or taps/uses the keyboard. The wardrobe supports remove, replace, undo, redo, reset, randomize, and 26 editable profession presets.
- **Showtime Studio:** select one to three owned characters, choose poses and a scene, add a caption, preview locally, and create a four- to eight-second WebM video with `canvas.captureStream()` and `MediaRecorder`.
- **My Little Movies:** stores only project instructions so a movie can be recreated later. The full video remains in the browser session until downloaded.

The same saved layered Nico is rendered in the persistent guide, Clubhouse header, Ask Nico, World Map, Robot Home, live Showtime preview, and recorded video frames.

See [`docs/NICO_LAYERED_WARDROBE.md`](docs/NICO_LAYERED_WARDROBE.md).

### Clouds & Atmosphere

[Explore the sky in Nico Labs](https://nicos-world.com/?play=nico-labs&lab=clouds&lang=en) or [open the Spanish workshop](https://nicos-world.com/?play=nico-labs&lab=clouds&lang=es-MX). Compare ten cloud types by shape and height, lift moist air to see how droplets form and explore five layers of the atmosphere. [Classroom practice](https://nicos-world.com/school/?do=clouds&lang=en) includes seven lessons and 35 questions with bilingual explanations.

### Black Hole Simulator

[Explore in Nico Labs](https://nicos-world.com/?play=nico-labs&lab=blackhole&lang=en) or [open independent practice](https://nicos-world.com/school/?do=blackhole&lang=en). The five investigations in English and Mexican Spanish cover horizon size, orbits, light bending, glowing gas and clocks. Use Class for sharing and printing. The models run on the device and require no new hosted service.

### Nico’s Classroom

Open [the teacher desk](https://nicos-world.com/school/) to find a bilingual lesson, choose a starting level, preview student practice, print a worksheet and separate answer key, or start a live class. Suggested SEP and Cambridge Primary connections are for planning. Teachers choose what fits their group. The dedicated school entry loads the chosen lab without installing the full game library.

- [Join a class](https://nicos-world.com/school/?join=) with a QR or the eight-character code. Students get numbered seats. Keep the teacher tab open and project the QR-only view while students join. A room accepts up to 60 seats and expires two hours after creation. Pause new entries, review progress or download a CSV before ending the room.
- Each of the 32 workshops offers seven lessons. The 224 lessons include 1,120 questions with explanations in English and Mexican Spanish. Each lesson has a matching activity, practice link, worksheet, answer key and class check. Older links open the first lesson. The next question responds to the previous choice and any hint. Paper copies keep a fixed order and their own matching key. These are low-stakes checks. The browser can inspect the answer bank. Open-ended writing, pronunciation and oral reading still need a person to review them.
- Use **Check this device** to test the browser, saved school page and classroom connection. Try the sample offline and record the manual checks before class.
- Every lesson has a grade-specific SEP activity. In **Independent practice**, select a task to share by QR. The activity opens after the quick check. Review the student's work separately.
- In the lesson library, **Plan by grade or skill** filters by SEP grade or phase, Cambridge subject, source type, stage or objective code. Select challenges 6–7 for 64 hands-on lessons and save the current selection as a CSV. A reference applies to the proposed task. Review it against local school requirements.
- After a check, **Teach Nico** asks the learner to correct a mistaken answer and explain it aloud or with a drawing. The activity uses missed questions first and then a question answered with help. For perfect checks it selects an unused item when possible. It does not record explanations or change the score.
- The live teacher board suggests small groups using completed checks only. It separates missed questions, correct responses with hints and independent practice. Review the reasoning with each group before deciding where to go next. Projecting the QR hides all private groups.
- To make a weekly family report, open a completed seat and pick a consistent local book number for that learner. A seat depends on join order. Book numbers are chosen by the teacher. Set the teacher passphrase on a trusted browser before students use it. First setup encrypts existing local reports. Keep the phrase safe, as it cannot be recovered. Lock the dashboard before handing over the device. Print a report to share it. The take-home QR opens practice without sending scores.
- Independent practice works without a class server. The school service worker caches visited lessons on supported browsers. Live joining and answer delivery need a connection. Retry unsent answers before closing a tab.
- Explore [the periodic table](https://nicos-world.com/school/?do=periodic) with Nico. Solve nine illustrated mysteries, build neutral atoms for the first 20 elements and match all 118 symbols. In Nico Labs, the sticker album belongs to the current local player. Independent classroom practice keeps a separate album in this tab. Select Next learner before sharing. Switch to Elements for the full table or Experiments for molecule models, phase transitions and a buoyancy experiment. Other new lessons cover the human body, geography, history, science experiments, microscope slides, reading fluency, English, writing and shopping in two currencies.

### Nico Labs

See the [school setup, curriculum scope and two-device math games](docs/NICO_LABS_SCHOOL.md) guide. The Volcán Cup card is under **All** and **Math**. Choose Battle, Tennis or Free Throws. Friends enter the same private room from separate devices.

Open **Nico Labs** from the World Map, the Create menu, the Destination guide, or [the direct link](https://nicos-world.com/?play=nico-labs). Filter the 32 English and Mexican Spanish workshops by subject. In any workshop, select **Class / Clase** for a student activity sheet to print, separate teacher notes and a QR code for that lesson in the selected language.

- [Moon phases](https://nicos-world.com/?play=nico-labs&lab=moon) lets students compare eight phases, change hemispheres, and print a monthly chart and observation log. The chart estimates the phase at local noon. Actual visibility and the Moon's tilt depend on location, time and weather.
- [Clock](https://nicos-world.com/?play=nico-labs&lab=clock) links the hour and minute hands, digital time and elapsed time. [Calendar](https://nicos-world.com/?play=nico-labs&lab=calendar) explores weekdays, leap years and counting days between dates.
- Practice fractions, place value and equal groups, measure objects on a metric ruler, or graph a class survey without collecting names.
- Compare how a bean plant grows with different amounts of light and water and explore the water cycle. Both activities use simplified classroom models.
- In [Map Explorer](https://nicos-world.com/?play=nico-labs&lab=map), drag the blue pin, navigate by compass or trace a suggested path. Each illustrated region has 25 named squares, a three-stop field trip and an adjustable distance per step. The school worksheet uses the Village.
- [Reading Corner](https://nicos-world.com/?play=nico-labs&lab=reading) includes six illustrated stories, two synthetic narrators per language and three speeds. Tap a sentence to hear just that line. The 24 audio tracks are bundled for offline use. The Spanish stories use Latin American pronunciation. See [narration credits](web/src/labs/narration/CREDITS.md). Sentence Builder still uses available on-device voices.

- [Creature Lab](https://nicos-world.com/?play=nico-labs&lab=creature) lets children test the real adaptations behind 12 illustrated power cards. Solve a science question to earn a star and choose the right helper on a quest to light a gem. In Mix lab, select body parts, colors and expressions to make 1,280 different creatures. Assign a power, nickname and foil. In Nico Labs, the album belongs to the current local player. Export individual PNGs or print two sheets of starter cards with group questions.

Build a planet, program Draw Bot, add superpowers to a photo, make a beat, compare gravity, mix colored lights or paint a constellation. Unsaved designs last while the workshop is open. Use the picture or music download before leaving to keep a copy. The photo workshop includes a sample scene and can read a selected image locally. It never uploads photos or requests a live camera or microphone stream.

Workshop links accept `&lang=en` or `&lang=es-MX`. They never include a photo or a project. After changing workshop IDs or the public URL, update the classroom links and regenerate the checked-in QR symbols with `python3 web/scripts/classroom-codes.py` from the repository root with Segno installed.

- [Superpower Camera](https://nicos-world.com/?play=nico-labs&lab=camera) has 28 effects. All three wing styles start behind the subject. Use Brush to adjust the silhouette, or move any effect to the front or back in Style or Layers. Transparent cutouts retain their edges. Opaque portraits use local subject detection, with an editable outline when detection is unavailable. Export a PNG up to 3,072 pixels on the long side.
- The camera loads the [MediaPipe selfie segmenter](https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/1/selfie_segmenter.tflite) and the required WebAssembly runtime from this site on demand. Only the static files are requested. The original model and MediaPipe Tasks Vision are distributed under the [Apache 2.0 license](web/public/labs-apache.txt).
- [Planet Maker](https://nicos-world.com/?play=nico-labs&lab=planet) shows the same fictional world as a rotating globe or a flat map. Explore six world types, compare water levels, adjust storms on gas giants and save either view. The city lights are imaginary.
- [Gravity Lab](https://nicos-world.com/?play=nico-labs&lab=gravity) compares drops and jumps on eight planets, five moons and Pluto. The simulation uses constant gravity, ignores air resistance and places an imaginary platform at cloud level on giant planets.
- [Draw Bot](https://nicos-world.com/?play=nico-labs&lab=drawbot) includes 16 designs. Change a program, step through it one command at a time and experiment with symmetry and neon ink.

### Core destinations

The web PWA includes:

- World Map
- Nico Labs
- Robo Lab
- Animal Forest
- Monster Lab
- Monster Habitats
- Art Studio
- Story Castle
- Game Arcade
- Dinosaur Valley
- Robot Pet Workshop
- Robot Home
- Memory Museum
- Badge Observatory
- Parent and Settings
- Nico's Clubhouse

Each browser stores separate local profiles. Saves do not automatically sync between devices and can be erased by private browsing, browser-data cleanup, or device reset. Important progress should be exported from Parent and Settings.

## Streamlit client

The Streamlit app remains the richer session-state experience for the original World 4 activities, including the large robot and monster builders, living campaign, animal library, habitats, stories, art, games, dinosaurs, pets, Robot Home, Memory Museum, badges, and parent tools.

Streamlit includes a privacy explanation and link to the web Showtime Studio. It does not upload Streamlit profile content into the web client.

The Streamlit and web profile formats remain intentionally separate. The web migration rules are documented in [`docs/PROFILE_SCHEMA_V4.md`](docs/PROFILE_SCHEMA_V4.md); intentional client differences remain documented until the dual-client consolidation phase.

## Shared catalogs and architecture

Canonical JSON catalogs are used where practical for professions, Showtime options, local Ask Nico knowledge, and other shared data. The system-wide school-showcase program is tracked in [issue #40](https://github.com/BoneManTGRM/Nicos-Adventures/issues/40).

The active delivery order is:

1. platform reliability and schema-v4 foundation
2. true one-body layered Nico wardrobe
3. asset/media pipeline and browser-level tests
4. World Map campaign and destination depth
5. safe contextual Ask Nico and Showtime polish
6. School Showcase Mode
7. dual-client consolidation

## Local privacy

- Profiles are stored in browser localStorage in the web PWA.
- Ask Nico exchanges remain in React memory and are not uploaded.
- Speech uses the browser's local Speech Synthesis API.
- Showtime recording happens in the browser.
- Movie video blobs are never written to localStorage or exported in profile JSON.
- No analytics or advertising SDK is included.

## Run Streamlit locally

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -e '.[dev]'
streamlit run app.py
```

## Run the web PWA locally

The supported Node version is pinned in `.node-version`, `.nvmrc`, and `web/.nvmrc`. Web dependencies are exact-pinned in `web/package-lock.json`.

```bash
cd web
npm ci
npm run dev
```

## Validation

```bash
ruff check .
pytest
python -m compileall app.py activities api core ui
cd web
npm ci
npm test
npm run build
```

The web build runs Cloudflare routing validation, release-contract validation, schema and layered-wardrobe validation, TypeScript, and Vite before creating `web/dist`.

## Production deployment

Production uses a **Cloudflare Worker with static assets** and one short-lived Durable Object per live class. The main app and independent practice need no account.

```text
Production branch: main
Root directory: /
Build command: npm install --prefix web && npm run build --prefix web
Deploy command: npx wrangler deploy --assets=web/dist --name nicos-world --compatibility-date=2026-08-01
```

The authoritative SPA fallback is in `wrangler.jsonc`. Do not add a catch-all index rewrite to `_redirects`; Cloudflare rejects the duplicate as an infinite loop.

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for complete build, dry-run, cache, and troubleshooting instructions.

## Showtime technical notes

See [`docs/SHOWTIME_STUDIO.md`](docs/SHOWTIME_STUDIO.md) for the local recording architecture, project metadata contract, browser support, and privacy boundary.

## Add an activity

See [`docs/ADDING_AN_ACTIVITY.md`](docs/ADDING_AN_ACTIVITY.md).
