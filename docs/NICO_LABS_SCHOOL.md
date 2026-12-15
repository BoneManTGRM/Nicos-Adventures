# Nico Labs school and math game guide

## Play with a friend

1. On each device, open **Nico Labs → Math → Nico’s Volcán Cup**. In Spanish, select **Mate → Copa Volcán de Nico**.
2. Choose **Battle**, **Tennis** or **Free throws** and a player. Both players may choose the same character. The host chooses the operation group, difficulty and arena.
3. In Battle select **2P Online**. In a sport select **Play a friend**. Select **Create room**. Share the eight-character code only with the other player.
4. On the second phone or computer, select **2P Online** or **Join with code**, enter the code and select **Join**. The host’s game opens automatically. In Spanish use **2J en línea** or **Entrar con código**, then **Entrar**.

A room accepts two devices, requires an internet connection to the same game server and expires 30 minutes after creation. A random draw chooses the first player. Refresh in the original tab to reconnect when session storage is available. Leaving ends the room. Starting again uses a fresh code. No names, messages or contact lists are needed. School class codes and game codes refer to separate rooms.

- **Battle** keeps solo matches, the Summit Run, and the existing local and online modes. A math combo unlocks a celebration after victory.
- **Tennis** alternates returns. A miss scores for the other player. Six correct returns in a row earn both players one point and reset the rally. First to three wins. Both can reach three together.
- **Free throws** alternate. Each correct answer scores one basket. Each player takes five shots. A tie adds one paired round at a time, up to three more rounds. A final tie is shared.

Both sports need two connected players. The server checks each turn before awarding points. A faster response time gives no bonus. Both players can use different languages.

## Before sharing a browser

- [x] In Nico’s World, choose a separate local player for each learner. Check the active player before practice. The individual mission history, Creature cards, element stickers and black hole discoveries belong to that profile. Use **Settings → Backup and storage** to assign older shared collections only when you know who earned them. An occupied collection cannot be overwritten by a transfer.
- [x] On a trusted teacher device, open **Nico’s Classroom → Weekly reports**. Set a passphrase of at least 12 characters before sharing the browser. First setup encrypts existing readable report records. Until that happens, older records remain unencrypted. Preserve the phrase separately. There is no password recovery.
- [x] Teacher room controls and saved reports require unlocking. Lock before handing over the screen. The view locks after five minutes of inactivity. Use the QR-only projection mode when students are watching. Printed reports, downloaded CSVs and backups need separate care.
- [x] Let students join by class code or open an independent activity. Neither requires the teacher passphrase. Independent classroom practice preserves collections across reloads in the current tab when session storage is available. Select **Next learner** to clear those collections before sharing the tab. Live class seats do not load that album or a family profile.

Profiles use local browser storage. Anyone who can switch profiles can see their practice history. Profiles do not provide user authentication or automatic cross-device synchronization. Use pseudonyms on shared equipment. A cleared browser loses local records. Device-local teacher encryption cannot verify the identity of the first person to set a phrase or prevent site-data deletion. Use HTTPS or localhost for the teacher tools.

## Daily practice and curriculum

- [x] **All → Today’s mission** presents a workshop, an unfinished check, a suggested review or a skill from Volcán Cup. Each lesson has a three-question check. Switch languages or resume later. Review is scheduled for the next day after a miss, or after 3, 7 and then 14 days for perfect checks on different days. New activities alternate with older material.
- [x] Two missed facts for one operation suggest guided practice. Work through the star model, then answer two fresh problems independently. Only two correct answers clear the recommendation for that operation. In online rooms only the learner’s own answers count. Shared-screen games and multi-step bonuses are excluded.
- [x] Each workshop has seven lessons. All 217 include objectives, activities, evidence of learning, model answers and five questions. All 1,085 questions have explanations in both languages, keyed by original question ID even when the order changes.
- [x] Use **Teach Nico** after an independent or classroom check. Model a correction, ask the learner to explain or draw it, then ask for a new example. Self-reported explanations are ungraded. No recording, text or identity is collected by this step.
- [x] The private board suggests one next activity per finished seat. Group by first missed item or first hint. Ask learners who answered independently to apply the skill. Check the evidence before changing groups. Compare later work before making a mastery judgement.
- [x] Open **Plan by grade or skill** in the lesson library. Search either language, a syllabus number or a Cambridge objective code. Combine grade, stage, subject and the lesson 6–7 filter. Save the filtered teaching plan as CSV. The file contains no results or seat numbers.
- [x] Each of the 217 lessons has a suggested SEP activity with its grade, phase and programme page. Nine advanced contexts now include an explicit maths or language task and a teacher success criterion. In the first black hole lesson, look for doubling and a comparison with the ruler. Do not grade knowledge of astrophysics in that task. These counts describe the lesson library only.
- [x] Cambridge planning covers 209 primary activities with an objective code and eight Humanities activities with published stage examples. Those eight lessons each offer a separate coded activity in English (six) or mathematics (two). Keep the additional code with its own subject. Search finds both activities. Stage and subject filters use the primary activity and include every listed stage in a range. The catalogue gives no equivalence between Mexican grades and Cambridge stages.
- [x] Open **Independent practice**, select **SEP**, **Cambridge** or an additional activity if available, and preview the QR link. The learner receives the task after the quick check and can return to the lab with the result intact. Ask for a drawing, explanation or demonstration. Review that work separately from quiz marks. For English and ESL, use the original English text or audio. Spanish instructions can support the learner.
- [x] Open **Check this device** in the school directory. Run the checks online for browser storage, temporary encryption, the saved classroom page and a same-origin response from the classroom service. These tests create no room or reports. Manually test a previously visited sample offline, language switching, projection, reconnect and handoff. Export results before leaving. A fresh run keeps manual choices until reset. Only marked observations count.
- [ ] Have the school's curriculum leads compare tasks with their current framework and learning sequence, adapt language and record decisions before claiming formal alignment. The catalogue does not confer endorsement or certification.
- [ ] If schools need private learner accounts or progress synchronized across devices, design a separate managed identity and data-retention system with the school.
- [ ] Pilot on physical student devices and the school network before a classroom rollout. Check the existing hosting limits with realistic room counts.

Sources for curriculum planning include the SEP [Phase 3](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/09/Programa_Sintetico_Fase_3.pdf), [Phase 4](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/09/Programa_Sintetico_Fase_4.pdf) and [Phase 5](https://educacionbasica.sep.gob.mx/wp-content/uploads/2024/09/Programa_Sintetico_Fase_5.pdf) programs and the [Cambridge Primary curriculum](https://www.cambridgeinternational.org/programmes-and-qualifications/cambridge-primary/curriculum/). The individual tasks link to the relevant source. The Humanities examples are on page 19 of the [Cambridge Primary brochure](https://www.cambridgeinternational.org/Images/599345-cambridge-primary-brochure.pdf#page=19). Source links include Cambridge subject guides and sample publications, plus Cambridge framework copies hosted by IHMC (Mathematics 0096 v1.1), a school (Science 0097 v1) and Past Papers Academy (English 0058 v2.1 and English as a Second Language 0057 v3.0). Confirm these editions with the school. External documents require a connection.

## Local verification

Build the web project with `npm run build` from `web`. Use the repository’s existing local Wrangler setup with both the front end and the Worker for online rooms. A static preview alone cannot host a match. Keep the web build and Worker from the same revision.

From the repository root, use these checks with local Playwright browsers and an isolated development server. Replace the example loopback port if needed.

```sh
URL=http://127.0.0.1:8787 node web/scripts/test-school.mjs
node web/scripts/check-school-readiness.mjs http://127.0.0.1:8787
node scripts/volcan-sports.mjs
node web/scripts/check-volcan-coach.mjs
node web/scripts/check-volcan-sports.mjs http://127.0.0.1:8787 --overtime
node web/scripts/check-volcan-online.mjs http://127.0.0.1:8787 --signature --guest-wins
cd web
npm test
npm run test:e2e -- e2e/curriculum-readiness.e2e.ts e2e/extended-learning.e2e.ts e2e/daily-missions.e2e.ts e2e/teacher-vault.e2e.ts e2e/volcan-cup-labs.e2e.ts
```

The teacher interface suite uses simulated class service replies. The separate readiness script tests a real local Worker with two isolated Chromium contexts, a cold school cache, offline practice, a reconnect during a quiz, projection and room deletion. The sports and Battle browser scripts use a local Worker and separate clients.
