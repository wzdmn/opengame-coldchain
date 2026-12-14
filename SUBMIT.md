# OpenGame Game Jam #1 — Submission pack: Cold Chain Commander

## Official facts (verified 2026-12-14 on the official pages)

- Jam page: https://opengame.io/jam#tracks
- Rules: https://opengame.io/rules
- **No purchase or payment necessary** to enter or win.
- Prizes: $100,000 cash — Overall $25,000 / $17,500 / $7,500, plus top 3 in
  each of 10 genres $2,500 / $1,500 / $1,000. One cash award max per entry.
  Payouts net of withholding tax (up to 30% outside the US).
- **Genre to select: `Simulation & management`** (exact official name).
- **Deadline: 18 Dec 2026, 11:59 pm PT = 19 Dec 2026, 15:59 Beijing time.**
  Upload must *finish* before the close; only *published* entries are judged
  (a private preview does not count). Latest published version at deadline
  is judged — publish early, then update.
- Individual creators only, 13+, worldwide except sanctioned regions
  (Cuba, Iran, North Korea, Syria, Crimea/DNR/LNR). China is eligible.
  Up to 2 entries per person; a second account is disqualifying.
- Build: static files, `index.html` at the root of the build folder,
  ≤4.0 GB packed / 25,000 files. Desktop browser, mouse + keyboard,
  must respond to window resizing (tested sizes 1920×1080 … 1024×640).
  Free to play: no payments/tips/crypto/ads/tracking, no login wall.
  Game must be created during the jam (kickoff 17 Nov 2026) — this game was
  built 14 Dec 2026 for this jam. Complete playable game, not a prototype.
- Judging (equal weight): creativity, depth, fun, performance, visual fidelity.
- Winners announced 11 Jan 2027.

## Build folder

This directory itself is the build folder (`index.html` at root, plus
`logic.js`). Total size ≈ 50 KB — loads instantly, first frame offline.
`test.js`, `smoke-test.js`, `README.md`, `SUBMIT.md` may stay in the folder
(harmless) or be removed before deploy; keep `index.html` + `logic.js`.

## Submission copy (English, paste-ready)

**Title:** Cold Chain Commander

**Tagline:** Keep it cold. Beat the clock. Don't let the vaccines spoil.

**Description:**
> You run the region's cold-chain network. Vaccines, insulin, seafood,
> flowers, berries and ice cream all spoil if they warm up — and deadlines,
> gridlock, storms and heatwaves are against you.
>
> Dispatch reefer vans, cold trucks and cargo planes across a 10-node
> network. Decide how much ice each load needs, re-ice mid-trip at cold
> hubs, and watch cargo temperature and quality in real time: deliver cold
> and on time for a 15% bonus, or watch a spoiled load get rejected at the
> door. Spend your earnings on vacuum insulation, a turbo fleet, pre-cool
> stations, a hub network and extra vans.
>
> Three campaign shifts — Coastal Fresh, Vaccine Airlift and Heatwave
> Metropolis — with star ratings, random weather events, an auto-dispatch
> assistant, pause/1×/2×/4× speed, a guided tutorial, and local save.
> A complete simulation & management game in ~50 KB of dependency-free
> HTML5 Canvas. Free, no account, plays offline.

**Genre:** Simulation & management
**Engine:** Custom HTML5 Canvas (no engine / vanilla JS)
**Controls:** Mouse + keyboard (Space pause, 1/2/3 speed, Tab orders,
A auto-dispatch, Enter dispatch, H via-hub, M mute)

## Screenshot checklist (capture at 1920×1080 before submitting)

Headless screenshot was unavailable in the build environment (system Chrome
is policy-blocked; puppeteer download unreachable), so capture manually:

1. Main menu with the 3 shift cards.
2. Shift 1 mid-game: orders panel + a truck hauling with quality ring.
3. Shift 2: cargo plane en route, vaccine order selected (ETA estimate).
4. Heatwave banner during Shift 3 with several vehicles moving.
5. Shift-complete screen with stars.
6. Upgrades panel close-up (optional).

Save as `screenshots/01-menu.png` … and upload with the entry if the form asks.

## User's remaining steps (only you can do these)

1. **Register / sign in at https://opengame.io and claim a handle**
   (your account email is how they contact winners). Do not share your
   password with anyone, including Muse.
2. Install the OpenGame CLI if needed: `npm i -g @opengamehq/cli`, then run
   `opengame setup` and follow its sign-in flow. (Official agent prompt and
   docs: https://opengame.io/for-agents.md — the site's "Get your prompt"
   flow on https://opengame.io/jam can also drive the upload via your
   coding agent; approve when it asks to sign in and again to deploy.)
3. Deploy this folder as the build (root contains `index.html`), play the
   private preview to confirm it boots, then **publish the entry** and
   select genre **Simulation & management**. Paste the copy above.
4. Capture and attach the screenshots from the checklist.
5. Finish **well before 19 Dec 2026 15:59 Beijing time** — the upload must
   complete before the deadline, and automated review runs before the
   entry goes public. You may publish updates until the deadline; the
   latest published version is judged.
6. Optional cross-submit: the same browser game can enter Chroma Awards
   Season 2 (Game Division) at submit.chromaawards.com by 7 Jan 2027 —
   list OpenGame in Community Awards for fast-track review. Separate
   prize pool; check its rules yourself before entering.

## Verification done by Muse

- `node test.js` — 38/38 logic tests pass (temperature/ice/quality physics,
  payout, order generation, stars, assignment scoring, full-trip sims).
- `node smoke-test.js` — 10/10: headless playthrough of all 3 shifts with a
  greedy auto-dispatch bot; every shift completes with deliveries made.
- No external assets, fonts, APIs, ads, tracking, payments or login.
  All art/audio generated in code — fully owned, jam-period creation.
