# ❄ Cold Chain Commander

A cold-chain dispatch **simulation & management** game for the browser.
You run a regional cold-chain network: vaccines, insulin, seafood, flowers,
berries and ice cream all spoil if they warm up — and deadlines, traffic,
storms and heatwaves are against you.

Built for **OpenGame Game Jam #1** (Simulation & management genre).
Free to play, no account, no ads, works offline from static files.

## Play

Open `index.html` in a desktop browser (or serve the folder with any static
server, e.g. `python3 -m http.server`). Mouse + keyboard, responsive to
window resizing.

## How to play

1. **Click an order card** — note cargo, route, deadline and payout.
2. **Choose ice** (None / Standard / Max). Ice absorbs heat and keeps cargo
   cold, but costs money. Vaccines and ice cream want Max.
3. **Dispatch** a vehicle (click one in the fleet list or on the map), or
   press **A** for Auto-Dispatch, which scores every idle vehicle by ETA,
   cost, capacity and deadline slack.
4. Optionally route **🏭 Via hub** to re-ice and re-chill mid-trip at a
   cold hub — slower and pricier, but rescues long hot hauls.
5. Cargo **quality** falls once it warms past its safe threshold. Deliver
   cold and on time for a **15% bonus**; below 30% quality the customer
   rejects the load and your reputation takes a hit.
6. Spend earnings on **upgrades**: vacuum insulation, turbo fleet,
   pre-cool stations, hub network, extra vans.

### Three shifts (campaign)

| Shift | Scenario | Fleet | Goal |
|---|---|---|---|
| 1. Coastal Fresh | Seafood & flowers, weekend rush | 3 trucks, 1 van | 14 deliveries, $1,000 profit |
| 2. Vaccine Airlift | Frozen cargo, one runway | +1 van, 1 plane | 20 deliveries, $2,400 profit |
| 3. Heatwave Metropolis | 36°C, gridlock, every fridge calling | 4 trucks, 2 vans, 2 planes | 26 deliveries, $3,800 profit |

Random events — heatwaves (+8°C), gridlock (roads at 55%), storm cells
(planes at 50%), reliability bonuses — keep every shift different.
Star ratings, unlocks and best profits save to `localStorage`.

### Controls

| Key | Action |
|---|---|
| Mouse | Select orders / vehicles / nodes, buttons |
| `Space` | Pause |
| `1` `2` `3` | Speed 1× / 2× / 4× |
| `Tab` | Cycle waiting orders |
| `A` | Auto-Dispatch |
| `Enter` | Dispatch selected |
| `H` | Toggle via-hub routing |
| `M` | Mute |
| `Esc` | Menu |

## Tech

- Pure HTML5 Canvas + DOM UI, **zero dependencies**, ~48 KB total.
- `logic.js` — pure simulation model (temperature/ice physics, quality
  decay, payout, order generation, assignment scoring), shared between
  browser and Node tests.
- `index.html` — rendering (animated routes, weather particles, quality
  rings), UI, WebAudio sound effects (no audio assets), tutorial.
- All art is drawn in code / emoji; no external assets or network calls.

## Tests

```bash
node test.js        # 38 logic tests
node smoke-test.js  # headless DOM-stub playthrough of all 3 shifts (greedy bot)
```
