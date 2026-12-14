/* Headless smoke test: runs index.html's inline script against a DOM stub,
   starts each level, auto-dispatches, fast-forwards the sim, checks state.
   Usage: node smoke-test.js */
const fs = require('fs'), vm = require('vm');
const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const inline = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]).join('\n');

function makeEl(id) {
  const el = { id, children: [], style: {}, dataset: {}, _html: '', textContent: '',
    className: '', disabled: false, width: 1200, height: 700,
    classList: { _s: new Set(), add(c){this._s.add(c)}, remove(c){this._s.delete(c)},
      contains(c){return this._s.has(c)}, toggle(c,f){f?this._s.add(c):this._s.delete(c)} },
    appendChild(c){ this.children.push(c); return c; },
    addEventListener(){}, click(){ if (this.onclick) this.onclick({target:this}); },
    getBoundingClientRect(){ return {width:1200,height:700,left:0,top:0}; },
    getContext(){ return new Proxy({}, { get:(t,p)=> p==='createLinearGradient'
      ? ()=>({addColorStop(){}}) : (typeof p==='string' ? ()=>{} : undefined),
      set:()=>true }); },
    parentElement: null };
  Object.defineProperty(el, 'innerHTML', { get(){return this._html},
    set(v){ this._html = v; if (v === '') this.children = []; } });
  return el;
}
const els = {};
const documentStub = {
  getElementById(id){ return els[id] || (els[id] = makeEl(id)); },
  createElement(){ return makeEl(''); },
  querySelectorAll(){ return []; },
};
documentStub.getElementById('map').parentElement = makeEl('mapwrap');
let rafCb = null;
const sandbox = { console, setTimeout, clearTimeout, Math, JSON,
  document: documentStub, localStorage: { _d:{}, getItem(k){return this._d[k]||null},
    setItem(k,v){this._d[k]=v} },
  performance: { now: () => 0 },
  requestAnimationFrame(cb){ rafCb = cb; return 1; },
  addEventListener(){}, devicePixelRatio: 1 };
sandbox.window = sandbox; sandbox.self = sandbox;
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(__dirname + '/logic.js', 'utf8'), sandbox);
vm.runInContext(inline, sandbox);

let pass = 0, fail = 0;
const ok = (n, c) => { c ? pass++ : fail++; console.log(c ? 'PASS' : 'FAIL', n); };
const api = sandbox.window.__CCC_GAME;
ok('game API exposed', !!api && typeof api.startLevel === 'function');

for (let lvl = 0; lvl < 3; lvl++) {
  api.startLevel(lvl);
  const G = api.G; G.speed = 4;
  ok(`level ${lvl+1} starts with orders+vehicles`, G.orders.length >= 4 && G.vehicles.length >= 4);
  let ts = 0, guard = 0;
  while (!G.over && guard++ < 20000) {           // greedy bot plays the whole shift
    for (let i = 0; i < 6; i++) api.autoDispatch();
    if (G.budget > 1000) api.buyUpgrade(sandbox.window.CCC.UPGRADES[guard % 4]);
    const cb = rafCb; rafCb = null; ts += 250; cb(ts);  // 0.25s real × 4 speed = 1s sim
  }
  ok(`level ${lvl+1} shift completes`, G.over === true);
  ok(`level ${lvl+1} bot delivered >0 (got ${G.delivered})`, G.delivered > 0);
  console.log(`  level ${lvl+1}: delivered=${G.delivered} rejected=${G.rejected} expired=${G.expired} profit=${Math.round(G.profit)} rep=${Math.round(G.rep)}`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
