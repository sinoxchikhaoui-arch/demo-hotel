const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const url = (id, w) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=75&w=${w}`;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
const part = (p, a, b) => { const t = clamp((p - a) / (b - a)); return t * t * (3 - 2 * t); };
const dh = n => Math.round(n).toLocaleString("fr-FR").replace(/\u202f/g, "\u00a0") + "\u00a0DH";
const toile = (w, h) => { const c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const charge = src => new Promise((ok, non) => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = non; i.src = src; });
const calme = matchMedia("(prefers-reduced-motion:reduce)").matches, net = Math.min(2, devicePixelRatio || 1);
const CH = CONFIG.chambres, PORTE = "1550697318-929498858774", CLE = "1584985429926-08867327d3a6";
const etat = { ch: 0, nuits: 2, arrivee: null, enMain: null, libres: CH.map(() => true) };

/* ---------- nom de l'hôtel (dans le lien : ?nom=...) ---------- */
const HOTEL = (new URLSearchParams(location.search).get("nom") || "").trim().slice(0, 30) || CONFIG.hotel;
$$("[data-hotel]").forEach(e => e.textContent = HOTEL);
document.title = "Prenez votre clé, " + HOTEL;

/* ---------- défilement doux ---------- */
let glisse = 0, enRoute = false;
function allerA(y, duree) {
  const de = scrollY, d = y - de, id = ++glisse, t0 = performance.now(), T = duree || clamp(Math.abs(d) * .55, 1000, 2800); enRoute = true;
  (function pas(t) {
    if (id !== glisse) return;
    const p = clamp((t - t0) / T), e = duree ? p * p * (3 - 2 * p) : p < .5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2;
    scrollTo(0, de + d * e); if (p < 1) requestAnimationFrame(pas); else enRoute = false;
  })(t0);
}
["wheel", "touchstart", "pointerdown", "keydown"].forEach(n => addEventListener(n, () => { glisse++; enRoute = false; }, { passive: true }));
const haut = e => e.getBoundingClientRect().top + scrollY;
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  e.preventDefault(); const id = a.getAttribute("href"); allerA(id === "#cles" ? 0 : haut($(id)));
});

/* ---------- dates et disponibilités d'exemple ---------- */
const jour = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const auj = jour(new Date(), 0), champ = $("#arrivee");
etat.arrivee = jour(auj, 3); champ.min = iso(auj); champ.value = iso(etat.arrivee);
const sejour = () => {
  const a = etat.arrivee, b = jour(a, etat.nuits), m = d => d.toLocaleDateString("fr-FR", { month: "long" }), j = d => d.getDate() === 1 ? "1er" : d.getDate();
  return a.getMonth() === b.getMonth() ? `du ${j(a)} au ${j(b)} ${m(b)}` : `du ${j(a)} ${m(a)} au ${j(b)} ${m(b)}`;
};
const nuitsTxt = () => etat.nuits + (etat.nuits > 1 ? " nuits" : " nuit");
function disponibilites() {
  const n = Math.round(etat.arrivee / 864e5), h = i => { const s = Math.sin(n * 12.9898 + i * 78.233) * 43758.5453; return s - Math.floor(s); };
  const rang = CH.map((_, i) => i).sort((a, b) => h(a) - h(b)), prises = Math.min(5, 1 + Math.round(h(20) * 2) + Math.floor(etat.nuits / 4));
  etat.libres = CH.map((_, i) => rang.indexOf(i) >= prises);
}
let perdue = "";
function changerDates() {
  disponibilites(); perdue = "";
  if (!etat.libres[etat.ch]) { if (etat.choisie) perdue = `La chambre ${CH[etat.ch].nom} est prise à ces dates. `; etat.ch = etat.libres.indexOf(true); etat.enMain = null; etat.choisie = false; }
  maj();
}
champ.onchange = () => {
  const [a, m, j] = champ.value.split("-").map(Number), d = new Date(a, m - 1, j);
  if (!champ.value || d < auj) { champ.value = iso(etat.arrivee); return; }
  etat.arrivee = d; changerDates();
};
$("#moins").onclick = () => { if (etat.nuits > 1) { etat.nuits--; changerDates(); } };
$("#plus").onclick = () => { if (etat.nuits < 21) { etat.nuits++; changerDates(); } };

/* ---------- tableau et textes ---------- */
CH.forEach((c, i) => {
  const b = document.createElement("button"); b.type = "button"; b.className = "casier";
  b.innerHTML = `<i>${i + 1}</i><span>${c.nom}<small></small></span>`; b.onclick = () => prendre(i); $("#casiers").append(b);
});
const casiers = $$(".casier");
function photoChambre(i) {
  const boite = $("#chambre"); let im = boite.querySelector(`[data-i="${i}"]`);
  if (!im) { im = new Image(); im.dataset.i = i; im.alt = "Chambre " + CH[i].nom; im.style.objectPosition = CH[i].pos; im.src = url(CH[i].photo, innerWidth * net > 1100 ? 2000 : 1300); boite.append(im); }
  return im;
}
function maj() {
  const c = CH[etat.ch], total = dh(c.prix * etat.nuits), n = etat.libres.filter(Boolean).length;
  $("#nuits").textContent = nuitsTxt();
  $("#bilan").textContent = `${perdue}${n} chambres libres ${sejour()}.`;
  casiers.forEach((b, i) => {
    const l = etat.libres[i]; b.disabled = !l; b.querySelector("small").textContent = l ? dh(CH[i].prix) : "prise";
    b.setAttribute("aria-label", `Chambre ${i + 1}, ${CH[i].nom}, ${l ? dh(CH[i].prix) + " la nuit, prendre la clé" : "déjà prise"}`);
  });
  $("#eNom").textContent = "Chambre " + c.nom; $("#eTexte").textContent = c.texte;
  $("#ePrix").textContent = total; $("#eDetail").textContent = `pour ${nuitsTxt()}, prix d'exemple`;
  $("#fChambre").textContent = `${etat.ch + 1}, ${c.nom}`; $("#fSejour").textContent = `${sejour()} (${nuitsTxt()})`; $("#fPrix").textContent = total;
  photoChambre(etat.ch); $$("#chambre img").forEach(im => im.classList.toggle("on", +im.dataset.i === etat.ch));
  message(); if (S.cle) { habille(); poseCle(); }
}
function message() {
  const c = CH[etat.ch], nom = $("#fNom").value.trim(), nb = $("#fNb").value;
  const t = `Bonjour ${HOTEL}, je voudrais réserver la chambre ${c.nom} (n° ${etat.ch + 1}) ${sejour()} ${jour(etat.arrivee, etat.nuits).getFullYear()}, ${nuitsTxt()}, pour ${nb} ${nb === "1" ? "personne" : "personnes"}.\nPrix affiché : ${dh(c.prix * etat.nuits)}.\nMon nom : ${nom}`;
  $("#envoyer").href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(t)}`;
}
const NOTE = $("#note").textContent;
$("#fNom").oninput = () => { $("#fNom").classList.remove("vide"); $("#note").textContent = NOTE; $("#note").classList.remove("alerte"); message(); };
$("#fNb").onchange = message; $("#papier").onsubmit = e => { e.preventDefault(); $("#envoyer").click(); };
$("#envoyer").addEventListener("click", e => {
  if ($("#fNom").value.trim()) return;
  e.preventDefault(); $("#fNom").classList.add("vide"); $("#fNom").focus({ preventScroll: true });
  $("#note").textContent = "Écrivez votre nom, puis envoyez votre demande."; $("#note").classList.add("alerte");
});

/* ---------- matières ---------- */
function enduit() { // mur en tadelakt : bruit fractal éclairé d'un côté
  const N = 300, c = toile(N, N), x = c.getContext("2d"), im = x.createImageData(N, N), H = new Float32Array(N * N);
  const al = (a, b, o) => { const s = Math.sin(a * 127.1 + b * 311.7 + o * 74.7) * 43758.5453; return s - Math.floor(s); };
  for (let o = 0, f = 3, am = .5; o < 6; o++, f *= 2, am *= .55) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const u = i / N * f, v = j / N * f, a = u | 0, b = v | 0, s = part(u - a, 0, 1), t = part(v - b, 0, 1), a1 = (a + 1) % f, b1 = (b + 1) % f;
    H[j * N + i] += am * mix(mix(al(a, b, o), al(a1, b, o), s), mix(al(a, b1, o), al(a1, b1, o), s), t);
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, h = H[k], l = H[((j + N - 1) % N) * N + (i + N - 1) % N], q = .62 + h * .55 + (h - l) * 1.5;
    im.data.set([24 * q, 88 * q, 78 * q, 255], k * 4);
  }
  x.putImageData(im, 0, 0); $("#mur").style.backgroundImage = `url(${c.toDataURL()})`;
}
function ombrer(src, flou) { // silhouette floue, dessinée une seule fois
  const m = flou * 3, c = toile(src.width + 2 * m, src.height + 2 * m), x = c.getContext("2d");
  x.shadowColor = "#000"; x.shadowBlur = flou * 1.6; x.shadowOffsetX = 6000; x.drawImage(src, m - 6000, m); c.marge = m; return c;
}
const K = 520, S = {}; // K = hauteur de la clé dans les dessins de base
const CX = .417, CY = .064, BAS = .985, RAP = .417; // axe, point d'accroche, pointe, largeur/hauteur
function detoure(img) { // vraie photo de clé : on retire le fond clair et on la teinte en laiton
  const w = Math.round(K * RAP), c = toile(w, K), x = c.getContext("2d", { willReadFrequently: true });
  x.drawImage(img, .32 * img.width, .18 * img.height, .36 * img.width, .576 * img.height, 0, 0, w, K);
  const im = x.getImageData(0, 0, w, K), d = im.data, L = new Float32Array(w * K), vu = new Uint8Array(w * K), pile = [0, w - 1, (K - 1) * w, w * K - 1, Math.round(K * .15) * w + Math.round(w * CX)];
  for (let k = 0; k < w * K; k++) L[k] = (d[k * 4] * .3 + d[k * 4 + 1] * .59 + d[k * 4 + 2] * .11) / 255;
  while (pile.length) { const k = pile.pop(); if (k < 0 || k >= w * K || vu[k] || L[k] < .5) continue; vu[k] = 1; const i = k % w; if (i) pile.push(k - 1); if (i < w - 1) pile.push(k + 1); pile.push(k - w, k + w); }
  const T = [[0, 22, 12, 3], [.22, 88, 54, 16], [.45, 178, 124, 42], [.7, 236, 190, 96], [1, 255, 240, 196]];
  for (let k = 0; k < w * K; k++) {
    let v = 0, n = 0; const i = k % w, j = k / w | 0;
    for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = (j + b) * w + i + a; if (i + a >= 0 && i + a < w && j + b >= 0 && j + b < K) { v += vu[q]; n++; } }
    const t = clamp((Math.min(L[k], .62) - .05) / .5) ** .8, s = Math.max(1, T.findIndex(z => z[0] >= t)), A = T[s - 1], B = T[s], f = (t - A[0]) / (B[0] - A[0]);
    for (let z = 0; z < 3; z++) d[k * 4 + z] = mix(A[z + 1], B[z + 1], f);
    d[k * 4 + 3] = 255 * clamp((1 - v / n) * 1.5 - .35);
  }
  x.putImageData(im, 0, 0); return c;
}
const teinte = (hex, f) => { const n = parseInt(hex.slice(1), 16), g = v => Math.round(f < 1 ? v * f : v + (255 - v) * (f - 1)); return `rgb(${g(n >> 16)},${g(n >> 8 & 255)},${g(n & 255)})`; };
function pompon(coul, cordon = .6) { // gland en soie : cordon torsadé, nœud, puis les fils un par un
  const w = K * .3, h = K * (cordon + .42), c = toile(w, h), x = c.getContext("2d"), m = w / 2, y = K * cordon; let g = 7; const r = () => (g = g * 16807 % 2147483647) / 2147483647;
  x.lineCap = "round";
  for (let k = 0; k < y; k += 3.2) { x.lineWidth = 5; x.strokeStyle = teinte(coul, .55 + .5 * (k / 3.2 % 3) / 2); x.beginPath(); x.moveTo(m - 3, k); x.lineTo(m + 3, k + 5); x.stroke(); }
  const R = K * .043;
  for (let k = 0; k < 170; k++) {
    const u = r() * 2 - 1, bas = y + K * (.375 + r() * .03), X = u * R * 1.55, l = 1 - Math.abs(u + .25) * .55;
    x.lineWidth = 1.2 + r() * 1.3; x.strokeStyle = teinte(coul, .32 + l * .85 * (.65 + r() * .5));
    x.beginPath(); x.moveTo(m + u * R * .75, y + K * .085); x.bezierCurveTo(m + u * R * 1.5, y + K * .15, m + X, y + K * .25, m + X + (r() - .5) * 7, bas); x.stroke();
  }
  const boule = (cy, rx, ry) => { for (let k = 0; k < 60; k++) { const u = k / 30 - 1; x.lineWidth = 2; x.strokeStyle = teinte(coul, .35 + (1 - Math.abs(u + .3) * .7) * .85 * (.8 + r() * .35)); x.beginPath(); x.moveTo(m, cy - ry); x.quadraticCurveTo(m + u * rx * 2, cy, m, cy + ry); x.stroke(); } };
  boule(y + K * .035, R, K * .05);
  for (let k = 0; k < 7; k++) { x.lineWidth = 2.6; x.strokeStyle = k % 2 ? "#8a5d1c" : "#f0cd7c"; x.beginPath(); x.ellipse(m, y + K * (.08 + k * .0045), R * .82, 3, 0, 0, Math.PI); x.stroke(); }
  return c;
}
const largeurG = .3, hautG = 1.02;

/* ---------- les clés pendues ---------- */
const tv = $("#toile"), tx = tv.getContext("2d");
let cases = [], lampe = { x: 0, y: 0, vx: 0, vy: 0, libre: true }, B = { w: 0, h: 0 };
const cles = CH.map((_, i) => ({ a: 0, va: 0, b: 0, vb: 0, vis: 0, repos: Math.sin(i * 5.3) * .035 }));
function mesure() {
  const t = $("#tableau").getBoundingClientRect(); B = { w: t.width, h: t.height };
  tv.width = t.width * net; tv.height = t.height * net;
  cases = casiers.map(b => { const r = b.getBoundingClientRect(); return { x: r.left - t.left + r.width / 2, y: r.top - t.top + r.height * .235, w: r.width, k: Math.min((b.lastChild.getBoundingClientRect().top - r.top - r.height * .235 - 3) / 1.2, r.width * 1.3) }; });
}
function unePiece(img, ox, x, y, ang, k, px, py, alpha = 1) { // ox = image d'ombre éventuelle
  const e = k / K; tx.save(); tx.globalAlpha = alpha; tx.translate(x, y); tx.rotate(ang); tx.scale(e, e);
  tx.drawImage(img, -px * K - (ox ? img.marge : 0), -py * K - (ox ? img.marge : 0)); tx.restore();
}
function dessineTableau() {
  tx.setTransform(net, 0, 0, net, 0, 0); tx.clearRect(0, 0, B.w, B.h); tx.imageSmoothingQuality = "high";
  const t = $("#tableau").getBoundingClientRect(), r = $("#cles").getBoundingClientRect(), Lx = lampe.x - (t.left - r.left), Ly = lampe.y - (t.top - r.top);
  cases.forEach((c, i) => {
    const q = cles[i], u = c.k / 140, sx = clamp((c.x - Lx) * .035, -16, 16) * u, sy = clamp((c.y - Ly) * .03 + 9, 4, 20) * u;
    const lev = (1 - q.vis) * -c.k * .35, X = c.x, Y = c.y + lev;
    // crochet : platine, tige, ombre
    tx.fillStyle = "#0008"; tx.beginPath(); tx.ellipse(X + sx * .4, c.y - 4 * u + sy * .4, 9 * u, 9 * u, 0, 0, 7); tx.fill();
    let g = tx.createRadialGradient(X - 3 * u, c.y - 8 * u, 1, X, c.y - 4 * u, 10 * u); g.addColorStop(0, "#fff1c4"); g.addColorStop(.4, "#c9943c"); g.addColorStop(1, "#4f320c");
    tx.fillStyle = g; tx.beginPath(); tx.arc(X, c.y - 4 * u, 8.5 * u, 0, 7); tx.fill();
    if (q.vis > .01 && S.cle) {
      const gx = X - Math.sin(q.a) * c.k * .16, gy = Y + Math.cos(q.a) * c.k * .16, ab = q.a * .35 + q.b;
      unePiece(S.ombreG, 1, gx + sx, gy + sy, ab, c.k, largeurG / 2 + .05, 0, .5 * q.vis);
      unePiece(S.ombre, 1, X + sx, Y + sy, q.a, c.k, CX * RAP, CY, .62 * q.vis);
      unePiece(S.cle, 0, X, Y, q.a, c.k, CX * RAP, CY, q.vis);
      unePiece(S.glands[i], 0, gx, gy, ab, c.k, largeurG / 2 + .05, 0, q.vis);
    }
    tx.lineCap = "round"; // bout du crochet, devant la clé
    for (const [l, co] of [[5.6, "#3d2608"], [4.2, "#b27f2d"], [1.5, "#ffe9ad"]]) { tx.lineWidth = l * u; tx.strokeStyle = co; tx.beginPath(); tx.moveTo(X, c.y - 5 * u); tx.quadraticCurveTo(X + .5 * u, c.y + 7 * u, X, c.y + 6 * u); tx.stroke(); }
    g = tx.createRadialGradient(X - 1.5 * u, c.y + 4 * u, .5, X, c.y + 6 * u, 5 * u); g.addColorStop(0, "#fffbe2"); g.addColorStop(.45, "#d6a549"); g.addColorStop(1, "#5f3d10");
    tx.fillStyle = g; tx.beginPath(); tx.arc(X, c.y + 6 * u, 4.6 * u, 0, 7); tx.fill();
  });
}
const zone = $("#cles"); let dernier = null, souffle = 0;
zone.addEventListener("pointermove", e => {
  const r = zone.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  if (e.pointerType === "mouse") { lampe.libre = false; lampe.vx = x; lampe.vy = y; }
  const t = $("#tableau").getBoundingClientRect(), bx = e.clientX - t.left, by = e.clientY - t.top, dx = dernier ? bx - dernier : 0; dernier = bx;
  cases.forEach((c, i) => { if (Math.abs(bx - c.x) < c.w * .42 && by > c.y - 10 && by < c.y + c.k * 1.2) { cles[i].va -= clamp(dx, -30, 30) * .055; cles[i].vb -= clamp(dx, -30, 30) * .04; } });
}, { passive: true });
zone.addEventListener("pointerleave", () => { lampe.libre = true; dernier = null; });

/* ---------- la porte ---------- */
const facade = $("#facade"), bg = $("#batG"), bd = $("#batD"), scene = $("#scene"), porte = $("#porte");
let F = {};
function arche(x, w, h, m = 0) { // contour de l'ouverture, relevé sur la photo
  const P = (a, b) => [a * w, b * h]; x.beginPath(); x.moveTo(...P(.283 - m, .948)); x.lineTo(...P(.283 - m, .54)); x.lineTo(...P(.297 - m, .522));
  x.bezierCurveTo(...P(.283 - m, .485), ...P(.276 - m, .43), ...P(.284 - m, .385)); x.bezierCurveTo(...P(.296 - m, .325), ...P(.4, .282 - m), ...P(.5, .263 - m));
  x.bezierCurveTo(...P(.6, .282 - m), ...P(.703 + m, .325), ...P(.716 + m, .385)); x.bezierCurveTo(...P(.724 + m, .43), ...P(.717 + m, .485), ...P(.703 + m, .522));
  x.lineTo(...P(.722 + m, .54)); x.lineTo(...P(.722 + m, .948)); x.closePath();
}
function taillePorte(img) {
  const w = img.width, h = img.height, p = $("#pierre"); p.width = w; p.height = h; let x = p.getContext("2d"); x.drawImage(img, 0, 0);
  x.globalCompositeOperation = "destination-out"; arche(x, w, h); x.fill();
  x.globalCompositeOperation = "destination-over"; x.strokeStyle = "#140d07"; x.lineWidth = w * .008; arche(x, w, h); x.stroke(); // épaisseur sombre du mur
  for (const [c, dx] of [[bg, 0], [bd, -w / 2]]) { c.width = w / 2; c.height = h; x = c.getContext("2d"); x.translate(dx, 0); arche(x, w, h, .008); x.clip(); x.drawImage(img, 0, 0); }
  for (const c of [$("#vG"), $("#vD")]) { c.width = w / 2; c.height = h / 2; x = c.getContext("2d"); x.translate(w / 2, 0); x.scale(-.5, .5); x.drawImage(img, 0, 0); }
}
function cadre() {
  const W = innerWidth, H = scene.clientHeight, h = Math.max(H * 1.16, W / 1.95), w = h * 2 / 3;
  F = { W, H, w, h, s: Math.max(W / (.37 * w), H / (.54 * h)) * 1.05 }; facade.style.width = w + "px"; facade.style.height = h + "px";
  vk = Math.min(H * .46, 380); for (const [c, a, b] of [[$("#volCle"), RAP, 1], [$("#volGland"), largeurG, hautG]]) { c.style.width = vk * a + "px"; c.style.height = vk * b + "px"; }
}
const ecran = (a, b, z) => { // point (a,b) de la façade → écran, pour un zoom z de 0 à 1
  const s = Math.exp(Math.log(F.s) * z), fx = .5 * F.w, fy = .62 * F.h, x0 = F.W / 2, y0 = mix(F.H - F.h + fy, F.H / 2, z);
  return { x: x0 + (a * F.w - fx) * s, y: y0 + (b * F.h - fy) * s, s };
};

/* ---------- la clé qui voyage ---------- */
let vk = 300, volT = null, souris = { x: 0, y: 0, cx: 0, cy: 0 };
addEventListener("pointermove", e => { if (e.pointerType === "mouse") { souris.cx = e.clientX / innerWidth - .5; souris.cy = e.clientY / innerHeight - .5; } }, { passive: true });
function habille() { const c = $("#volGland"), g = S.glands[etat.ch]; c.width = g.width; c.height = g.height; c.getContext("2d").drawImage(g, 0, 0); }
function prendre(i) {
  if (!etat.libres[i]) return; perdue = "";
  etat.ch = i; etat.choisie = true; maj();
  if (S.cle && cases[i]) { const t = $("#tableau").getBoundingClientRect(); volT = { t0: performance.now(), x: t.left + cases[i].x, y: t.top + cases[i].y + cases[i].k * (BAS - CY), k: cases[i].k }; cles[i].vis = 0; }
  etat.enMain = i;
  const im = photoChambre(i), go = () => allerA(haut(porte) + porte.offsetHeight - innerHeight + 1, 6800);
  Promise.race([im.decode().catch(() => 0), new Promise(r => setTimeout(r, 900))]).then(go);
}
let imp = 0, balance = 0, vbal = 0, ancienY = scrollY;
function dessinePorte(dt) {
  const r = porte.getBoundingClientRect(), H = F.H, p = clamp(-r.top / (porte.offsetHeight - H)), vol = $("#vol");
  const visible = r.top < H && r.bottom > 0, ouv = part(p, .3, .72), z = part(p, .05, .22) * .2 + part(p, .4, .88) * .8;
  if (visible) {
    const o = ecran(0, 0, z); facade.style.transform = `translate(${o.x}px,${o.y}px) scale(${o.s})`; facade.style.visibility = p > .9 ? "hidden" : "visible";
    bg.style.transform = `rotateY(${ouv * 104}deg)`; bd.style.transform = `rotateY(${-ouv * 104}deg)`; bg.style.filter = bd.style.filter = `brightness(${1 - ouv * .55})`;
    $("#penombre").style.opacity = 1 - part(p, .3, .6);
    souris.x += (souris.cx - souris.x) * Math.min(1, dt * 3); souris.y += (souris.cy - souris.y) * Math.min(1, dt * 3);
    $("#chambre").style.transform = `translate(${-souris.x * 2.4}%,${-souris.y * 2.4}%) scale(${mix(1.16, 1.05, z)})`;
    const e = part(p, .88, .97), et = $("#etiquette"); et.style.opacity = e; et.style.transform = `translateY(${(1 - e) * 26}px)`; et.inert = e < .6;
  }
  // la clé
  const q = -r.top / H; let f = 1;
  if (volT) { f = clamp((performance.now() - volT.t0) / 1500); f = f * f * (3 - 2 * f); }
  const montre = S.cle && (volT && f < 1 || q > -.75 && p < .4);
  vol.style.visibility = montre ? "visible" : "hidden";
  const v = scrollY - ancienY; ancienY = scrollY;
  if (volT && f >= 1 && (q > -.7 || !enRoute)) volT = null;
  if (!volT && q < -.8 && etat.enMain !== null) etat.enMain = null; else if (!volT && q > -.7 && q < 1) etat.enMain = etat.ch;
  if (!montre) return;
  const lk = ecran(.4995, .665, z), va = part(p, .04, .17), ent = part(p, .15, .23), tr = part(p, .235, .3);
  let k = mix(vk, F.h * .17 * lk.s, va), x = mix(F.W / 2, lk.x, va), y = mix(H * .5 + vk * .42, lk.y + F.h * .02 * (1 - ent), va), ang = ent * 82;
  if (volT) { k = mix(volT.k, k, f); x = mix(volT.x, x, f); y = mix(volT.y, y, f) - Math.sin(f * Math.PI) * 40; }
  vbal += (-46 * balance - 2.4 * vbal + clamp(v, -40, 40) * .35 * (volT ? 1 : .5)) * dt; balance += vbal * dt;
  const al = (volT ? 1 : part(q, -.75, -.45)) * (1 - part(p, .32, .38)), e = k / vk, rz = tr * 90, bal = balance * (1 - va);
  const cw = vk * RAP, c = $("#volCle");
  c.style.transformOrigin = `${CX * 100}% ${BAS * 100}%`; c.style.opacity = al;
  c.style.transform = `translate(${x - cw * CX}px,${y - vk * BAS}px) rotateZ(${rz + bal * 40}deg) rotateX(${-ang}deg) scale(${e})`;
  // le pompon reste pendu à l'anneau
  const L = k * (BAS - .22), ra = ang * Math.PI / 180, rr = (rz + bal * 40) * Math.PI / 180, per = 900 / (900 - L * Math.sin(ra)), lx = x + Math.sin(rr) * L * Math.cos(ra), ly = y - Math.cos(rr) * L * Math.cos(ra);
  const g = $("#volGland"); g.style.transformOrigin = "50% 0"; g.style.opacity = al;
  g.style.transform = `translate(${F.W / 2 + (lx - F.W / 2) * per - vk * largeurG / 2 - k * .03 * (1 - ent)}px,${H / 2 + (ly - H / 2) * per}px) rotate(${balance * 70}deg) scale(${e})`;
}

/* ---------- la clé posée sur le comptoir ---------- */
function poseCle() {
  const c = $("#clePosee"), W = c.clientWidth, H = c.clientHeight; if (!W || !H) return; c.width = W * net; c.height = H * net;
  const x = c.getContext("2d"), large = W > H * 1.3, k = large ? Math.min(W * .62, H * 1.5) : Math.min(H * .74, W * 1.15); x.scale(net, net); x.imageSmoothingQuality = "high";
  const e = k / K, a = large ? -1.25 : -.42, X = large ? W * .2 : W * .36, Y = large ? H * .3 : H * .12;
  const pose = (img, om, px, py, ang, dx, dy, al) => { x.save(); x.globalAlpha = al; x.translate(X + dx, Y + dy); x.rotate(ang); x.scale(e, e); const m = om ? img.marge : 0; x.drawImage(img, -px * K - m, -py * K - m); x.restore(); };
  const bx = -Math.sin(a) * k * .16, by = Math.cos(a) * k * .16, ag = a + (large ? .3 : .5);
  pose(S.ombreG, 1, largeurG / 2, 0, ag, bx + 7, by + 9, .6); pose(S.ombre, 1, CX * RAP, CY, a, 9, 12, .8);
  pose(S.cle, 0, CX * RAP, CY, a, 0, 0, 1); pose(S.glands[etat.ch], 0, largeurG / 2, 0, ag, bx, by, 1);
}

/* ---------- la boucle ---------- */
let avant = performance.now(), vue = "";
function image(t) {
  const dt = Math.min(.033, (t - avant) / 1000 || .016); avant = t;
  if (scrollY < zone.offsetHeight) {
    if (lampe.libre) { const T = $("#tableau"), cx = T.offsetLeft + T.offsetParent.offsetLeft + B.w / 2, cy = T.offsetTop + B.h * .3; lampe.vx = cx + (calme ? 0 : Math.sin(t / 2600) * B.w * .3); lampe.vy = cy + (calme ? 0 : Math.cos(t / 3700) * B.h * .14); }
    const s = Math.min(1, dt * 3.4); lampe.x += (lampe.vx - lampe.x) * s; lampe.y += (lampe.vy - lampe.y) * s;
    const l = $("#lampe").style; l.setProperty("--lx", lampe.x + "px"); l.setProperty("--ly", lampe.y + "px");
    if (!calme && t > souffle) { souffle = t + 1500 + Math.random() * 1800; const q = cles[Math.random() * 8 | 0]; q.va += (Math.random() - .5) * .9; }
    cles.forEach((q, i) => {
      const but = etat.libres[i] && etat.enMain !== i ? 1 : 0; if (but && q.vis < .02) q.va += .9;
      q.vis += clamp(but - q.vis, -dt * 2.2, dt * 2.2);
      const acc = -34 * (q.a - q.repos) - 1.3 * q.va; q.va += acc * dt; q.a = clamp(q.a + q.va * dt, -.6, .6);
      q.vb += (-52 * q.b - 1.7 * q.vb - acc * .3) * dt; q.b = clamp(q.b + q.vb * dt, -.6, .6);
    });
    dessineTableau();
  }
  const T = $("#tableau"), taille = T.offsetWidth + "x" + T.offsetHeight + "x" + innerWidth + "x" + scene.clientHeight;
  if (taille !== vue) { vue = taille; toutMesurer(); }
  dessinePorte(dt); requestAnimationFrame(image);
}
function toutMesurer() { mesure(); cadre(); if (S.cle) poseCle(); }
addEventListener("resize", toutMesurer);
if (document.fonts) document.fonts.ready.then(toutMesurer);

enduit(); changerDates(); toutMesurer();
lampe.x = innerWidth * .6; lampe.y = 200;
charge(url(PORTE, innerWidth * net > 1100 ? 1600 : 1100)).then(taillePorte).catch(() => {});
charge(url(CLE, 1100)).then(img => {
  S.cle = detoure(img); S.glands = CH.map(c => pompon(c.gland)); S.ombre = ombrer(S.cle, 9); S.ombreG = ombrer(S.glands[0], 9);
  const c = $("#volCle"); c.width = S.cle.width; c.height = S.cle.height; c.getContext("2d").drawImage(S.cle, 0, 0); habille(); poseCle();
}).catch(() => {});
requestAnimationFrame(image);
