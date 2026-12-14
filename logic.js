/* Cold Chain Commander — pure simulation logic (browser + Node). No DOM. */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.CCC = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const CARGO = {
    vaccine: { name: 'Vaccines', icon: '💉', target: -18, threshold: -10, sens: 0.22, value: 26, color: '#7dd3fc' },
    insulin: { name: 'Insulin', icon: '🧪', target: 3, threshold: 8, sens: 0.17, value: 20, color: '#a5b4fc' },
    seafood: { name: 'Seafood', icon: '🦐', target: 0, threshold: 5, sens: 0.15, value: 15, color: '#fda4af' },
    flowers: { name: 'Flowers', icon: '🌸', target: 6, threshold: 14, sens: 0.10, value: 11, color: '#f9a8d4' },
    berries: { name: 'Berries', icon: '🫐', target: 2, threshold: 9, sens: 0.14, value: 13, color: '#c4b5fd' },
    icecream:{ name: 'Ice Cream', icon: '🍦', target: -22, threshold: -14, sens: 0.62, value: 17, color: '#fde68a' },
  };

  const NODES = [
    { id:'port',    name:'Azure Port',   x:10, y:72, type:'port',    hub:true },
    { id:'harbor',  name:'Harbor City',  x:26, y:52, type:'city',    hub:false },
    { id:'airport', name:'Skyport Intl', x:44, y:24, type:'airport', hub:true },
    { id:'capital', name:'Capital',      x:58, y:48, type:'city',    hub:true },
    { id:'farm',    name:'Bloom Valley', x:20, y:18, type:'farm',    hub:false },
    { id:'lab',     name:'Nova Labs',    x:72, y:16, type:'lab',     hub:false },
    { id:'resort',  name:'Sunset Resort',x:86, y:62, type:'city',    hub:false },
    { id:'clinic',  name:'North Clinic', x:88, y:30, type:'clinic',  hub:false },
    { id:'depot',   name:'Central Depot',x:46, y:78, type:'depot',   hub:true },
    { id:'market',  name:'Old Market',   x:68, y:80, type:'city',    hub:false },
  ];
  const nodeById = id => NODES.find(n => n.id === id);
  const AIRPORTS = ['airport','capital','clinic','resort']; // capital/clinic/resort have strips

  const LEVELS = [
    { id:1, name:'Coastal Fresh', sub:'Seafood & flowers for the weekend rush', duration:300, budget:900,
      targetProfit:1000, targetDelivered:14, spawnEvery:13, ambient:24, trucks:3, vans:1, planes:0,
      cargo:['seafood','flowers','berries'], weatherChance:0.10, deadline:[95,150] },
    { id:2, name:'Vaccine Airlift', sub:'Frozen cargo, tight windows, one runway', duration:360, budget:1400,
      targetProfit:2400, targetDelivered:20, spawnEvery:11, ambient:28, trucks:3, vans:2, planes:1,
      cargo:['vaccine','insulin','seafood','icecream'], weatherChance:0.16, deadline:[85,140] },
    { id:3, name:'Heatwave Metropolis', sub:'42°C, gridlock, and every fridge in the city calling', duration:420, budget:1900,
      targetProfit:3800, targetDelivered:26, spawnEvery:9, ambient:36, trucks:4, vans:2, planes:2,
      cargo:['vaccine','insulin','seafood','flowers','berries','icecream'], weatherChance:0.24, deadline:[80,130] },
  ];

  const VEHICLES = {
    van:   { name:'Reefer Van',   icon:'🚐', speed:5.5, capacity:6,  costPerUnit:1.1, insulation:0.85 },
    truck: { name:'Cold Truck',   icon:'🚚', speed:4, capacity:14, costPerUnit:1.6, insulation:1.0 },
    plane: { name:'Cargo Plane',  icon:'✈️', speed:14, capacity:10, costPerUnit:4.2, insulation:0.7 },
  };

  const UPGRADES = [
    { id:'insulation', name:'Vacuum Insulation', icon:'🧊', cost:350, max:3, desc:'Cargo warms 25% slower per level.' },
    { id:'turbo',      name:'Turbo Fleet',       icon:'⚡', cost:400, max:3, desc:'All vehicles 18% faster per level.' },
    { id:'precool',    name:'Pre-Cool Stations', icon:'❄️', cost:300, max:3, desc:'Cargo starts 3°C colder, +free ice per level.' },
    { id:'hubs',       name:'Hub Network',       icon:'🏭', cost:450, max:2, desc:'Re-icing at hubs is faster & cheaper; hubs chill cargo.' },
    { id:'fleet',      name:'Extra Reefer Van',  icon:'🚐', cost:600, max:3, desc:'Add one van at Central Depot.' },
  ];

  /* Temperature step: cargo warms toward ambient; ice absorbs heat first. */
  function stepTemperature(state, dt, opts) {
    const o = Object.assign({ ambient:26, sens:0.4, insulation:1, ice:0 }, opts || {});
    let temp = state.temp, ice = Math.max(0, state.ice);
    const gap = o.ambient - temp;
    let rate = o.sens * o.insulation * clamp(gap / 30, 0.15, 1.6); // °C per sec
    if (ice > 0) { const absorbed = Math.min(ice, rate * dt * 0.5); ice -= absorbed; rate *= 0.15; }
    temp += rate * dt;
    if (temp > o.ambient) temp = o.ambient;
    return { temp, ice };
  }

  /* Quality decays only above threshold; faster the hotter it gets. */
  function stepQuality(quality, temp, threshold, dt) {
    if (temp <= threshold) return clamp(quality, 0, 100);
    const over = temp - threshold;
    return clamp(quality - dt * (0.25 + over * 0.16), 0, 100);
  }

  function travelTime(a, b, vehicleType, speedMul) {
    const v = VEHICLES[vehicleType]; if (!v) return Infinity;
    return dist(a, b) / (v.speed * (speedMul || 1));
  }
  function canServe(vehicleType, fromId, toId) {
    if (vehicleType === 'plane') return AIRPORTS.includes(fromId) && AIRPORTS.includes(toId);
    return true;
  }
  function dispatchCost(distance, vehicleType, icePacks, qty) {
    const v = VEHICLES[vehicleType];
    return Math.round(distance * v.costPerUnit + icePacks * 18 + qty * 2);
  }
  function payoutFor(order, quality, secondsLate) {
    if (quality < 30) return 0; // rejected at the door
    let p = order.payout * (quality / 100);
    if (secondsLate <= 0) p *= 1.15;                       // on-time bonus
    else p *= clamp(1 - secondsLate / 180, 0.35, 1);      // late penalty
    return Math.round(p);
  }
  function makeOrder(rng, level, id, now) {
    const cargoKeys = level.cargo;
    const cargo = cargoKeys[Math.floor(rng() * cargoKeys.length)];
    let from = NODES[Math.floor(rng() * NODES.length)];
    let to = NODES[Math.floor(rng() * NODES.length)];
    let guard = 0;
    while ((to.id === from.id || dist(from, to) < 22) && guard++ < 40)
      to = NODES[Math.floor(rng() * NODES.length)];
    const qty = 2 + Math.floor(rng() * 9); // 2..10
    const d = dist(from, to);
    const c = CARGO[cargo];
    const payout = Math.round((c.value * qty + d * 4.0) * (0.9 + rng() * 0.35));
    const window = level.deadline[0] + rng() * (level.deadline[1] - level.deadline[0]);
    return { id, cargo, from: from.id, to: to.id, qty, payout, createdAt: now,
             deadline: now + window, status: 'waiting' };
  }
  function starsFor(profit, delivered, level) {
    if (delivered < Math.ceil(level.targetDelivered * 0.6) || profit < 0) return 0;
    let s = 1;
    if (profit >= level.targetProfit * 0.7 && delivered >= level.targetDelivered) s = 2;
    if (profit >= level.targetProfit && delivered >= level.targetDelivered + 3) s = 3;
    return s;
  }
  /* Score an assignment: lower is better. Used by Auto-Dispatch hint. */
  function assignmentScore(order, vehicle, now, speedMul, ambient) {
    if (vehicle.state !== 'idle') return Infinity;
    if (!canServe(vehicle.type, order.from, order.to)) return Infinity;
    if (VEHICLES[vehicle.type].capacity < order.qty) return Infinity;
    const pos = { x: vehicle.x, y: vehicle.y };
    const from = nodeById(order.from), to = nodeById(order.to);
    const t = travelTime(pos, from, vehicle.type, speedMul) + travelTime(from, to, vehicle.type, speedMul);
    const slack = order.deadline - now - t;
    const cost = dispatchCost(dist(from, to), vehicle.type, 2, order.qty);
    return t + cost * 0.05 + (slack < 0 ? 400 - slack * 2 : 0);
  }

  return { clamp, dist, CARGO, NODES, nodeById, AIRPORTS, LEVELS, VEHICLES, UPGRADES,
           stepTemperature, stepQuality, travelTime, canServe, dispatchCost,
           payoutFor, makeOrder, starsFor, assignmentScore };
});
