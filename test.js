// Projde každou závadu od rozebrání po složení jen podle nápovědy a hlídá, že se hra nikde nezasekne.
const a = require('assert'); Object.assign(globalThis, require('./web/data.js')); const L = require('./web/logika.js');
let seed = 1; L.R.n = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
function proved(z, k) {
  const e = L.nebezpeci(z, k.id || 'deska', 'x', { esd: true });
  if (k.akce === 'ven') { a(!L.koliduje(z, k.id).length); a(!e, `nápověda vede do nebezpečí: ${k.id} ${e && e.v[0]}`); L.vyjmi(z, k.id); }
  else if (k.akce === 'dovnitr') { a(!L.koliduje(z, k.id).length && !L.chybiPod(z, k.id).length); a(!e, `vkládání do nebezpečí: ${k.id} ${e && e.v[0]}`); L.vloz(z, k.id); }
  else if (k.akce === 'vymen') { const d = L.standard(z, k.id); a(d, 'není náhrada ' + k.id); L.vymen(z, k.id, d.id); }
  else if (k.akce === 'foukni') { z.prach = 0; z.spina = false; } else if (k.akce === 'otri') { if (z.spina) z.spina = false; else if (z.koroze) z.koroze = 0; else z.pasta = 'zadna'; }
  else if (k.akce === 'pasta') z.pasta = 'dobra'; else if (k.akce === 'software') { a(L.zapni(z).dosel >= 2, 'software bez obrazu'); z.sw = 'ok'; } else if (k.akce === 'mikro') { z.prvky[k.id].stav = 'ok'; delete z.mikro; } else a.fail(k.akce);
}
const oprav = (z, max = 260) => { let n = 0; for (let k; (k = L.dalsiKrok(z)); n++) { a(n < max, 'zacyklení ' + JSON.stringify(k)); proved(z, k); } return n; };
const S = L.novaHra(), delky = {};
for (const typ of Object.keys(L.SCHEMA)) for (let i = 0; i < 30; i++) { const z = L.nove(typ, i % 6), r = L.zapni(z); a.deepEqual(L.nedostatky(z), [], 'zdravé zařízení'); a(r.dosel === 3 && !r.zhasne && !r.pip, 'zdravé má jet: ' + JSON.stringify(r)); a(L.diagnostika(z).every(x => x[2]), JSON.stringify(L.diagnostika(z))); }
for (const f of L.ZAVADY) for (let i = 0; i < 12; i++) {
  const zk = L.novaZakazka(S, { zavada: f.id }), z = zk.z, r = L.zapni(z), d = L.diagnostika(z);
  a(!L.vPoradku(z), f.id + ' se neprojeví'); a(r.dosel < 3 || r.zhasne || r.hluk || r.artefakty || r.cmos || r.praskly || r.chyby?.length || z.sw !== 'ok' || d.some(x => !x[2]), f.id + ' není poznat');
  f.op.forEach(o => a(L.nabidkaPraci(z.typ).includes(o), o)); a(zk.rozpocet > 0);
  delky[f.id] = oprav(z); a(L.vPoradku(z), f.id); a.deepEqual(L.nedostatky(z), [], f.id); const c = L.zapni(z); a(c.dosel === 3 && !c.zhasne && !c.pip && !c.hluk && !c.artefakty && !c.chyby?.length, f.id + JSON.stringify(c));
  const h = L.hodnoceni(zk, S); a(h.h >= 4.5, f.id + JSON.stringify(h));
}
// Dvě závady naráz a k tomu prach: nápověda nesmí vést do nebezpečí ani dokola
for (const f of L.ZAVADY) for (const g of L.ZAVADY) if (f.typ === g.typ) { const z = L.nove(f.typ, 4); f.uprav(z); g.uprav(z); if (L.chlazene(z) || f.typ === 'tisk') z.prach = .7; oprav(z); a.deepEqual(L.nedostatky(z), [], f.id + '+' + g.id); }
// Každý měnitelný díl jde vyměnit, i ten nejhůř dostupný
for (const typ of Object.keys(L.SCHEMA)) for (const p of L.SCHEMA[typ].filter(p => p.kat)) { const z = L.nove(typ, 3); z.prvky[p.id].stav = 'mrtvy'; oprav(z); a.deepEqual(L.nedostatky(z), [], typ + p.id); }
// Stavby: pro každý účel existuje sestava v rozpočtu, která splní zadání a jde složit
for (const [id, u] of Object.entries(L.UCELY)) {
  const k = kat => Object.values(DILY).filter(d => d.kat === kat); let best = null;
  for (const cpu of k('cpu')) for (const deska of k('deska')) for (const ram of k('ram')) for (const gpu of k('gpu')) for (const disk of k('disk')) { if (cpu.vykon < u.cpu || gpu.vykon < u.gpu || ram.gb * 2 < u.ram || disk.gb < u.disk || ram.ddr !== deska.ddr || cpu.patice !== deska.patice) continue;
    for (const skrin of k('skrin')) for (const chladic of k('chladic')) for (const zdroj of k('zdroj')) { if (u.rgb && !(ram.rgb || chladic.rgb && gpu.rgb)) continue; const s = Object.fromEntries(Object.entries({ cpu, deska, ram, gpu, disk, skrin, chladic, zdroj }).map(([a, b]) => [a, b.id])); if (u.rgb) s.vent = 'vent-rgb'; const c = L.cenaSestavy(s); if ((!best || c < best.c) && !L.kontrolaSestavy(s).length) best = { c, s }; } }
  a(best && best.c < u.rozpocet[0] * .93, `${id}: ${best && best.c} vs ${u.rozpocet}`); a(L.splneni(best.s, u).every(x => x[1]));
  const z = L.pcZeSestavy(best.s), n = oprav(z); a.deepEqual(L.nedostatky(z), []); a(L.zapni(z).dosel === 3); console.log('stavba', id, best.c, u.rozpocet, 'kroků', n, L.vykonSestavy(best.s));
}
// Smlouvání a kariéra
{ const zk = { rozpocet: 1000 }; a.equal(L.odpovedNaCenu(zk, 1000, 500).o, 'ano'); a.equal(L.odpovedNaCenu(zk, 1200, 500).o, 'smlouva'); a.equal(L.odpovedNaCenu(zk, 1500, 500).o, 'ne'); a.equal(L.uroven({ xp: 60 }), 2); a.equal(L.uroven({ xp: 209 }), 2); }
for (let i = 0; i < 300; i++) { S.xp = i * 8; const zk = L.novaZakazka(S); a(zk.typ !== 'ntb' || L.uroven(S) >= 3); const b = L.nabidkaBazaru(S); a(b.cena > 0 && b.cena < b.hodnota); }
// Texty: každá dvojice má obě verze a doplňují se tvary podle rodu
for (const f of L.ZAVADY) for (const r of [...f.rec, f.rada]) { a.equal(r.length, 2); for (const zena of [true, false]) a(!/[{}|]/.test(t(r, { zena })), r[0]); }
// Přetaktování: s dost napětím drží, bez něj padá, a voda chladí líp než vzduch
{ const s = { skrin: 'skrin-2', deska: 'deska-6', cpu: 'cpu-6', chladic: 'voda-2', ram: 'ram-rgb5', gpu: 'gpu-titan', disk: 'disk-4', zdroj: 'zdroj-4', vent: 'vent-rgb' }; a.deepEqual(L.kontrolaSestavy(s), []); const z = L.pcZeSestavy(s); oprav(z); const z0 = L.skoreZ(z); z.oc = 18; z.mv = 0; a.equal(L.zapni(z).obraz, 'modra'); z.mv = L.potrebaMv(z); a.equal(L.zapni(z).dosel, 3); a(L.skoreZ(z) > z0 * 1.08, 'takt přidá'); const v = L.teplota(z); z.prvky.chladic.dil = 'chladic-3'; a(L.teplota(z) > v + 5); console.log('závod', z0, 'přetaktováno 18 %', L.zapni({ ...z }).dosel, 'mV', z.mv, 'teplota voda', v, 'soupeři', [6, 13, 20, 41].map(d => L.souperi(d).map(x => x.skore).join('/')).join(' '), 'max', Math.max(...Array.from({ length: 31 }, (_, oc) => { z.prvky.chladic.dil = 'voda-2'; z.oc = oc; z.mv = L.potrebaMv(z); return L.zapni(z).zhasne ? 0 : L.skoreZ(z); }))); a.equal(L.vysledekZavodu(6, 99999).misto, 1); }
console.log('OK, kroků na závadu:', JSON.stringify(delky));
// Všechny skripty sdílejí jeden prostor: žádné jméno nesmí být dvakrát
{ const fs = require('fs'), vm = require('vm'), h = fs.readFileSync(__dirname + '/web/index.html', 'utf8'), s = [...h.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => f !== 'three.js'), jm = {}; new vm.Script(s.map(f => fs.readFileSync(__dirname + '/web/' + f, 'utf8')).join('\n;\n')); for (const f of s) for (const m of fs.readFileSync(__dirname + '/web/' + f, 'utf8').matchAll(/^(?:async )?function (\w+)/gm)) { if (jm[m[1]]) throw Error(`funkce ${m[1]} je v ${jm[m[1]]} i ${f}`); jm[m[1]] = f; } console.log('OK jména', s.length, 'skriptů'); }
