// Soupeř ve městě: řetězec FixPoint. Má vliv na každém místě, dělá tahy a jde porazit nebo koupit.
if (typeof require !== 'undefined') Object.assign(globalThis, require('./data.js'), require('./logika.js'), require('./pribehy.js'), require('./prodej.js'), require('./firma.js'));
const SOUPER = { jmeno: 'Viktor Fixa', firma: 'FixPoint', povaha: 'manazer', vzhled: 424242 };
const souperZije = S => !!S.souper && !S.souper.konec;
const vlivS = (S, id) => souperZije(S) ? S.souper.vliv[id] ?? 20 : 0;
// Kolik zákazníků ti vezme na místě id (1 = nikoho)
const zakSouper = (S, id) => 1 - vlivS(S, id) / 220;
const prumerVlivu = S => { const m = mojeMista(S); return m.reduce((a, id) => a + vlivS(S, id), 0) / m.length; };
function vstupSoupere(S) { if (S.souper || uroven(S) < 3 || S.den < 4) return false; S.souper = { od: S.den, sila: 62, vliv: Object.fromEntries(Object.keys(MISTA).map(id => [id, id === 'doma' ? 24 : 34])), ma: [], vyhry: 0, prohry: 0, log: [], zprava: ['FixPoint otevírá pobočky po celém městě', 'FixPoint is opening branches all over town'], novy: true }; S.souper.log.unshift([S.den, S.souper.zprava]); return true; }
const TAHY = {
  sleva: { n: id => [`FixPoint zlevnil opravy: ${t(MISTA[id].n)}`, `FixPoint cut its prices: ${MISTA[id].n[1]}`], kdy: () => true, f: (S, q, id) => { q.vliv[id] = Math.min(85, q.vliv[id] + 8); q.sila -= 2; } },
  billboard: { n: id => [`FixPoint má nový billboard: ${t(MISTA[id].n)}`, `FixPoint put up a new billboard: ${MISTA[id].n[1]}`], kdy: () => true, f: (S, q, id) => { q.vliv[id] = Math.min(85, q.vliv[id] + 5); q.sila -= 1; } },
  koupe: { n: id => [`FixPoint koupil volné místo: ${t(MISTA[id].n)}`, `FixPoint bought a vacant spot: ${MISTA[id].n[1]}`], kdy: (S, q) => q.sila > 45 && q.ma.length < 2 && Object.keys(MISTA).some(id => !mam(S, id) && !q.ma.includes(id)), misto: (S, q) => vyber(Object.keys(MISTA).filter(id => !mam(S, id) && !q.ma.includes(id))), f: (S, q, id) => { q.ma.push(id); q.vliv[id] = Math.max(q.vliv[id], 60); q.sila -= 5; } },
  lanari: { n: () => ['FixPoint nabízí tvým lidem víc peněz', 'FixPoint is offering your staff more money'], kdy: (S, q) => !q.nabidka && (S.lide || []).some(l => !l.skoleni), f: (S, q) => { const l = vyber(S.lide.filter(l => !l.skoleni)); q.nabidka = { kdo: l.id, plat: Math.round(l.plat * mezi(1.15, 1.35) / 10) * 10, den: S.den }; } },
  pomluva: { n: () => ['Na internetu se objevila podezřelá recenze', 'A suspicious review has appeared online'], kdy: S => S.recenze.length >= 4 && !S.recenze.some(r => r.falesna), f: S => { S.recenze.push({ h: 1, falesna: true, k: { jmeno: vyber(['Anonym 7', 'Spokojený z FixPointu', 'Host 1024']), zena: false }, den: S.den, d: [['Nikdy jsem tam nebyl, ale je to tam hrozné', 'I have never been there, but it is awful']] }); if (S.recenze.length > 60) S.recenze.shift(); } }
};
// Ráno: vliv se hýbe podle tvojí pověsti a soupeř někdy něco udělá
function ranoSoupere(S) {
  if (vstupSoupere(S)) return S.souper.zprava; if (!souperZije(S)) return null; const q = S.souper; delete q.novy; delete q.zprava; q.akce = 0;
  if (q.nabidka && q.nabidka.den < S.den) { const l = (S.lide || []).find(x => x.id === q.nabidka.kdo); if (l && R.n() < .45 + (50 - l.nalada) / 120) { S.lide = S.lide.filter(x => x !== l); q.odesel = l.jmeno; q.sila = Math.min(100, q.sila + 4); } delete q.nabidka; }
  const p = povest(S) || 3.5, tl = .5 + q.sila / 100; for (const id of Object.keys(MISTA)) { const ja = mam(S, id), kv = id === 'doma' || id === kde(S) ? p : S.mista?.[id]?.hodn ?? 4; q.vliv[id] = omez(q.vliv[id] + (ja ? 2.6 * tl - (kv - 3.6) * 4.1 - (S.reklama >= S.den && id === kde(S) ? 3 : 0) : 1.2 * tl), 4, 85); }
  const pr = prumerVlivu(S); q.sila = omez(q.sila + (pr > 45 ? 2.5 : pr < 20 ? -1.6 : pr < 30 ? -.7 : 0), 0, 100); if (q.sila <= 4) { q.konec = 'krach'; q.denKonce = S.den; q.zprava = ['FixPoint zavírá všechny pobočky', 'FixPoint is closing all its branches']; q.log.unshift([S.den, q.zprava]); q.ma = []; return q.zprava; }
  if (R.n() < .24 + q.sila / 260) { const m = Object.keys(TAHY).filter(k => TAHY[k].kdy(S, q) && k !== q.posl), k = vyber(m), T0 = TAHY[k], id = T0.misto ? T0.misto(S, q) : vyber(mojeMista(S)); q.posl = k; q.zprava = T0.n(id); T0.f(S, q, id); q.sila = Math.max(1, q.sila); q.log.unshift([S.den, q.zprava]); q.log.length = Math.min(q.log.length, 8); }
  return q.zprava || null;
}
const PROTI = {
  letaky: { n: ['Rozdat letáky', 'Hand out flyers'], p: ['Vliv FixPointu tady klesne o 9.', 'FixPoint loses 9 influence here.'], cena: 700, f: (S, q) => { q.vliv[kde(S)] = Math.max(4, q.vliv[kde(S)] - 9); } },
  dvere: { n: ['Den otevřených dveří', 'Open day'], p: ['Vliv klesne o 12 na všech tvých místech.', 'Influence drops by 12 at all your places.'], cena: 3500, f: (S, q) => { for (const id of mojeMista(S)) q.vliv[id] = Math.max(4, q.vliv[id] - 12); q.sila -= 3; } }
};
const muzeProti = (S, k) => souperZije(S) && !S.souper.akce && S.penize >= PROTI[k].cena;
function proti(S, k) { if (!muzeProti(S, k)) return false; S.penize -= PROTI[k].cena; S.souper.akce = 1; PROTI[k].f(S, S.souper); return true; }
// Lanaření zaměstnance
function resNabidku(S, co) { const q = S.souper, n = q.nabidka, l = (S.lide || []).find(x => x.id === n?.kdo); delete q.nabidka; if (!l) return null; if (co === 'plat') { l.plat = n.plat; l.nalada = Math.min(100, l.nalada + 14); return 'zustal'; } if (co === 'rec' && R.n() < .25 + l.nalada / 130) { l.nalada = Math.min(100, l.nalada + 4); return 'zustal'; } S.lide = S.lide.filter(x => x !== l); q.sila = Math.min(100, q.sila + 3); return 'odesel'; }
function nahlas(S) { const i = S.recenze.findIndex(r => r.falesna); if (i < 0) return null; if (R.n() < .75) { S.recenze.splice(i, 1); S.souper.sila = Math.max(1, S.souper.sila - 4); return true; } delete S.recenze[i].falesna; return false; }
// Souboj: stejná závada, stejný čas
const muzeSouboj = S => souperZije(S) && (S.souper.duelDen || 0) < S.den && S.den > S.souper.od;
function novySouboj(S, kroku) { const l = uroven(S), typy = typyUrovne(l).filter(x => x !== 'stavba'), f = vyber(ZAVADY.filter(z => typy.includes(z.typ) && z.lvl <= Math.max(1, l - (OD_UROVNE[z.typ] ? OD_UROVNE[z.typ] - 1 : 0)) && !z.mik && z.op[0] !== 'software')), zk = novaZakazka(S, { zavada: f.id }), n = kroku(zk.z); zk.duel = { cas: 0, limit: Math.round((38 + n * 3.4) * [1.35, 1.12, .95][obt(S)] * (1.12 - S.souper.sila / 500) * (typeof umi === 'function' && umi(S, 'ondra') ? 1.2 : 1)), kroku: n }; zk.k = { ...zk.k, jmeno: 'Radnice', povaha: 'kutil' }; zk.rec = ['Souboj servisů na náměstí. Kdo to opraví dřív, vyhrává.', 'Repair duel on the square. Whoever fixes it first wins.']; zk.termin = S.den; S.souper.duelDen = S.den; return zk; }
function vysledekSouboje(S, vyhra) { const q = S.souper; if (vyhra) { q.prohry++; q.sila = Math.max(1, q.sila - 9); for (const id of mojeMista(S)) q.vliv[id] = Math.max(4, q.vliv[id] - 11); S.penize += 2500; S.dnes.prijem += 2500; S.stat.prijem += 2500; S.xp += 40; } else { q.vyhry++; q.sila = Math.min(100, q.sila + 4); q.vliv[kde(S)] = Math.min(85, q.vliv[kde(S)] + 7); } S.stat.duely = (S.stat.duely || 0) + (vyhra ? 1 : 0); }
const cenaFixu = S => Math.round((45000 + S.souper.sila * 1800 + S.souper.ma.length * 22000) / 1000) * 1000;
const muzeKoupitF = S => souperZije(S) && S.souper.sila <= 35 && S.penize >= cenaFixu(S);
function koupFix(S) { if (!muzeKoupitF(S)) return false; S.penize -= cenaFixu(S); const q = S.souper; q.konec = 'koupen'; q.denKonce = S.den; q.dedictvi = [...q.ma]; q.ma = []; q.log.unshift([S.den, ['Koupil jsi FixPoint', 'You bought FixPoint']]); return true; }
// Cena pobočky: co drží FixPoint, je dražší; po jeho koupi máš jeho místa za polovic
const cenaMista = (S, id) => Math.round(MISTA[id].cena * (S.souper?.ma?.includes(id) && souperZije(S) ? 1.5 : S.souper?.dedictvi?.includes(id) ? .5 : 1) / 100) * 100;
if (typeof module !== 'undefined') module.exports = { SOUPER, souperZije, vlivS, zakSouper, prumerVlivu, vstupSoupere, ranoSoupere, PROTI, proti, muzeProti, resNabidku, nahlas, novySouboj, muzeSouboj, vysledekSouboje, cenaFixu, muzeKoupitF, koupFix, cenaMista, TAHY };
