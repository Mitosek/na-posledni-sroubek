// Živá dražba rozbitých kusů. Pravidla bez kreslení, okno je dole.
if (typeof require !== 'undefined' && typeof kde === 'undefined') Object.assign(globalThis, require('./logika.js'), require('./firma.js'));
const DRAZITELE = [
  { id: 'bohous', k: { jmeno: 'Bohouš', zena: false, povaha: 'babicka', vzhled: 40211 }, n: ['sběratel', 'collector'], min: .34, max: .66, rad: { retro: .3, auto: .12, hod: .1 }, rych: [1.0, 2.6], rec: [['To znám z mládí!', 'I remember these!'], ['Tohle do sbírky chybí.', 'My collection needs this.']] },
  { id: 'dravec', k: { jmeno: 'Dravec', zena: false, povaha: 'manazer', vzhled: 777 }, n: ['kupuje pro FixPoint', 'buys for FixPoint'], min: .42, max: .72, rad: { tel: .08, ntb: .08 }, rych: [.6, 1.6], rec: [['Beru. Dál.', 'Mine. Next.'], ['Přihazuju, ať to odsejpá.', 'Raising, let us move on.']] },
  { id: 'jirina', k: { jmeno: 'Jiřina', zena: true, povaha: 'influencer', vzhled: 31337 }, n: ['kupuje, co je hezké', 'buys pretty things'], min: .28, max: .62, rad: { kava: .15, vys: .1, tisk: -.1, pc: -.05 }, rych: [1.3, 2.7], rec: [['Ta barva!', 'That colour!'], ['Dám si to na poličku.', 'It will look nice on my shelf.']] }
];
const POLOZEK = 5, OBHLIDEK = 2, KLEPNUTI = [2.8, 4.1, 5.4];
function novaDrazba(S) {
  const p = []; while (p.length < POLOZEK) { const b = nabidkaBazaru(S); if (p.some(x => x.b.z.typ === b.z.typ && x.b.zavada === b.zavada)) continue; b.hodnota = Math.round(b.hodnota); const n = b.hodnota, krok = Math.max(50, Math.round(n * .035 / 50) * 50); p.push({ b, krok, cena: Math.max(krok, Math.round(n * mezi(.1, .18) / 50) * 50), max: DRAZITELE.map(d => n * omez(mezi(d.min, d.max) + (d.rad[b.z.typ] || 0) * mezi(.4, 1), .05, .92)), obhl: false }); }
  return { p, i: 0, kdo: null, t: 0, cek: DRAZITELE.map(d => mezi(...d.rych)), obhl: OBHLIDEK, klep: 0, konec: false, pauza: 1.2, ziskal: [], log: null };
}
const polozka = X => X.p[X.i], dalsiCena = X => polozka(X).cena + (X.kdo === null ? 0 : polozka(X).krok);
function prihod(X, kdo) { const q = polozka(X); if (X.konec || X.pauza > 0 || X.kdo === kdo) return false; q.cena = dalsiCena(X); X.kdo = kdo; X.t = 0; X.klep = 0; X.cek = DRAZITELE.map(d => mezi(...d.rych) * (R.n() < .15 ? 1.6 : 1)); return true; }
// Vrací, co se stalo: {kdo} přihodil soupeř, {klep: 1|2} poprvé a podruhé, {prodano: kdo|null}
function tikDrazby(X, dt) {
  if (X.konec) return null; if (X.pauza > 0) { X.pauza -= dt; return null; } X.t += dt; const q = polozka(X);
  for (let i = 0; i < 3; i++) if (X.kdo !== i && X.t >= X.cek[i] && dalsiCena(X) <= q.max[i]) { X.cek[i] = 99; if (prihod(X, i)) return { kdo: i }; }
  for (let k = 0; k < 2; k++) if (X.klep === k && X.t >= KLEPNUTI[k]) { X.klep = k + 1; return { klep: k + 1 }; }
  if (X.t >= KLEPNUTI[2]) { const kdo = X.kdo; if (kdo === 'ja') X.ziskal.push(q); q.komu = kdo; return { prodano: kdo, q }; } return null;
}
function dalsiPolozka(X) { X.i++; X.kdo = null; X.t = 0; X.klep = 0; X.pauza = 1.2; X.cek = DRAZITELE.map(d => mezi(...d.rych)); if (X.i >= X.p.length) X.konec = true; }
function obhlidka(X) { const q = polozka(X); if (q.obhl || X.obhl < 1 || X.konec) return false; X.obhl--; q.obhl = true; X.t = Math.min(X.t, 1); X.klep = 0; return true; }
const dilyBoda = q => zavada(q.b.zavada).op.reduce((a, o) => a + prace(q.b.z, o).dily, 0);
const drazbaJde = S => uroven(S) >= 2 && S.den >= 3 && S.drazbaDen !== S.den;
if (typeof module !== 'undefined') module.exports = { DRAZITELE, novaDrazba, tikDrazby, prihod, dalsiPolozka, obhlidka, dalsiCena, polozka, dilyBoda, drazbaJde };

// ---------- Okno ----------
function vytvorDrazbu(H) { // H: el, T, tt, esc, kc, S(), obr(z), portret(k), koupeno(q), konec(X)
  const { el, T, tt, esc, kc } = H; let X = null, bub = null, bubT = 0;
  const hlaska = (kdo, s) => { bub = { kdo, s }; bubT = 2.2; };
  function kresli() {
    if (X.konec) { const z = X.ziskal.reduce((a, q) => a + q.b.hodnota - q.cena, 0); el.innerHTML = `<div class="drzK"><h1>${T('Dražba skončila', 'The auction is over')}</h1>${X.ziskal.length ? `<div class="ucet">${X.ziskal.map(q => `<div><span>${tt(nazevZ(q.b.z))}</span><b class="cis">${kc(q.cena)}</b></div>`).join('')}</div><p>${T(`Opravené mají cenu o ${kc(z)} vyšší. Najdeš je v dílně na polici.`, `Once fixed they are worth ${kc(z)} more. They are on your workshop shelf.`)}</p>` : `<p>${T('Dneska jsi nic nekoupil. Příště bude lepší výběr.', 'You bought nothing today. There is always next time.')}</p>`}<button class="hl" data-dz="x">${T('Do obchodu', 'Back to the shop')}</button></div>`; return; }
    const q = polozka(X), S = H.S(), mam = X.kdo === 'ja', d = dalsiCena(X), plno = H.plno();
    el.innerHTML = `<header><h1>${T('Živá dražba', 'Live auction')}</h1><span>${T('kus', 'item')} ${X.i + 1} ${T('z', 'of')} ${X.p.length}</span><b class="cis">${kc(S.penize)}</b><button data-dz="x">${T('Odejít', 'Leave')}</button></header><section class="drzP"><img src="${H.obr(q.b.z)}" alt=""><div><h2>${tt(nazevZ(q.b.z))}</h2><p class="cit">„${tt(q.b.rec, q.b.kdo)}“</p><p>${T('Opravený má cenu', 'Worth when fixed')} <b>${kc(q.b.hodnota)}</b></p>${q.obhl ? `<p class="obhl"><b>${T('Obhlídka', 'Inspection')}:</b> ${tt(zavada(q.b.zavada).op.length ? prace(q.b.z, zavada(q.b.zavada).op[0]).n : ['Bez dílů', 'No parts'])}. ${T('Díly asi', 'Parts about')} ${kc(dilyBoda(q))}.</p>` : `<button data-dz="o" ${X.obhl ? '' : 'disabled'}>${T('Prohlédnout si ho', 'Take a closer look')} (${X.obhl})</button>`}</div></section><section class="drzL">${DRAZITELE.map((r, i) => `<div class="${X.kdo === i ? 'ved' : ''}"><img src="${H.portret(r)}" alt=""><b>${esc(r.k.jmeno)}</b><span>${tt(r.n)}</span><i data-b="${i}"></i></div>`).join('')}<div class="ja ${mam ? 'ved' : ''}"><b>${T('Ty', 'You')}</b><span>${X.ziskal.length ? T(`koupeno ${X.ziskal.length}`, `bought ${X.ziskal.length}`) : ''}</span></div></section><footer><div class="cenaD"><span id="dzS"></span><b class="cis">${kc(q.cena)}</b><i id="dzC"></i></div><button class="hl" data-dz="p" ${mam || S.penize < d || plno ? 'disabled' : ''}>${plno ? T('Police je plná', 'Your shelf is full') : mam ? T('Vedeš', 'You are leading') : S.penize < d ? T('Na to nemáš', 'You cannot afford it') : `${T('Přihodit', 'Bid')} ${kc(d)}`}</button></footer>`; bubliny();
  }
  const bubliny = () => { el.querySelectorAll('[data-b]').forEach(e => { const j = bub && bub.kdo === +e.dataset.b; e.textContent = j ? bub.s : ''; e.className = j ? 'je' : ''; }); };
  el.onclick = e => { const b = e.target.closest('[data-dz]'), a = b?.dataset.dz; if (!a || b.disabled) return; if (a === 'x') { Zvuk.hraj('klik'); return zavri(); } if (a === 'o' && obhlidka(X)) { Zvuk.hraj('klik'); kresli(); } if (a === 'p') ja(); };
  function ja() { if (!X || X.konec || H.plno() || H.S().penize < dalsiCena(X)) return; if (prihod(X, 'ja')) { Zvuk.hraj('zacvak'); kresli(); } }
  addEventListener('keydown', e => { if (!X) return; e.stopImmediatePropagation(); if (e.key === 'Escape') zavri(); if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); X.konec ? zavri() : ja(); } }, true);
  function otevri(S) { X = novaDrazba(S); bub = null; el.className = 'je'; document.body.classList.add('kniha'); kresli(); }
  function zavri() { const x = X; X = null; el.innerHTML = ''; el.className = ''; document.body.classList.remove('kniha'); H.konec(x); }
  function snimek(dt) { if (!X || X.konec) return; const e = tikDrazby(X, Math.min(dt, .1)); if (bubT > 0 && (bubT -= dt) <= 0) { bub = null; bubliny(); }
    if (e?.kdo !== undefined) { Zvuk.hraj('klik'); hlaska(e.kdo, t(vyber(DRAZITELE[e.kdo].rec))); kresli(); } if (e?.klep) Zvuk.hraj('zacvak'); if (e && 'prodano' in e) { Zvuk.hraj(e.prodano === 'ja' ? 'uspech' : 'zacvak'); if (e.prodano === 'ja') H.koupeno(e.q); dalsiPolozka(X); kresli(); return; }
    const s = el.querySelector('#dzS'); if (s) { const n = X.pauza > 0 ? T('Nový kus', 'Next item') : X.klep === 2 ? T('Podruhé!', 'Going twice!') : X.klep === 1 ? T('Poprvé!', 'Going once!') : X.kdo === null ? T('Kdo dá víc?', 'Any bids?') : X.kdo === 'ja' ? T('Tvoje nabídka', 'Your bid') : DRAZITELE[X.kdo].k.jmeno; if (s.textContent !== n) s.textContent = n; el.querySelector('#dzC').style.setProperty('--p', Math.max(0, 100 - X.t / KLEPNUTI[2] * 100) + '%'); } }
  return { otevri, zavri, snimek, ja, get X() { return X; }, get plna() { return !!X; } };
}
