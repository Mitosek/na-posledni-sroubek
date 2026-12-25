// Prodej zboží, příprodej, e-shop, obtížnost a značka. Jen pravidla a texty, bez grafiky.
if (typeof require !== 'undefined' && typeof efekty === 'undefined') Object.assign(globalThis, require('./logika.js'), require('./pribehy.js'));

// ---------- Zboží: nákupní cena, běžná cena, pro koho je a kdy se prodává líp ----------
const ZBOZI = {
  kabel: { n: ['Kabel USB-C', 'USB-C cable'], nakup: 45, cena: 149, lvl: 1, typ: ['tel', 'ntb', 'hod', 'dron'], v: 3, b: 0x2f6f8f, vel: 1 },
  nabijecka: { n: ['Rychlonabíječka 30 W', '30 W fast charger'], nakup: 180, cena: 390, lvl: 1, typ: ['tel', 'hod'], v: 3, b: 0xe9ebec, vel: 1 },
  obal: { n: ['Obal na mobil', 'Phone case'], nakup: 60, cena: 249, lvl: 1, typ: ['tel'], v: 4, b: 0xc8503a, vel: 1 },
  sklo: { n: ['Tvrzené sklo', 'Tempered glass'], nakup: 40, cena: 199, lvl: 1, typ: ['tel', 'hod'], v: 3, b: 0x3c8f6a, vel: 1 },
  flash: { n: ['Flashka 128 GB', '128 GB flash drive'], nakup: 120, cena: 279, lvl: 1, typ: ['pc', 'ntb', 'tisk'], v: 2, b: 0x7a4ac0, vel: 1 },
  mys: { n: ['Myš', 'Mouse'], nakup: 190, cena: 420, lvl: 1, typ: ['pc', 'ntb'], v: 2, b: 0x3b4a55, vel: 2 },
  podlozka: { n: ['Podložka pod myš', 'Mouse pad'], nakup: 50, cena: 179, lvl: 1, typ: ['pc'], v: 2, b: 0xd9762b, vel: 2 },
  hub: { n: ['Rozbočovač USB, 6 portů', '6-port USB hub'], nakup: 210, cena: 449, lvl: 2, typ: ['pc', 'ntb'], v: 2, b: 0x24508a, vel: 1 },
  sluchatka: { n: ['Sluchátka do uší', 'Earbuds'], nakup: 220, cena: 490, lvl: 2, typ: ['tel'], v: 3, b: 0xe98ab0, vel: 1, obd: 0 },
  powerbanka: { n: ['Powerbanka 20 000 mAh', '20,000 mAh power bank'], nakup: 380, cena: 790, lvl: 2, typ: ['tel', 'dron'], v: 2, b: 0x2f8a4a, vel: 1, obd: 2 },
  papir: { n: ['Papír do tiskárny', 'Printer paper'], nakup: 70, cena: 139, lvl: 2, typ: ['tisk'], v: 2, b: 0xf0c419, vel: 3, obd: 3 },
  taska: { n: ['Taška na notebook', 'Laptop bag'], nakup: 260, cena: 590, lvl: 3, typ: ['ntb'], v: 2, b: 0x54222c, vel: 3, obd: 3 },
  repro: { n: ['Bluetooth reproduktor', 'Bluetooth speaker'], nakup: 480, cena: 990, lvl: 3, typ: ['tel'], v: 2, b: 0xe8632a, vel: 2, obd: 2 },
  headset: { n: ['Herní sluchátka', 'Gaming headset'], nakup: 650, cena: 1290, lvl: 3, typ: ['pc', 'kon'], v: 2, b: 0x1b1d20, vel: 3, obd: 0 },
  klavesnice: { n: ['Mechanická klávesnice', 'Mechanical keyboard'], nakup: 900, cena: 1690, lvl: 4, typ: ['pc'], v: 1, b: 0x1f3654, vel: 3 },
  gamepad: { n: ['Herní ovladač', 'Game controller'], nakup: 750, cena: 1390, lvl: 4, typ: ['kon', 'retro', 'pc'], v: 2, b: 0xb3262a, vel: 2, obd: 0 }
};
// Kolik kusů se vejde do kterého nábytku
const MIST_ZBOZI = { regalA: 24, regalB: 24, stolek: 6, regalC: 24, regalD: 24, vitrinaS: 14, stojan: 18 };
const mistNaZbozi = S => 54 + ['regalC', 'regalD', 'vitrinaS', 'stojan'].reduce((a, k) => a + (S.vyl[k] ? MIST_ZBOZI[k] : 0), 0);
const zbz = (S, id) => (S.zbozi ||= {})[id] ||= { ks: 0, vys: 0, cena: ZBOZI[id].cena };
const vystaveno = S => Object.values(S.zbozi || {}).reduce((a, z) => a + z.vys, 0), dostupne = S => Object.keys(ZBOZI).filter(id => ZBOZI[id].lvl <= uroven(S));
const prvniZasoba = S => { for (const [id, n] of [['kabel', 5], ['obal', 6], ['sklo', 4], ['nabijecka', 3]]) { const z = zbz(S, id); z.vys += n; } };
const slevaMnozstvi = n => n >= 30 ? .88 : n >= 15 ? .94 : 1;
const cenaNakupu = (S, id, n) => Math.round(ZBOZI[id].nakup * n * slevaMnozstvi(n) * efekty(S).dily);
function koupZbozi(S, id, n) { const c = cenaNakupu(S, id, n); if (S.penize < c) return false; S.penize -= c; S.dnes.dily += c; const z = zbz(S, id), volno = Math.max(0, mistNaZbozi(S) - vystaveno(S)), d = Math.min(volno, n); z.vys += d; z.ks += n - d; return true; }
// Doplní regály ze skladu, od nejprodávanějšího
function doplnRegaly(S) { let v = mistNaZbozi(S) - vystaveno(S), n = 0; for (const id of Object.keys(S.zbozi || {}).sort((a, b) => ZBOZI[b].v - ZBOZI[a].v)) { const z = S.zbozi[id], d = Math.min(v, z.ks); z.ks -= d; z.vys += d; v -= d; n += d; } return n; }
// Jak moc lidé chtějí věc za danou cenu (1 = běžná cena)
const poptavka = r => omez(1.78 - r * .96, 0, .98);
function vybiraZbozi(S, pocet = 1 + Math.floor(R.n() * 2.6), vaha = () => 1) {
  const o = obdobi(S.den), d = dostupne(S), kosik = [], chybi = [], draho = []; for (let i = 0; i < pocet; i++) { const m = d.filter(id => ![...kosik, ...chybi, ...draho].includes(id)); if (!m.length) break; let s = R.n() * m.reduce((a, id) => a + ZBOZI[id].v * (ZBOZI[id].obd === o ? 2 : 1) * vaha(id), 0); const id = m.find(id => (s -= ZBOZI[id].v * (ZBOZI[id].obd === o ? 2 : 1) * vaha(id)) < 0) || m[0], z = zbz(S, id); if (z.vys < 1) chybi.push(id); else if (R.n() > poptavka(z.cena / ZBOZI[id].cena)) draho.push(id); else kosik.push(id); }
  return { kosik, chybi, draho };
}
const cenaKosiku = (S, k) => k.reduce((a, id) => a + zbz(S, id).cena, 0);
function prodejKosik(S, kosik) { let c = 0; for (const id of kosik) { const z = zbz(S, id); z.vys--; if (z.ks > 0) { z.ks--; z.vys++; } c += z.cena; ((S.stat.prodeje ||= {})[id] = (S.stat.prodeje[id] || 0) + 1); } S.penize += c; S.dnes.prijem += c; S.dnes.zbozi = (S.dnes.zbozi || 0) + c; S.stat.prijem += c; S.stat.zbozi = (S.stat.zbozi || 0) + kosik.length; return c; }
const zapisChybi = (S, v) => { S.chybelo ||= {}; for (const id of v.chybi) (S.chybelo[id] ||= [0, 0])[0]++; for (const id of v.draho) (S.chybelo[id] ||= [0, 0])[1]++; };
// Hotovost: zákazník podá bankovku, hráč vybere, kolik vrátit
function platba(c) { if (R.n() > .38) return { karta: true }; const b = [200, 500, 1000, 2000, 5000].find(x => x > c) || Math.ceil((c + 1) / 1000) * 1000, v = b - c, m = new Set([v]); for (const d of [10, -10, 100, -100, 20, 50, -50, 1000]) if (m.size < 3 && v + d > 0 && R.n() < .6) m.add(v + d); while (m.size < 3) m.add(v + 10 * (m.size + 2)); return { karta: false, dal: b, vratit: v, volby: [...m].sort((x, y) => x - y) }; }

// ---------- Příprodej u předání zakázky ----------
const NABIDKA = { babicka: .8, hrac: .62, student: .42, manazer: .55, kutil: .36, influencer: .72 };
function coNabidnout(S, typ) { const t0 = typ === 'stavba' ? 'pc' : typ, m = dostupne(S).filter(id => ZBOZI[id].typ.includes(t0) && zbz(S, id).vys > 0); return m.sort((a, b) => zbz(S, b).cena - zbz(S, a).cena).slice(0, 3); }
function odpovedNaNabidku(S, k, id, h) { const r = zbz(S, id).cena / ZBOZI[id].cena, p = NABIDKA[k.povaha] * poptavka(r) * 1.22 * (h >= 4.5 ? 1.1 : h < 3.5 ? .4 : .9) * (S.vyl.tabule ? 1.25 : 1), x = R.n(); return x < p ? 'ano' : x < p + (1 - p) * (h < 3.5 ? .6 : .24) ? 'urazka' : 'ne'; }
const REC_NABIDKA = { ano: { babicka: ['Jé, to se hodí! Dejte mi to sem.', 'Oh, that will come in handy! Put it in the bag.'], hrac: ['Jasně, ber.', 'Sure, throw it in.'], student: ['No… tak jo, to ještě dám.', 'Well… fine, I can manage that.'], manazer: ['Praktické. Přidejte to na účet.', 'Practical. Add it to the bill.'], kutil: ['Hm, to je férová cena. Beru.', 'Hm, that is a fair price. Deal.'], influencer: ['Ta barva! Musím to mít.', 'That colour! I need it.'] }, ne: ['Děkuju, to nepotřebuju.', 'Thanks, I do not need that.'], urazka: ['Přišel{|a} jsem si pro opravu, ne na výprodej!', 'I came for a repair, not a sales pitch!'] };

// ---------- E-shop ----------
const CENA_ESHOPU = 5900, POSTOVNE = 79, KRABICE = [['malá', 'small'], ['střední', 'medium'], ['velká', 'large']];
const krabicePro = p => { const v = p.reduce((a, id) => a + ZBOZI[id].vel ** 1.6, 0); return v <= 2.2 ? 0 : v <= 5.2 ? 1 : 2; };
function nocniObjednavky(S) { const e = S.eshop; if (!e) return []; e.obj ||= []; const prosle = e.obj.filter(o => o.termin < S.den); for (const o of prosle) { e.obj.splice(e.obj.indexOf(o), 1); e.hodn = omez((e.hodn ?? 4) - .35, 1, 5); e.zruseno = (e.zruseno || 0) + 1; } const mam = dostupne(S).filter(id => zbz(S, id).ks + zbz(S, id).vys > 0), n = !mam.length ? 0 : Math.round(omez((mam.length * .28 + (e.hodn ?? 4) * .55 + (e.reklama >= S.den ? 2 : 0) - 1.2) * mezi(.5, 1.25), 0, 7)), nove = []; for (let i = 0; i < n; i++) { const p = []; for (let j = 0, k = 1 + Math.floor(R.n() * 3); j < k; j++) { const id = vyber(mam); if (!p.includes(id) && R.n() < poptavka(zbz(S, id).cena / ZBOZI[id].cena) + .1) p.push(id); } if (!p.length) continue; const zena = R.n() < .5, q = Math.floor(R.n() * JMENA.p.length); nove.push({ id: e.seq = (e.seq || 0) + 1, jm: `${vyber(zena ? JMENA.z : JMENA.m)} ${zena ? JMENA.pz[q] : JMENA.p[q]}`, mesto: vyber(MESTA_E), p, cena: cenaKosiku(S, p), termin: S.den + 1 }); } e.obj.push(...nove); return nove; }
const MESTA_E = ['Vizovice', 'Otrokovice', 'Holešov', 'Luhačovice', 'Kroměříž', 'Vsetín', 'Napajedla', 'Fryšták', 'Slušovice'];
const lzeZabalit = (S, o) => o.p.every(id => zbz(S, id).ks + zbz(S, id).vys >= o.p.filter(x => x === id).length);
// Vrátí, co je na balíku špatně (prázdné = dorazí v pořádku)
function odesli(S, o, dano, krab) { const e = S.eshop, ch = []; const a = [...o.p].sort().join(), b = [...dano].sort().join(); if (a !== b) ch.push('obsah'); if (krab < krabicePro(o.p)) ch.push('mala'); if (krab > krabicePro(o.p)) ch.push('velka'); for (const id of dano) { const z = zbz(S, id); if (z.ks > 0) z.ks--; else if (z.vys > 0) z.vys--; } e.obj = e.obj.filter(x => x !== o); if (ch.includes('obsah') || ch.includes('mala')) { e.hodn = omez((e.hodn ?? 4) - .3, 1, 5); S.stat.prijem += 0; return ch; } const c = o.cena + POSTOVNE - (ch.length ? 40 : 0) - 60; S.penize += c; S.dnes.prijem += c; S.dnes.eshop = (S.dnes.eshop || 0) + c; S.stat.prijem += c; S.stat.baliky = (S.stat.baliky || 0) + 1; e.hodn = omez((e.hodn ?? 4) + .12, 1, 5); o.zisk = c; return ch; }

// ---------- Obtížnost ----------
const OBTIZNOST = [
  { n: ['Pohodová', 'Relaxed'], p: ['Štědří zákazníci, trpělivost a rady zdarma.', 'Generous customers, plenty of patience and free hints.'], rozp: 1.05, trp: 1.4, najem: .8, dily: 1, rad: 99, drahe: 9, spr: 1.2 },
  { n: ['Normální', 'Normal'], p: ['Za přemrštěnou cenu a spoustu rad přijdeš o půl hvězdy.', 'Overcharging or leaning on hints costs you half a star.'], rozp: 1, trp: 1, najem: 1, dily: 1, rad: 6, drahe: 1.22, spr: 1 },
  { n: ['Tvrdá', 'Tough'], p: ['Dražší díly, vyšší nájem a přísní zákazníci. Čtvrtá půjčka znamená krach.', 'Pricier parts, higher rent and picky customers. A fourth loan means bankruptcy.'], rozp: .9, trp: .7, najem: 1.6, dily: 1.12, rad: 2, drahe: 1.08, spr: .8 }
];
const obt = S => S.obt ?? 0;
// Za co zákazník strhne hvězdy podle obtížnosti: [půlhvězdy, důvody]
function prisnost(S, zk) { const o = OBTIZNOST[obt(S)], d = []; if ((zk.rad || 0) > o.rad) d.push(['Pořád si s něčím nevěděl rady', 'Kept looking for advice']); if (zk.cena && zk.op?.length) { const fer = zk.op.reduce((a, x) => { const p = prace(zk.z, x); return a + p.prace + p.dily; }, 0); if (zk.cena > fer * o.drahe) d.push(['Dobrá práce, ale drahá', 'Good work, but pricey']); } if (obt(S) === 2 && S.den - zk.den >= 2 && zk.typ !== 'stavba') d.push(['Čekal{|a} jsem dlouho', 'A long wait']); return d; }

// ---------- Značka ----------
const LOGO = { tvar: { kruh: ['kruh', 'circle'], stit: ['štít', 'shield'], sest: ['šestiúhelník', 'hexagon'], ctverec: ['čtverec', 'square'], hvezda: ['hvězda', 'star'] }, ikona: { sroubek: ['šroubek', 'screw'], klic: ['klíč', 'wrench'], blesk: ['blesk', 'lightning'], mobil: ['mobil', 'phone'], srdce: ['srdce', 'heart'], cip: ['čip', 'chip'], dron: ['dron', 'drone'], kocka: ['kočka', 'cat'] }, barvy: [0x23403f, 0x1f3654, 0xb3262a, 0xf0c419, 0xe8632a, 0x7a4ac0, 0x2f8a4a, 0x17191c, 0xf2ede2, 0xe98ab0] };
const VYCHOZI_ZNACKA = { nazev: 'Na poslední šroubek', tvar: 'kruh', ikona: 'sroubek', b1: 0x23403f, b2: 0xf0c419 }, VYCHOZI_JM = ['Na poslední šroubek', 'The Last Screw'], znacka = S => { const z = { ...VYCHOZI_ZNACKA, ...S.znacka }; if (VYCHOZI_JM.includes(z.nazev)) z.nazev = t(VYCHOZI_JM); return z; };   // nepřejmenovaný obchod se jmenuje podle jazyka hry

if (typeof module !== 'undefined') module.exports = { ZBOZI, MIST_ZBOZI, mistNaZbozi, zbz, vystaveno, dostupne, prvniZasoba, slevaMnozstvi, cenaNakupu, koupZbozi, doplnRegaly, poptavka, vybiraZbozi, cenaKosiku, prodejKosik, zapisChybi, platba, coNabidnout, odpovedNaNabidku, REC_NABIDKA, CENA_ESHOPU, POSTOVNE, KRABICE, krabicePro, nocniObjednavky, lzeZabalit, odesli, OBTIZNOST, obt, prisnost, LOGO, znacka };
