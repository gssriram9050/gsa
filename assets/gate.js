/* © 2026 Sriram G S. All rights reserved. Unauthorized copying, cloning or redistribution is prohibited. */
(() => {
const C = window.DEC_CONFIG || {}, KEY = "gsa-2026-december-pu", $ = id => document.getElementById(id);
const EMBED = `https://tally.so/embed/${C.tallyFormId}?alignLeft=1&hideTitle=1&transparentBackground=1&dynamicHeight=1`;
const WIDGET = "https://tally.so/widgets/embed.js";
let storageOK = true, opened = false;
const ISSUED = "Your certificate has already been issued.";
function load(){
  const s = {pre:false, post:false, form:false, used:false};
  try { Object.assign(s, JSON.parse(localStorage.getItem(KEY)) || {}); } catch(e) { storageOK = false; }
  return s;
}
let st = load();
function save(){
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch(e) { storageOK = false; }
  return storageOK;
}
const state = () => !storageOK ? "gated" : st.used ? "used" : st.pre && st.post && st.form ? "open" : "gated";
const warn = () => { $("gatemsg").textContent = !storageOK ? "Allow site storage in your browser to continue." : st.used ? ISSUED : "Fill the form first"; };

function draw(){
  [["pre", true], ["post", st.pre]].forEach(([k, ready]) => {
    const a = $(k + "Link");
    if (ready) a.href = C[k + "SurveyUrl"]; else a.removeAttribute("href");
    a.setAttribute("aria-disabled", String(!ready));
    $(k + "Note").textContent = st[k] ? "✓ Completed" : ready ? "Open and submit the survey" : "Locked until Step 1";
    $(k + "Box").classList.toggle("done", st[k]);
  });
  const ready = st.pre && st.post;
  $("formBox").classList.toggle("done", st.form);
  $("formNote").textContent = st.form ? "✓ Completed" : ready ? "Open the form and submit it" : "Locked until Steps 1 and 2";
  $("openForm").hidden = st.form || opened;
  $("openForm").disabled = !ready;
  $("formArea").hidden = st.form || !opened;
  $("retry").hidden = !st.used;
  if (st.form) $("frame").textContent = "";          // collapse and remove the embed
  $("gatemsg").textContent = !storageOK ? "Allow site storage in your browser to continue."
    : st.used ? ISSUED
    : state() === "open" ? "All steps are done. You can download or print once." : "";
}
const changed = () => { draw(); if (window.GATE.onchange) window.GATE.onchange(); };
const mark = k => { st = load(); st[k] = true; save(); changed(); };

function openForm(){
  if (!(st.pre && st.post)) return warn();
  opened = true;
  const f = document.createElement("iframe");
  Object.entries({"data-tally-src":EMBED, loading:"lazy", width:"100%", height:"679", frameborder:"0",
    marginheight:"0", marginwidth:"0", title:"Product_Understanding-December-2026"}).forEach(([k, v]) => f.setAttribute(k, v));
  $("frame").append(f);
  const run = () => window.Tally ? window.Tally.loadEmbeds() : document.querySelectorAll("iframe[data-tally-src]:not([src])").forEach(e => e.src = e.dataset.tallySrc);
  if (window.Tally) run();
  else {
    const s = document.createElement("script");
    s.src = WIDGET; s.onload = run; s.onerror = run; document.body.append(s);
  }
  draw();
}

addEventListener("message", e => {
  if (e.origin !== "https://tally.so" || typeof e.data !== "string" || !e.data.includes("Tally.FormSubmitted")) return;
  try { if (JSON.parse(e.data).payload.formId !== C.tallyFormId) return; } catch(x) { return; }
  if (st.pre && st.post) mark("form");
});

window.GATE = {
  state, warn, draw,
  claim(){                                 // one certificate only, checked again across tabs
    st = load();
    if (state() !== "open") { warn(); changed(); return false; }
    st.used = true;
    if (!save()) return false;
    draw(); return true;
  }
};
$("preLink").addEventListener("click", () => mark("pre"));
$("postLink").addEventListener("click", () => { if (st.pre) mark("post"); });
$("openForm").onclick = openForm;
$("confirmForm").onclick = () => { if (opened && st.pre && st.post) mark("form"); };
$("name").addEventListener("pointerdown", () => { if (state() !== "open") warn(); });
addEventListener("afterprint", () => { if (st.used) $("printImg").removeAttribute("src"); });
// Try Again never unlocks: it wipes the gate state and starts over at Step 1.
$("retry").onclick = () => {
  try { localStorage.removeItem(KEY); } catch(e) { storageOK = false; return warn(); }
  location.reload();
};
addEventListener("storage", () => {
  st = load();
  if (!(st.pre && st.post)) { opened = false; $("frame").textContent = ""; }
  changed();
});
draw();
})();
