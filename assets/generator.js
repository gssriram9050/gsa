/* © 2026 Sriram G S. All rights reserved. Unauthorized copying, cloning or redistribution is prohibited. */
const INK = "#1f2430";
const SHOW_GUIDES = false;
const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
let current = null;   /* the active session id, or null while the picker is showing */

const $ = id => document.getElementById(id);

function cleanName(){
  return $("name").value.replace(/\s+/g," ").trim();
}

/* ---------- Template loading (one Image per session, loaded on demand) ---------- */
function ensureTemplate(s){
  if(s.ready) return s.ready;
  s.img = new Image();
  s.loaded = false;
  s.ready = new Promise(resolve => {
    s.img.onload = () => { s.loaded = true; resolve(); };
    s.img.onerror = () => resolve();
  });
  s.img.src = s.template;
  return s.ready;
}

/* ---------- Drawing ---------- */
function drawField(f, text, guides){
  const maxW = f.maxW || (f.w - 40);
  let size = f.size;
  const family = f.font || '"Outfit", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.font = f.weight + " " + size + "px " + family;
  while(text && ctx.measureText(text).width > maxW && size > 18){
    size -= 1;
    ctx.font = f.weight + " " + size + "px " + family;
  }
  if(guides){
    ctx.save();
    ctx.strokeStyle = "rgba(66,133,244,.9)";
    ctx.fillStyle = "rgba(66,133,244,.10)";
    ctx.lineWidth = 3;
    ctx.setLineDash([14,10]);
    const top = f.y - f.gap - f.size - 12;
    const h = f.size + 16 + f.gap - 8;
    ctx.fillRect(f.cx - f.w/2, top, f.w, h);
    ctx.strokeRect(f.cx - f.w/2, top, f.w, h);
    ctx.restore();
    ctx.textAlign = "center";
    ctx.font = f.weight + " " + size + "px " + family;
  }
  ctx.fillStyle = f.ink || INK;
  ctx.fillText(text, f.cx, f.y - f.gap);
}

function render(guides){
  const s = current && SESSIONS[current];
  if(!s || !s.loaded) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(s.img, 0, 0, canvas.width, canvas.height);
  for(const key of Object.keys(s.fields)){
    const text = key === "name" ? (s.isLocked || (window.GATE && GATE.state() !== "open") ? "" : cleanName()) : s.locked[key];
    drawField(s.fields[key], text, guides);
  }
}

function refresh(){
  const gate = window.GATE ? GATE.state() : "open";
  $("name").readOnly = gate !== "open";
  const locked = !!(current && SESSIONS[current].isLocked);
  $("name").disabled = locked;
  $("name").placeholder = locked ? "🔒 Locked" : "Enter your full name";
  if(locked) $("name").value = "";
  document.querySelector(".lockmsg").hidden = !locked;
  const hasName = cleanName().length > 0;
  $("pdf").disabled = locked || gate === "used" || (gate === "open" && !hasName);
  $("pdf").classList.toggle("waiting", gate === "gated");
  $("png").disabled = locked || gate === "used" || (gate === "open" && !hasName);
  $("png").classList.toggle("waiting", gate === "gated");
  $("print").disabled = locked || gate === "used" || (gate === "open" && !hasName);
  $("print").classList.toggle("waiting", gate === "gated");
  render(SHOW_GUIDES);
}

/* ---------- Exports ---------- */
function fileBase(){
  const s = SESSIONS[current];
  const n = cleanName().replace(/[^A-Za-z0-9]+/g,"_").replace(/^_|_$/g,"");
  return s.filePrefix + (n ? "_" + n : "");
}

function download(url, filename){
  const a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
}

function exportPNG(){
  if(window.GATE && GATE.state() !== "open"){ GATE.warn(); return; }
  if(current && SESSIONS[current].isLocked) return;
  if(!current || !cleanName()) return;
  if(!SESSIONS[current].loaded) return;   // never spend the certificate on a blank canvas
  render(false);
  if(window.GATE && !GATE.claim()) return;
  canvas.toBlob(blob => {
    const url = URL.createObjectURL(blob);
    download(url, fileBase() + ".png");
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    refresh();
  }, "image/png");
}

function exportPDF(){
  if(window.GATE && GATE.state() !== "open"){ GATE.warn(); return; }
  if(current && SESSIONS[current].isLocked) return;
  if(!current || !cleanName()) return;
    if(window.GATE && !window.jspdf){ $("gatemsg").textContent = "PDF tool did not load. Use Download PNG."; return; }
if(!SESSIONS[current].loaded) return;   // never spend the certificate on a blank canvas
  render(false);
  if(window.GATE && !GATE.claim()) return;
  const data = canvas.toDataURL("image/png");
  const { jsPDF } = window.jspdf;
  const w = 1288, h = Math.round(1288 * canvas.height / canvas.width);
  const pdf = new jsPDF({orientation:"landscape", unit:"px", format:[w,h], compress:true});
  pdf.addImage(data, "PNG", 0, 0, w, h);
  pdf.save(fileBase() + ".pdf");
  refresh();
}

function exportPrint(){
  if(window.GATE && GATE.state() !== "open"){ GATE.warn(); return; }
  if(current && SESSIONS[current].isLocked) return;
  if(!current || !cleanName()) return;
  if(!SESSIONS[current].loaded) return;   // never spend the certificate on a blank canvas
  render(false);
  if(window.GATE && !GATE.claim()) return;
  const img = $("printImg");
  img.onload = () => { img.onload = null; window.print(); };
  img.src = canvas.toDataURL("image/png");
  refresh();
}

/* ---------- Views ---------- */
function loadFonts(){
  return document.fonts && document.fonts.load
    ? Promise.all([
        document.fonts.load('500 40px "Outfit"'),
        document.fonts.load('600 40px "Outfit"'),
        document.fonts.load('400 40px "Mrs Saint Delafield"', "G.S.Sriram")
      ]).catch(()=>{})
    : Promise.resolve();
}

function buildPicker(){
  const cards = $("cards"), seg = $("seg");
  for(const id of Object.keys(SESSIONS)){
    const s = SESSIONS[id];

    const card = document.createElement("button");
    card.type = "button";
    card.className = "session-card";
    card.style.setProperty("--accent", s.accent);
    card.innerHTML =
      '<span class="thumb"><img alt="" loading="lazy"></span>' +
      '<span class="card-body">' +
        '<span class="eyebrow"></span>' +
        '<span class="ev"></span>' +
        '<span class="sub"></span>' +
        '<span class="dt"></span>' +
        '<span class="go">' + (s.isLocked ? '🔒 Locked · View preview' : 'Get your certificate &rarr;') + '</span>' +
      '</span>';
    card.querySelector("img").src = s.template;
    card.querySelector(".eyebrow").textContent = s.eyebrow;
    card.querySelector(".ev").textContent = s.title;
    card.querySelector(".sub").textContent = s.sub;
    card.querySelector(".dt").textContent = s.dateLabel;
    card.addEventListener("click", () => go(id));
    cards.appendChild(card);

    const b = document.createElement("button");
    b.type = "button";
    b.dataset.id = id;
    b.textContent = s.tab;
    b.addEventListener("click", () => go(id));
    seg.appendChild(b);
  }
}

function go(id){
  const slug = id === "game-on" ? "product-trials" : id;
  location.href = document.body.dataset.base + (slug ? slug + "/" : "");
}

function setStep(n){
  document.querySelectorAll("#steps li").forEach(li => {
    const on = Number(li.dataset.step) === n;
    li.classList.toggle("on", on);
    if(on) li.setAttribute("aria-current","step"); else li.removeAttribute("aria-current");
  });
}

function showPicker(){
  const fromSession = current !== null;
  current = null;
  setStep(1);
  $("app").hidden = true;
  $("picker").hidden = false;
  
  if(fromSession){
    const first = $("cards").querySelector("button");
    if(first) first.focus({preventScroll:true});
  }
}

function openSession(id){
  const s = SESSIONS[id];
  current = id;
  $("picker").hidden = true;
  $("app").hidden = false;
  

  $("app").style.setProperty("--accent", s.accent);
  setStep(2);
  $("sessionTitle").textContent = s.title;
  $("sessionDate").textContent = s.sub + " · " + s.dateLabel;
  $("seg").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.id === id)));

  const dl = $("locked");
  dl.textContent = "";
  for(const [k, v] of s.summary){
    const row = document.createElement("div");
    const dt = document.createElement("dt"), dd = document.createElement("dd");
    dt.textContent = k + ": ";
    dd.textContent = v;
    row.append(dt, dd);
    dl.appendChild(row);
  }

  $("sessionTitle").focus({preventScroll:true});
  ctx.clearRect(0,0,canvas.width,canvas.height);
  Promise.all([ensureTemplate(s), loadFonts()]).then(() => { if(current === id) refresh(); });
  refresh();
}

function route(){
  const id = document.body.dataset.session;
  if(SESSIONS[id]) openSession(id); else showPicker();
}

(function init(){
  if(window.GATE) GATE.onchange = refresh;
  buildPicker();
  $("name").addEventListener("input", refresh);
  $("png").addEventListener("click", exportPNG);
  $("pdf").addEventListener("click", exportPDF);
  $("print").addEventListener("click", exportPrint);
  $("back").addEventListener("click", () => go(""));
  
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(refresh);
  route();
})();
