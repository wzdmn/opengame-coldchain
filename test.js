/* Node logic tests: node test.js */
const C = require('./logic.js');
let pass = 0, fail = 0;
function ok(name, cond) { if (cond) { pass++; console.log('PASS', name); } else { fail++; console.log('FAIL', name); } }
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;

// data integrity
ok('3 levels', C.LEVELS.length === 3);
ok('10 nodes, unique ids', C.NODES.length === 10 && new Set(C.NODES.map(n => n.id)).size === 10);
ok('every level cargo exists', C.LEVELS.every(l => l.cargo.every(k => C.CARGO[k])));
ok('levels escalate', C.LEVELS[0].targetProfit < C.LEVELS[1].targetProfit && C.LEVELS[1].targetProfit < C.LEVELS[2].targetProfit);
ok('hubs exist', C.NODES.filter(n => n.hub).length >= 3);
ok('upgrades have caps', C.UPGRADES.every(u => u.max >= 2 && u.cost > 0));

// temperature: ice slows warming and depletes
let warm = { temp: -18, ice: 0 }, iced = { temp: -18, ice: 5 };
for (let i = 0; i < 60; i++) {
  warm = C.stepTemperature(warm, 1, { ambient: 30, sens: 0.55, insulation: 1 });
  iced = C.stepTemperature(iced, 1, { ambient: 30, sens: 0.55, insulation: 1 });
}
ok('ice keeps cargo colder', iced.temp < warm.temp - 3);
ok('ice depletes', iced.ice < 5);
ok('temp never exceeds ambient', C.stepTemperature({ temp: 29.9, ice: 0 }, 100, { ambient: 30, sens: 1, insulation: 1 }).temp <= 30);
ok('insulation slows warming',
  C.stepTemperature({ temp: 0, ice: 0 }, 10, { ambient: 30, sens: 0.5, insulation: 0.5 }).temp <
  C.stepTemperature({ temp: 0, ice: 0 }, 10, { ambient: 30, sens: 0.5, insulation: 1 }).temp);
ok('heatwave ambient warms faster',
  C.stepTemperature({ temp: 0, ice: 0 }, 10, { ambient: 42, sens: 0.5, insulation: 1 }).temp >
  C.stepTemperature({ temp: 0, ice: 0 }, 10, { ambient: 24, sens: 0.5, insulation: 1 }).temp);

// quality
ok('quality holds below threshold', C.stepQuality(100, -12, -10, 60) === 100);
ok('quality decays above threshold', C.stepQuality(100, 0, -10, 10) < 90);
ok('hotter decays faster', C.stepQuality(100, 20, -10, 10) < C.stepQuality(100, 0, -10, 10));
ok('quality floors at 0', C.stepQuality(5, 40, -10, 1000) === 0);

// travel / serve / cost
const a = C.nodeById('port'), b = C.nodeById('capital');
ok('plane faster than truck', C.travelTime(a, b, 'plane') < C.travelTime(a, b, 'truck'));
ok('speed multiplier helps', C.travelTime(a, b, 'truck', 1.5) < C.travelTime(a, b, 'truck', 1));
ok('plane needs airstrips', C.canServe('plane', 'airport', 'capital') && !C.canServe('plane', 'port', 'capital'));
ok('truck serves anywhere', C.canServe('truck', 'port', 'farm'));
ok('more ice costs more', C.dispatchCost(50, 'truck', 5, 6) > C.dispatchCost(50, 'truck', 0, 6));
ok('plane costs more than van', C.dispatchCost(50, 'plane', 2, 6) > C.dispatchCost(50, 'van', 2, 6));

// payout
const order = { payout: 1000 };
ok('on-time bonus', C.payoutFor(order, 100, -10) === 1150);
ok('quality scales payout', C.payoutFor(order, 50, -10) === 575);
ok('late penalty', C.payoutFor(order, 100, 90) < 1000 && C.payoutFor(order, 100, 90) > 400);
ok('spoiled rejected (0)', C.payoutFor(order, 29, -10) === 0);
ok('very late floors', C.payoutFor(order, 100, 10000) === 350);

// orders (seeded rng)
function rng(seed) { return () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; }
const r = rng(42); let ordersOk = true;
for (let i = 0; i < 500; i++) {
  const o = C.makeOrder(r, C.LEVELS[i % 3], i, 100);
  if (o.from === o.to || o.qty < 2 || o.qty > 10 || o.payout <= 0 || o.deadline <= 100) ordersOk = false;
  if (!C.LEVELS[i % 3].cargo.includes(o.cargo)) ordersOk = false;
}
ok('500 generated orders valid', ordersOk);

// stars
ok('0 stars when few deliveries', C.starsFor(99999, 2, C.LEVELS[0]) === 0);
ok('1 star baseline win', C.starsFor(100, C.LEVELS[0].targetDelivered, C.LEVELS[0]) === 1);
ok('3 stars excellence', C.starsFor(C.LEVELS[0].targetProfit, C.LEVELS[0].targetDelivered + 3, C.LEVELS[0]) === 3);
ok('negative profit no stars', C.starsFor(-5, 99, C.LEVELS[0]) === 0);

// assignment scoring
const veh = { type: 'truck', state: 'idle', x: a.x, y: a.y };
const o2 = { from: 'port', to: 'capital', qty: 6, deadline: 500 };
ok('idle truck score finite', isFinite(C.assignmentScore(o2, veh, 0, 1, 26)));
ok('busy vehicle excluded', C.assignmentScore(o2, { ...veh, state: 'hauling' }, 0, 1, 26) === Infinity);
ok('over-capacity excluded', C.assignmentScore({ ...o2, qty: 99 }, veh, 0, 1, 26) === Infinity);
ok('plane excluded without airstrip', C.assignmentScore(o2, { type: 'plane', state: 'idle', x: 0, y: 0 }, 0, 1, 26) === Infinity);

// full-trip simulation: vaccine, truck, max ice should survive a long haul in heat
function simulateTrip(ice, ambient, seconds) {
  let s = { temp: C.CARGO.vaccine.target, ice }, q = 100;
  for (let t = 0; t < seconds; t++) {
    s = C.stepTemperature(s, 1, { ambient, sens: C.CARGO.vaccine.sens, insulation: 1 });
    q = C.stepQuality(q, s.temp, C.CARGO.vaccine.threshold, 1);
  }
  return q;
}
ok('max-ice vaccine survives 60s heat haul', simulateTrip(5, 36, 60) > 70);
ok('no-ice vaccine spoils on 150s heat haul', simulateTrip(0, 36, 150) < 45);
ok('hub re-ice concept: colder start = better quality', simulateTrip(5, 28, 90) > simulateTrip(0, 28, 90));

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
