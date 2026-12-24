"use strict";
/* Live demo checks. Developer: Abdalmahmoud Adil Alnoor Suliman. Run: node tests/live-demo.test.js */
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "live-demo", "index.html"), "utf8");
const js = fs.readFileSync(path.join(root, "live-demo", "app.js"), "utf8");
const css = fs.readFileSync(path.join(root, "live-demo", "style.css"), "utf8");

let passed = 0;
function check(name, fn){ fn(); passed++; console.log("ok - " + name); }

check("credit appears in the page", () => {
  assert(html.includes("Abdalmahmoud Adil Alnoor Suliman"));
  assert(html.includes("عبدالمحمود عادل النور سليمان"));
});
check("no external requests or CDN", () => {
  assert(!/https?:\/\//.test(html + js + css), "external URL found");
  assert(!html.includes("cdn"));
});
check("no em dash in visible demo files", () => {
  assert(!(html + js + css).includes("—"));
});
check("arabic rtl and english are wired", () => {
  assert(js.includes('dir = state.lang==="ar" ? "rtl" : "ltr"'));
  assert(js.includes("حجز الزيارة") || js.includes("احجز زيارة"));
});
check("one click demo accounts exist", () => {
  ["buyer@demo.sa","agent@demo.sa","admin@demo.sa","demo1234"].forEach(s => assert(js.includes(s), s));
});
check("core features are present", () => {
  ["filtered","toggleFav","toggleCompare","mortgageCalc","rentCalc","yieldCalc",
   "takenSlots","renderAnalytics","renderDashboard","openDetail","openCompare",
   "notify","localStorage"].forEach(s => assert(js.includes(s), s));
});
check("responsive and dark theme styles exist", () => {
  assert(css.includes("@media (max-width:920px)"));
  assert(css.includes('data-theme="dark"'));
});

const store = {};
const sandbox = {
  console, setTimeout, clearTimeout,
  localStorage: { getItem: k => store[k] || null, setItem: (k,v) => { store[k]=v; } },
  document: { addEventListener(){}, querySelector(){ return null; }, querySelectorAll(){ return []; } },
  window: {}
};
sandbox.window = sandbox;
vm.createContext(sandbox);
vm.runInContext(js, sandbox);
const api = sandbox.DarVisit;
check("calculator math is exposed and correct", () => {
  const m = api.mortgageCalc(1450000, 290000, 4.5, 25);
  assert.strictEqual(m.principal, 1160000);
  assert(m.monthly > 6000 && m.monthly < 7000, String(m.monthly));
  assert.strictEqual(api.rentCalc(15000, 4500).verdict, "comfortable");
  assert.strictEqual(Math.round(api.yieldCalc(1000000, 80000, 10000).net), 7);
});
check("seed has 18 fictional listings and 4 users", () => {
  const s = api.seedState();
  assert.strictEqual(s.properties.length, 18);
  assert.strictEqual(s.users.length, 4);
  assert.strictEqual(s.properties.filter(p => p.status === "pending").length, 1);
});
check("svg gallery scenes render", () => {
  const p = api.seedState().properties[0];
  [0,1,2].forEach(scene => assert(api.visual(p, scene).includes("<svg")));
});
console.log(passed + " live demo checks passed");
