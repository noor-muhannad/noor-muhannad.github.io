(() => {
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const css = v => getComputedStyle(root).getPropertyValue(v).trim();
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let lang = store.get("noor-lang") || "en";
const T = (en, ar) => (lang === "ar" ? ar : en);

/* ---------- language & theme ---------- */
function applyLang() {
  root.lang = lang; root.dir = lang === "ar" ? "rtl" : "ltr";
  $$("[data-en]").forEach(el => { el.textContent = el.dataset[lang]; });
  $("#langBtn").textContent = lang === "ar" ? "English" : "العربية";
  document.title = T("Noor Muhannad Ahmed · AI & Cybersecurity Researcher", "نور مهند أحمد · باحثة في الذكاء الاصطناعي والأمن السيبراني");
  dnsRender(); driftDraw();
}
$("#langBtn").addEventListener("click", () => { lang = lang === "en" ? "ar" : "en"; store.set("noor-lang", lang); applyLang(); });
const savedTheme = store.get("noor-theme");
if (savedTheme) root.dataset.theme = savedTheme;
$("#themeBtn").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  store.set("noor-theme", root.dataset.theme);
  buildNet(); driftDraw();
});
const menuBtn = $("#menuBtn"), nav = $("#nav");
menuBtn.addEventListener("click", () => { const o = nav.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", o); });
$$("#nav a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));

/* ---------- scroll progress, reveal, nav highlight, counters ---------- */
const prog = $("#progress");
addEventListener("scroll", () => {
  const h = document.documentElement.scrollHeight - innerHeight;
  prog.style.width = (h > 0 ? (scrollY / h) * 100 : 0) + "%";
}, { passive: true });
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
$$(".reveal").forEach(el => io.observe(el));
const secIO = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) $$("#nav a").forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => secIO.observe(s));
const cIO = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; cIO.unobserve(e.target);
  const n = +e.target.dataset.count; let i = 0;
  const step = () => { i++; e.target.textContent = Math.round(n * Math.min(1, i / 30)); if (i < 30) requestAnimationFrame(step); };
  reduce ? (e.target.textContent = n) : step();
}), { threshold: .6 });
$$("[data-count]").forEach(el => cIO.observe(el));

/* ---------- background: drifting constellation ---------- */
const bg = $("#bg"), bx = bg.getContext("2d");
let pts = [], mouse = { x: -999, y: -999 };
function bgSize() {
  bg.width = innerWidth * devicePixelRatio; bg.height = innerHeight * devicePixelRatio;
  bx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  const n = Math.min(90, Math.floor(innerWidth * innerHeight / 16000));
  pts = Array.from({ length: n }, () => ({ x: Math.random() * innerWidth, y: Math.random() * innerHeight, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25 }));
}
addEventListener("resize", bgSize); bgSize();
addEventListener("pointermove", e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
function bgLoop() {
  bx.clearRect(0, 0, innerWidth, innerHeight);
  const c = css("--a2") || "#8f86ff", c2 = css("--a1") || "#ff4d7e";
  for (const p of pts) {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > innerWidth) p.vx *= -1;
    if (p.y < 0 || p.y > innerHeight) p.vy *= -1;
  }
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    for (let j = i + 1; j < pts.length; j++) {
      const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < 120) { bx.globalAlpha = (1 - d / 120) * .25; bx.strokeStyle = c; bx.beginPath(); bx.moveTo(a.x, a.y); bx.lineTo(b.x, b.y); bx.stroke(); }
    }
    const dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
    if (dm < 160) { bx.globalAlpha = (1 - dm / 160) * .6; bx.strokeStyle = c2; bx.beginPath(); bx.moveTo(a.x, a.y); bx.lineTo(mouse.x, mouse.y); bx.stroke(); }
    bx.globalAlpha = .55; bx.fillStyle = c; bx.beginPath(); bx.arc(a.x, a.y, 1.4, 0, 7); bx.fill();
  }
  bx.globalAlpha = 1;
  if (!reduce) requestAnimationFrame(bgLoop);
}
bgLoop();

/* ---------- hero radar ---------- */
const rc = $("#radar"), rx = rc.getContext("2d"), RW = 520, R = 240, C = RW / 2;
const LABELS = [["port scan", "فحص منافذ"], ["C2 beacon", "اتصال C2"], ["DNS tunnel", "نفق DNS"], ["odd login", "دخول غريب"], ["data spike", "قفزة بيانات"], ["new binary", "ملف تنفيذي جديد"]];
let blips = [], sweep = 0, hover = null;
function newBlip(bad) {
  const a = Math.random() * Math.PI * 2, r = bad ? 90 + Math.random() * 140 : Math.random() * 150 * Math.sqrt(Math.random());
  return { a, r, bad, life: 0, label: bad ? LABELS[Math.floor(Math.random() * LABELS.length)] : null };
}
for (let i = 0; i < 46; i++) blips.push(newBlip(false));
for (let i = 0; i < 4; i++) blips.push(newBlip(true));
rc.addEventListener("pointermove", e => {
  const b = rc.getBoundingClientRect(), x = (e.clientX - b.left) * RW / b.width, y = (e.clientY - b.top) * RW / b.height;
  hover = blips.find(p => p.bad && Math.hypot(C + Math.cos(p.a) * p.r - x, C + Math.sin(p.a) * p.r - y) < 14) || null;
});
rc.addEventListener("pointerleave", () => hover = null);
rc.addEventListener("click", e => {
  const b = rc.getBoundingClientRect(), x = (e.clientX - b.left) * RW / b.width - C, y = (e.clientY - b.top) * RW / b.height - C;
  const r = Math.hypot(x, y); if (r > R) return;
  const p = { a: Math.atan2(y, x), r, bad: r > 160, life: 0, label: r > 160 ? LABELS[Math.floor(Math.random() * LABELS.length)] : null };
  blips.push(p);
  $("#radarMsg").textContent = p.bad ? T("outside normal → alert", "خارج الطبيعي ← تنبيه") : T("inside normal → quiet", "ضمن الطبيعي ← هادئ");
});
function radarLoop() {
  const a2 = css("--a2"), a1 = css("--a1"), line = css("--line"), mut = css("--muted");
  rx.clearRect(0, 0, RW, RW);
  // normal region
  const g = rx.createRadialGradient(C, C, 0, C, C, 165);
  g.addColorStop(0, a2 + "33"); g.addColorStop(1, a2 + "05");
  rx.fillStyle = g; rx.beginPath(); rx.arc(C, C, 160, 0, 7); rx.fill();
  rx.strokeStyle = line; rx.lineWidth = 1;
  for (const r of [60, 120, 180, 240]) { rx.beginPath(); rx.arc(C, C, r, 0, 7); rx.stroke(); }
  rx.beginPath(); rx.moveTo(C - R, C); rx.lineTo(C + R, C); rx.moveTo(C, C - R); rx.lineTo(C, C + R); rx.stroke();
  rx.setLineDash([4, 5]); rx.strokeStyle = a2; rx.beginPath(); rx.arc(C, C, 160, 0, 7); rx.stroke(); rx.setLineDash([]);
  rx.fillStyle = mut; rx.font = "11px JetBrains Mono, monospace"; rx.fillText(T("learned normal", "الطبيعي المتعلَّم"), C + 8, C - 164);
  // sweep
  sweep = (sweep + (reduce ? 0 : .018)) % (Math.PI * 2);
  const sg = rx.createConicGradient ? rx.createConicGradient(sweep - .6, C, C) : null;
  if (sg) { sg.addColorStop(0, "transparent"); sg.addColorStop(.09, a1 + "55"); sg.addColorStop(.1, "transparent"); rx.fillStyle = sg; rx.beginPath(); rx.arc(C, C, R, 0, 7); rx.fill(); }
  rx.strokeStyle = a1; rx.lineWidth = 1.5; rx.beginPath(); rx.moveTo(C, C); rx.lineTo(C + Math.cos(sweep) * R, C + Math.sin(sweep) * R); rx.stroke();
  // blips
  for (const p of blips) {
    const x = C + Math.cos(p.a) * p.r, y = C + Math.sin(p.a) * p.r;
    let d = (sweep - ((p.a % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const lit = Math.max(0, 1 - d / 2.4);
    p.life++;
    if (p.bad) {
      rx.fillStyle = a1; rx.globalAlpha = .35 + lit * .65;
      rx.beginPath(); rx.arc(x, y, 4.5, 0, 7); rx.fill();
      if (lit > .9) { rx.strokeStyle = a1; rx.globalAlpha = 1 - (1 - lit) * 10; rx.beginPath(); rx.arc(x, y, 6 + (1 - lit) * 120, 0, 7); rx.stroke(); }
      if (hover === p) { rx.globalAlpha = 1; rx.fillStyle = a1; rx.font = "12px JetBrains Mono, monospace"; rx.fillText(T(p.label[0], p.label[1]), x + 10, y - 8); }
    } else {
      rx.fillStyle = a2; rx.globalAlpha = .25 + lit * .6; rx.beginPath(); rx.arc(x, y, 2.4, 0, 7); rx.fill();
    }
    rx.globalAlpha = 1;
  }
  if (blips.length > 70) blips.splice(50, 1);
  if (Math.random() < .004) { blips = blips.filter(b => !b.bad || Math.random() < .7); blips.push(newBlip(true)); }
  requestAnimationFrame(radarLoop);
}
radarLoop();

/* ---------- tabs ---------- */
$$(".tab").forEach(t => t.addEventListener("click", () => {
  $$(".tab").forEach(x => { x.classList.toggle("active", x === t); x.setAttribute("aria-selected", x === t); });
  $$(".panel").forEach(p => { const on = p.id === "panel-" + t.dataset.tab; p.classList.toggle("active", on); p.hidden = !on; });
  if (t.dataset.tab === "drift") driftDraw();
}));

/* ---------- A: XDR attack simulator ---------- */
const svg = $("#net"), NS = "http://www.w3.org/2000/svg";
const NODES = {
  atk: { x: 60, y: 70, l: "203.0.113.9", cls: "attacker" },
  c2: { x: 60, y: 290, l: "c2.example", cls: "attacker" },
  fw: { x: 200, y: 180, l: "gateway" },
  dns: { x: 330, y: 60, l: "dns" },
  srv: { x: 330, y: 300, l: "file-srv" },
  h1: { x: 460, y: 70, l: "ws-01" },
  h2: { x: 520, y: 180, l: "ws-02" },
  h3: { x: 460, y: 300, l: "ws-03" },
  siem: { x: 330, y: 180, l: "XDR core" }
};
const EDGES = [["atk", "fw"], ["c2", "fw"], ["fw", "dns"], ["fw", "srv"], ["fw", "siem"], ["siem", "h1"], ["siem", "h2"], ["siem", "h3"], ["dns", "h1"], ["srv", "h3"], ["dns", "siem"], ["srv", "siem"]];
function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent && parent.appendChild(e); return e; }
function buildNet() {
  svg.innerHTML = "";
  for (const [a, b] of EDGES) el("line", { class: "edge", x1: NODES[a].x, y1: NODES[a].y, x2: NODES[b].x, y2: NODES[b].y }, svg);
  for (const k in NODES) {
    const n = NODES[k], g = el("g", { class: "node " + (n.cls || ""), id: "n-" + k }, svg);
    el("circle", { cx: n.x, cy: n.y, r: k === "siem" ? 22 : 15 }, g);
    const t = el("text", { x: n.x, y: n.y + (k === "siem" ? 38 : 30) }, g); t.textContent = n.l;
  }
}
buildNet();
function packet(from, to, color, dur = 700) {
  return new Promise(res => {
    const a = NODES[from], b = NODES[to], p = el("circle", { class: "pkt", cx: a.x, cy: a.y, r: 3.2, fill: color }, svg);
    const t0 = performance.now();
    const f = now => { const k = Math.min(1, (now - t0) / dur); p.setAttribute("cx", a.x + (b.x - a.x) * k); p.setAttribute("cy", a.y + (b.y - a.y) * k); k < 1 ? requestAnimationFrame(f) : (p.remove(), res()); };
    requestAnimationFrame(f);
  });
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
function clock() { return new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", second: "2-digit", hour12: true }); }
function log(msg, cls = "") {
  const li = document.createElement("li");
  li.innerHTML = `<span class="t">[${clock()}]</span> <span class="${cls}"></span>`;
  li.lastChild.textContent = msg; $("#log").appendChild(li); $("#log").scrollTop = 1e6;
}
function hot(id, on, good) { const d = $("#det-" + id); d.classList.toggle("hot", on && !good); d.classList.toggle("good", !!(on && good)); }
function stepOn(s) { $(`.chain .step[data-s="${s}"]`).classList.add("on"); }
function resetSim() { $$(".det").forEach(d => d.classList.remove("hot", "good")); $$(".chain .step").forEach(s => s.classList.remove("on")); $$("#net .node").forEach(n => n.classList.remove("hit", "blocked")); }
const red = () => css("--bad"), blue = () => css("--a2"), green = () => css("--ok");
async function scan() {
  stepOn("recon"); log(T("ScanGuard: SYN sweep 203.0.113.9 → 1,024 ports in 3 s", "ScanGuard: مسح SYN من 203.0.113.9 ← 1,024 منفذًا خلال 3 ثوانٍ"), "warn");
  for (let i = 0; i < 6; i++) { packet("atk", "fw", red(), 450); await sleep(90); }
  await sleep(450);
  for (const h of ["dns", "srv", "siem"]) packet("fw", h, red(), 500);
  await sleep(520); hot("scan", true); $("#n-fw").classList.add("hit");
  log(T("ALERT high · T1046 Network Service Discovery · score 0.94", "تنبيه عالٍ · T1046 اكتشاف خدمات الشبكة · الدرجة 0.94"), "crit");
}
async function c2() {
  stepOn("c2"); log(T("BotGuard: ws-03 calls c2.example every 60 s ± 1 s (beacon)", "BotGuard: الجهاز ws-03 يتصل بـ c2.example كل 60 ثانية ± 1 (نبضات)"), "warn");
  for (let i = 0; i < 4; i++) { await packet("h3", "siem", red(), 260); await packet("siem", "fw", red(), 260); packet("fw", "c2", red(), 300); await sleep(160); }
  hot("c2", true); $("#n-h3").classList.add("hit");
  log(T("ALERT high · T1071 Application Layer Protocol · periodicity 0.97", "تنبيه عالٍ · T1071 بروتوكول طبقة التطبيق · انتظام 0.97"), "crit");
}
async function dns() {
  stepOn("exfil"); log(T("DNSGuard: ws-01 → 212 TXT queries, entropy 4.6 bits/char", "DNSGuard: الجهاز ws-01 ← 212 استعلام TXT، عشوائية 4.6 بت/حرف"), "warn");
  for (let i = 0; i < 5; i++) { packet("h1", "dns", red(), 380); await sleep(110); }
  await sleep(380); for (let i = 0; i < 3; i++) { packet("dns", "fw", red(), 380); await sleep(120); } await packet("fw", "c2", red(), 400);
  hot("dns", true); $("#n-h1").classList.add("hit");
  log(T("ALERT critical · T1048 Exfiltration Over Alternative Protocol · XAI: label entropy, length", "تنبيه حرج · T1048 تسريب عبر بروتوكول بديل · التفسير: عشوائية المقطع، الطول"), "crit");
}
async function verifyRespond(n) {
  hot("ver", true, true);
  log(T(`Verifier (local SLM): re-checked ${n} alert(s) → confirmed`, `المُتحقّق (نموذج محلي): أعاد فحص ${n} تنبيه ← مؤكَّد`), "ok");
  await sleep(500); stepOn("resp");
  log(T("Response: auto-block 203.0.113.9 and c2.example for 1 h (confirmed + high)", "الاستجابة: حظر تلقائي لـ 203.0.113.9 وc2.example لمدة ساعة (مؤكَّد + عالٍ)"), "ok");
  log(T("Host isolation for ws-01 waits for analyst approval", "عزل الجهاز ws-01 ينتظر موافقة المحلل"), "warn");
  $("#n-atk").classList.add("blocked"); $("#n-c2").classList.add("blocked");
}
async function chain() {
  log(T("── multi-stage attack started ──", "── بدأ هجوم متعدد المراحل ──"));
  await scan(); await sleep(500); await c2(); await sleep(500); await dns(); await sleep(400);
  hot("cor", true);
  log(T("Correlator: 3 alerts share infrastructure 203.0.113.9 / c2.example → one campaign", "محلّل الارتباط: 3 تنبيهات تشترك بالبنية 203.0.113.9 / c2.example ← حملة واحدة"), "crit");
  await sleep(500); await verifyRespond(3);
}
async function benign() {
  log(T("Traffic burst from ws-02 (backup window)", "دفعة ترافيك من ws-02 (وقت النسخ الاحتياطي)"));
  for (let i = 0; i < 6; i++) { packet("h2", "siem", blue(), 380); await sleep(80); }
  await sleep(400); packet("siem", "srv", blue(), 400); await sleep(420);
  log(T("Network alert medium · volume spike", "تنبيه شبكي متوسط · ارتفاع في الحجم"), "warn");
  await sleep(400); hot("ver", true, true);
  log(T("Normal-traffic GMM: matches learned normal (p = 0.91) → severity lowered to low, reason saved", "نموذج GMM للترافيك الطبيعي: يطابق الطبيعي المتعلَّم (p = 0.91) ← خُفّضت الخطورة إلى منخفضة مع حفظ السبب"), "ok");
}
let busy = false;
$$(".atk").forEach(b => b.addEventListener("click", async () => {
  if (busy) return; busy = true; $$(".atk").forEach(x => x.disabled = true); resetSim();
  const k = b.dataset.atk;
  try {
    if (k === "scan") { await scan(); await sleep(300); await verifyRespond(1); }
    if (k === "c2") { await c2(); await sleep(300); await verifyRespond(1); }
    if (k === "dns") { await dns(); await sleep(300); await verifyRespond(1); }
    if (k === "chain") await chain();
    if (k === "benign") await benign();
  } finally { busy = false; $$(".atk").forEach(x => x.disabled = false); }
}));
log(T("XDR core online · 3 detectors · correlator · verifier (simulation)", "نواة XDR تعمل · 3 كواشف · محلّل ارتباط · مُتحقّق (محاكاة)"), "ok");

/* ---------- B: DNS inspector ---------- */
const dnsIn = $("#dnsIn");
const FEATS = [
  { k: "len", en: "Name length", ar: "طول الاسم", w: 1.1, f: d => Math.min(1, d.name.length / 90) - .35 },
  { k: "lab", en: "Longest label", ar: "أطول مقطع", w: 1.4, f: d => Math.min(1, d.maxLab / 50) - .3 },
  { k: "ent", en: "Entropy", ar: "العشوائية", w: 2.2, f: d => (d.ent - 3.2) / 1.6 },
  { k: "dig", en: "Digit ratio", ar: "نسبة الأرقام", w: 1.3, f: d => d.dig * 2.2 - .25 },
  { k: "lvl", en: "Subdomain depth", ar: "عمق النطاقات الفرعية", w: .8, f: d => (d.labels - 3) / 4 },
  { k: "cons", en: "Consonant run", ar: "تتابع الحروف الساكنة", w: .9, f: d => (d.cons - 4) / 8 },
  { k: "enc", en: "Encoding look", ar: "شكل الترميز", w: 1.5, f: d => d.enc - .2 }
];
function features(name) {
  name = (name || "").trim().toLowerCase().replace(/^https?:\/\//, "").split("/")[0];
  const labels = name.split(".").filter(Boolean), body = labels.slice(0, -2).join("") || labels[0] || "";
  const counts = {}; for (const ch of body) counts[ch] = (counts[ch] || 0) + 1;
  const n = body.length || 1; let ent = 0; for (const c in counts) { const p = counts[c] / n; ent -= p * Math.log2(p); }
  const dig = (body.match(/\d/g) || []).length / n;
  const cons = Math.max(0, ...(body.match(/[bcdfghjklmnpqrstvwxz]+/g) || [""]).map(s => s.length));
  const maxLab = Math.max(0, ...labels.map(l => l.length));
  const hex = /^[0-9a-f]{16,}$/.test(labels[0] || "") || labels.filter(l => /^[0-9a-f]{12,}$/.test(l)).length > 0;
  const b32 = labels.filter(l => /^[a-z2-7]{20,}$/.test(l)).length > 0;
  return { name, labels: labels.length, maxLab, ent: body ? ent : 0, dig, cons, enc: hex || b32 ? 1 : 0 };
}
function dnsRender() {
  if (!dnsIn) return;
  const d = features(dnsIn.value);
  const contrib = FEATS.map(F => ({ ...F, c: Math.max(-1.5, Math.min(2.5, F.w * F.f(d))) }));
  const z = contrib.reduce((s, c) => s + c.c, 0) - 1.2;
  const score = d.name ? Math.round(100 / (1 + Math.exp(-z))) : 0;
  $("#gVal").textContent = score;
  const arc = $("#gArc"); arc.style.strokeDashoffset = 157 - 157 * score / 100;
  arc.style.stroke = score > 70 ? css("--bad") : score > 40 ? css("--warn") : css("--ok");
  $("#vLabel").textContent = score > 70 ? T("Looks like a tunnel", "يشبه نفق تسريب") : score > 40 ? T("Worth a closer look", "يستحق نظرة أدق") : T("Looks normal", "يبدو طبيعيًا");
  const top = [...contrib].sort((a, b) => b.c - a.c)[0];
  $("#vWhy").textContent = T(`Entropy ${d.ent.toFixed(2)} bits/char · longest label ${d.maxLab} · strongest signal: ${top.en.toLowerCase()}`,
    `العشوائية ${d.ent.toFixed(2)} بت/حرف · أطول مقطع ${d.maxLab} · أقوى إشارة: ${top.ar}`);
  const bars = $("#bars");
  if (!bars.children.length) contrib.forEach(c => { bars.insertAdjacentHTML("beforeend", `<div class="bar" data-k="${c.k}"><span class="lbl"></span><span class="trk"><span class="fill"></span></span><span class="v"></span></div>`); });
  contrib.forEach(c => {
    const row = $(`.bar[data-k="${c.k}"]`, bars), w = Math.min(50, Math.abs(c.c) / 2.5 * 50), fill = $(".fill", row);
    $(".lbl", row).textContent = T(c.en, c.ar);
    fill.style.width = w + "%"; fill.style.left = c.c >= 0 ? "50%" : (50 - w) + "%";
    fill.style.background = c.c >= 0 ? css("--bad") : css("--ok");
    $(".v", row).textContent = (c.c >= 0 ? "+" : "") + c.c.toFixed(2);
  });
}
dnsIn.addEventListener("input", dnsRender);
$$(".presets button").forEach(b => b.addEventListener("click", () => { dnsIn.value = b.dataset.d; dnsRender(); }));

/* ---------- C: drift radar ---------- */
const dc = $("#driftCv"), dx = dc.getContext("2d"), DW = 1100, DH = 320, NT = 120;
let series = [], jumps = [];
function rng(seed) { return () => (seed = (seed * 16807) % 2147483647) / 2147483647; }
function gauss(r) { return Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(2 * Math.PI * r()); }
function newFamily() {
  const r = rng(Math.floor(Math.random() * 1e9) + 1);
  series = []; jumps = []; let v = 0, trend = (r() - .5) * .02;
  const J = new Set(); while (J.size < 4) J.add(15 + Math.floor(r() * (NT - 25)));
  for (let t = 0; t < NT; t++) {
    if (J.has(t)) { v += (r() < .5 ? -1 : 1) * (1.6 + r() * 1.4); jumps.push(t); trend = (r() - .5) * .03; }
    v += trend + gauss(r) * .18; series.push(v);
  }
  jumps.sort((a, b) => a - b);
}
function detect(k) {
  const diffs = series.map((v, i) => i ? v - series[i - 1] : 0), alarms = [];
  for (let t = 10; t < NT; t++) {
    const w = diffs.slice(t - 10, t).sort((a, b) => a - b), med = w[5];
    const mad = [...w].map(x => Math.abs(x - med)).sort((a, b) => a - b)[5] * 1.4826 || .05;
    if (Math.abs(diffs[t] - med) / mad > k) alarms.push(t);
  }
  return alarms;
}
function driftDraw() {
  if (!series.length) newFamily();
  const k = +$("#kSl").value; $("#kVal").textContent = k.toFixed(1);
  const alarms = detect(k);
  const caught = jumps.filter(j => alarms.some(a => a >= j && a <= j + 1)).length;
  const falseA = alarms.filter(a => !jumps.some(j => a >= j && a <= j + 1)).length;
  $("#cCaught").textContent = caught; $("#cMissed").textContent = jumps.length - caught; $("#cFalse").textContent = falseA;
  const lo = Math.min(...series) - .5, hi = Math.max(...series) + .5, P = 30;
  const X = t => P + t / (NT - 1) * (DW - 2 * P), Y = v => DH - P - (v - lo) / (hi - lo) * (DH - 2 * P);
  dx.clearRect(0, 0, DW, DH);
  dx.strokeStyle = css("--line"); dx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) { const y = P + i * (DH - 2 * P) / 4; dx.beginPath(); dx.moveTo(P, y); dx.lineTo(DW - P, y); dx.stroke(); }
  // forecast (naive one-step = last value + last diff)
  dx.strokeStyle = css("--muted"); dx.setLineDash([5, 5]); dx.beginPath();
  for (let t = 2; t < NT; t++) { const f = series[t - 1] + (series[t - 1] - series[t - 2]); t === 2 ? dx.moveTo(X(t), Y(f)) : dx.lineTo(X(t), Y(f)); }
  dx.stroke(); dx.setLineDash([]);
  // series
  const g = dx.createLinearGradient(0, 0, DW, 0); g.addColorStop(0, css("--a2")); g.addColorStop(1, css("--a3"));
  dx.strokeStyle = g; dx.lineWidth = 2.5; dx.beginPath(); series.forEach((v, t) => t ? dx.lineTo(X(t), Y(v)) : dx.moveTo(X(t), Y(v))); dx.stroke();
  // true jumps
  dx.strokeStyle = css("--warn"); dx.lineWidth = 2;
  jumps.forEach(j => { dx.beginPath(); dx.arc(X(j), Y(series[j]), 9, 0, 7); dx.stroke(); });
  // alarms
  dx.fillStyle = css("--bad");
  alarms.forEach(a => { dx.globalAlpha = .18; dx.fillRect(X(a) - 3, P, 6, DH - 2 * P); dx.globalAlpha = 1; dx.beginPath(); dx.moveTo(X(a), P - 4); dx.lineTo(X(a) - 6, P - 14); dx.lineTo(X(a) + 6, P - 14); dx.fill(); });
  dx.fillStyle = css("--muted"); dx.font = "13px JetBrains Mono, monospace";
  dx.fillText(T("time (weeks) →", "الزمن (أسابيع) ←"), DW - P - 140, DH - 8);
}
$("#kSl").addEventListener("input", driftDraw);
$("#newFam").addEventListener("click", () => { newFamily(); driftDraw(); });

/* ---------- systems: filters + tilt ---------- */
$$(".f").forEach(b => b.addEventListener("click", () => {
  $$(".f").forEach(x => x.classList.toggle("active", x === b));
  $$(".sys, .mini").forEach(s => s.classList.toggle("hide", b.dataset.f !== "all" && s.dataset.cat !== b.dataset.f));
  $$(".mini-grid").forEach(g => { const none = !g.querySelector(".mini:not(.hide)"); g.classList.toggle("hide", none); g.previousElementSibling.classList.toggle("hide", none); });
}));
if (!reduce && matchMedia("(hover: hover)").matches) $$(".tilt").forEach(c => {
  c.addEventListener("pointermove", e => {
    const b = c.getBoundingClientRect(), px = (e.clientX - b.left) / b.width, py = (e.clientY - b.top) / b.height;
    c.style.transform = `perspective(900px) rotateX(${(py - .5) * -6}deg) rotateY(${(px - .5) * 6}deg) translateY(-4px)`;
    c.style.setProperty("--mx", px * 100 + "%"); c.style.setProperty("--my", py * 100 + "%");
  });
  c.addEventListener("pointerleave", () => { c.style.transform = ""; });
});

applyLang();
})();
