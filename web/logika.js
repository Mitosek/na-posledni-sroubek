// Pravidla hry bez grafiky. Zařízení je seznam prvků; `na` = co musí být uvnitř, aby prvek šel vložit, `kryje` = co prvek zakrývá.
if (typeof require !== 'undefined' && typeof DILY === 'undefined') Object.assign(globalThis, require('./data.js'));
const R = { n: Math.random }, vyber = a => a[Math.floor(R.n() * a.length)], mezi = (a, b) => a + (b - a) * R.n(), omez = (x, a, b) => Math.min(b, Math.max(a, x));

const P = (id, druh, n, nastroj, na, o = {}) => ({ id, druh, n, nastroj, na: na || [], kryje: [], ...o });
const S = (id, na, nastroj, n = ['Šroubek', 'Screw'], o = {}) => P(id, 'sroub', n, nastroj, [na], o);
const srouby = (pref, pocet, na, nastroj, o) => Array.from({ length: pocet }, (_, i) => S(pref + (i + 1), na, nastroj, undefined, o));
const SCHEMA = {
  pc: [
    P('snura', 'kabel', ['Napájecí šňůra', 'Power cord'], 'ruka', ['zdroj'], { vnejsi: 1 }),
    ...srouby('sBok', 2, 'bok', 'ph2', { vnejsi: 1 }), P('bok', 'dil', ['Bočnice skříně', 'Side panel'], 'ruka', [], { kryje: '*', krome: ['snura', 'sZ1', 'sZ2', 'sZ3', 'sZ4'], vnejsi: 1 }),
    P('k24', 'kabel', ['Napájení desky, 24 pinů', '24-pin board power'], 'ruka', ['zdroj', 'deska'], { bod: 1 }), P('k8', 'kabel', ['Napájení procesoru', 'CPU power cable'], 'ruka', ['zdroj', 'deska'], { bod: 1 }),
    P('kGpu', 'kabel', ['Napájení grafiky', 'GPU power cable'], 'ruka', ['zdroj', 'gpu'], { bod: 1 }), P('kData', 'kabel', ['Datový kabel disku', 'Drive data cable'], 'ruka', ['deska', 'disk']), P('kNap', 'kabel', ['Napájení disku', 'Drive power cable'], 'ruka', ['zdroj', 'disk'], { bod: 1 }),
    P('kPanel', 'kabel', ['Kabel zapínacího tlačítka', 'Power button cable'], 'ruka', ['deska'], { bod: 1 }), P('kChlad', 'kabel', ['Kabel ventilátoru chladiče', 'Cooler fan cable'], 'ruka', ['deska', 'chladic']),
    ...srouby('sG', 1, 'gpu', 'ph2'), P('gpu', 'dil', KAT.gpu, 'ruka', ['deska'], { kat: 'gpu', esd: 1, kryje: ['cmos'] }),
    P('ram1', 'dil', ['Paměť, slot 1', 'Memory, slot 1'], 'ruka', ['deska'], { kat: 'ram', esd: 1 }), P('ram2', 'dil', ['Paměť, slot 2', 'Memory, slot 2'], 'ruka', ['deska'], { kat: 'ram', esd: 1 }),
    ...srouby('sC', 4, 'chladic', 'ph2'), P('chladic', 'dil', KAT.chladic, 'ruka', ['deska'], { kat: 'chladic', kryje: ['cpu', 'paka'] }),
    P('paka', 'zapadka', ['Páčka patice', 'Socket lever'], 'ruka', ['deska'], { kryje: ['cpu'] }), P('cpu', 'dil', KAT.cpu, 'ruka', ['deska'], { kat: 'cpu', esd: 1 }),
    P('cmos', 'dil', KAT.cmos, 'pinzeta', ['deska'], { kat: 'cmos', bod: 1 }), P('kond', 'pajene', KAT.kond, 'pajka', ['deska'], { kat: 'kond', bod: 1 }),
    ...srouby('sDi', 2, 'disk', 'ph2'), P('disk', 'dil', KAT.disk, 'ruka', [], { kat: 'disk' }),
    ...srouby('sZ', 4, 'zdroj', 'ph2', { vnejsi: 1 }), P('zdroj', 'dil', KAT.zdroj, 'ruka', [], { kat: 'zdroj' }),
    ...srouby('sVz', 2, 'ventZ', 'ph2'), P('ventZ', 'dil', ['Zadní ventilátor', 'Rear fan'], 'ruka', [], { kat: 'vent' }), ...srouby('sVp', 2, 'ventP', 'ph2'), P('ventP', 'dil', ['Přední ventilátor', 'Front fan'], 'ruka', [], { kat: 'vent' }),
    ...srouby('sD', 6, 'deska', 'ph2'), P('deska', 'dil', KAT.deska, 'ruka', [], { kat: 'deska', esd: 1 })
  ],
  tel: [
    ...srouby('sP', 2, 'zaves', 'p2', { vnejsi: 1 }), ...['L', 'P', 'H', 'D'].map((s, i) => P('lep' + s, 'lepidlo', [['Lepidlo vlevo', 'Glue, left'], ['Lepidlo vpravo', 'Glue, right'], ['Lepidlo nahoře', 'Glue, top'], ['Lepidlo dole', 'Glue, bottom']][i], 'trsatko', ['zaves'], { vnejsi: 1 })),
    P('zaves', 'odklop', ['Displej (odklopit)', 'Display (open)'], 'ruka', ['displej'], { kryje: '*', krome: ['port_ven'], vnejsi: 1 }),
    P('displej', 'dil', KAT.displej, 'ruka', [], { kat: 'displej' }),
    ...srouby('sK', 2, 'krytK', 'ph0'), P('krytK', 'dil', ['Krytka konektorů', 'Connector shield'], 'pinzeta', ['deska'], { kryje: ['kBat', 'kDisp', 'kCam', 'kPort'] }),
    P('kBat', 'kabel', ['Konektor baterie', 'Battery connector'], 'packa', ['deska', 'baterie'], { bod: 1 }), P('kDisp', 'kabel', ['Konektor displeje', 'Display connector'], 'packa', ['deska', 'displej']),
    P('kCam', 'kabel', ['Konektor fotoaparátu', 'Camera connector'], 'packa', ['deska', 'kamera']), P('kPort', 'kabel', ['Konektor nabíjení', 'Charging connector'], 'packa', ['deska', 'port'], { bod: 1 }),
    P('baterie', 'dil', KAT.baterie, 'packa', [], { kat: 'baterie', bod: 1 }), P('kamera', 'dil', KAT.kamera, 'pinzeta', [], { kat: 'kamera' }),
    ...srouby('sR', 2, 'repro', 'ph0'), P('repro', 'dil', KAT.repro, 'pinzeta', [], { kat: 'repro', kryje: ['port', 'sPo1', 'sPo2'] }),
    ...srouby('sPo', 2, 'port', 'ph0'), P('port', 'dil', KAT.port, 'pinzeta', [], { kat: 'port' }),
    P('pojistka', 'pajene', KAT.pojistka, 'pajka', ['deska'], { kat: 'pojistka', bod: 1 }), ...srouby('sB', 3, 'deska', 'ph0'), P('deska', 'dil', ['Základní deska', 'Main board'], 'packa', [], { kat: 'deska', esd: 1 })
  ],
  ntb: [
    ...srouby('sV', 8, 'kryt', 'ph0', { vnejsi: 1 }), P('kryt', 'dil', ['Spodní kryt', 'Bottom cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('kBat', 'kabel', ['Konektor baterie', 'Battery connector'], 'packa', ['deska', 'baterie'], { bod: 1 }), ...srouby('sBa', 3, 'baterie', 'ph0'), P('baterie', 'dil', KAT.baterie, 'ruka', [], { kat: 'baterie', bod: 1, kryje: ['klavesnice'] }),
    P('kVent', 'kabel', ['Kabel ventilátoru', 'Fan cable'], 'packa', ['deska', 'ventilator']), ...srouby('sVe', 2, 'ventilator', 'ph0'), P('ventilator', 'dil', KAT.ventilator, 'ruka', [], { kat: 'ventilator' }),
    ...srouby('sC', 4, 'chladic', 'ph0'), P('chladic', 'dil', ['Chladič s trubicí', 'Heatsink with heat pipe'], 'ruka', ['deska'], {}),
    P('ram1', 'dil', KAT.sodimm, 'ruka', ['deska'], { kat: 'sodimm', esd: 1 }), S('sS1', 'disk', 'ph0'), P('disk', 'dil', KAT.m2, 'ruka', ['deska'], { kat: 'm2', esd: 1 }),
    P('kKlav', 'kabel', ['Kabel klávesnice', 'Keyboard cable'], 'packa', ['deska', 'klavesnice']), P('kDisp', 'kabel', ['Kabel displeje', 'Display cable'], 'packa', ['deska', 'displej']),
    P('kJack', 'kabel', ['Kabel napájení', 'Power jack cable'], 'packa', ['deska', 'jack'], { bod: 1 }), S('sJ1', 'jack', 'ph0'), P('jack', 'dil', KAT.jack, 'ruka', [], { kat: 'jack', bod: 1 }),
    ...srouby('sH', 4, 'displej', 'ph0'), P('displej', 'dil', KAT.displej, 'ruka', [], { kat: 'displej' }),
    P('pojistka', 'pajene', KAT.pojistka, 'pajka', ['deska'], { kat: 'pojistka', bod: 1 }), ...srouby('sD', 4, 'deska', 'ph0'), P('deska', 'dil', KAT.deska, 'ruka', [], { kat: 'deska', esd: 1, kryje: ['klavesnice'] }),
    P('klavesnice', 'dil', KAT.klavesnice, 'packa', [], { kat: 'klavesnice' })
  ],
  kon: [
    P('snura', 'kabel', ['Napájecí šňůra', 'Power cord'], 'ruka', ['zdroj'], { vnejsi: 1 }), ...srouby('sKr', 4, 'kryt', 'ph2', { vnejsi: 1 }), P('kryt', 'dil', ['Horní kryt', 'Top cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('kVent', 'kabel', ['Kabel ventilátoru', 'Fan cable'], 'packa', ['deska', 'ventilator']), ...srouby('sVe', 3, 'ventilator', 'ph2'), P('ventilator', 'dil', KAT.ventK, 'ruka', [], { kat: 'ventK' }),
    P('kZdr', 'kabel', ['Napájení desky', 'Board power cable'], 'ruka', ['deska', 'zdroj'], { bod: 1 }), ...srouby('sZd', 2, 'zdroj', 'ph2'), P('zdroj', 'dil', KAT.zdrojK, 'ruka', [], { kat: 'zdrojK' }),
    P('kMech', 'kabel', ['Kabel mechaniky', 'Disc drive cable'], 'packa', ['deska', 'mechanika']), ...srouby('sMe', 2, 'mechanika', 'ph0'), P('mechanika', 'dil', KAT.mech, 'ruka', [], { kat: 'mech' }),
    S('sS1', 'disk', 'ph0'), P('disk', 'dil', KAT.m2, 'ruka', ['deska'], { kat: 'm2', esd: 1 }),
    ...srouby('sC', 4, 'chladic', 'ph2'), P('chladic', 'dil', ['Blok chlazení', 'Cooling block'], 'ruka', ['deska'], {}),
    P('hdmi', 'pajene', KAT.hdmi, 'pajka', ['deska'], { kat: 'hdmi', bod: 1 }), P('pojistka', 'pajene', KAT.pojistka, 'pajka', ['deska'], { kat: 'pojistka', bod: 1 }),
    ...srouby('sD', 4, 'deska', 'ph2'), P('deska', 'dil', KAT.deska, 'ruka', [], { kat: 'deska', esd: 1 })
  ]
};
const PRV = {};
for (const [typ, prvky] of Object.entries(SCHEMA)) {
  const m = PRV[typ] = Object.fromEntries(prvky.map(p => [p.id, p]));
  for (const p of prvky) { if (p.kryje === '*') p.kryje = prvky.filter(x => x !== p && !p.krome?.includes(x.id) && !x.na.includes(p.id) && !p.na.includes(x.id) && !x.vnejsi).map(x => x.id); p.pred = prvky.filter(x => x !== p && x.na.includes(p.id)).map(x => x.id); }
  for (const p of prvky) for (const k of p.kryje) m[k].pred.push(p.id);
  // Drobnosti připevněné na desce cestují s ní
  m.deska.nese = ['cmos', 'kond', 'pojistka', 'hdmi'].filter(x => m[x]); m.deska.pred = m.deska.pred.filter(x => !m.deska.nese.includes(x));
}
const prv = (z, id) => PRV[z.typ][id];
// Prvky bez vlastní položky v katalogu (šrouby, kabely) mají jen `in`.
const je = (z, id) => !!z.prvky[id]?.in, zdravy = (z, id) => je(z, id) && z.prvky[id].stav === 'ok', dil = (z, id) => DILY[z.prvky[id]?.dil];
const koliduje = (z, id) => prv(z, id).pred.filter(x => je(z, x));       // co musí nejdřív ven
const chybiPod = (z, id) => prv(z, id).na.filter(x => !je(z, x));        // co musí nejdřív dovnitř

// ---------- Vznik zařízení ----------
function noveZarizeni(typ, dily, modelId) {
  const z = { typ, model: modelId, prvky: {}, prach: 0, koroze: 0, sw: 'ok', pasta: 'dobra', lep: true, spina: false, bat: 70, zkouseno: null, zmen: 0 };
  for (const p of SCHEMA[typ]) z.prvky[p.id] = p.kat ? { in: !!dily[p.id], stav: 'ok', dil: dily[p.id] || null } : { in: true };
  for (const p of SCHEMA[typ]) if (p.kat && !dily[p.id]) for (const x of SCHEMA[typ]) if (x.na.includes(p.id)) z.prvky[x.id].in = false;
  if (typ === 'pc') z.skrin = dily.skrin;
  return z;
}
function nahodnePC(uroven = 1) {
  const nova = R.n() < .35 + uroven * .05, patice = nova ? 'K7' : 'Z4', hry = R.n() < .55, k = (kat, f = () => true) => Object.values(DILY).filter(d => d.kat === kat && f(d));
  const cpu = vyber(k('cpu', d => d.patice === patice)), deska = vyber(k('deska', d => d.patice === patice)), gpu = vyber(k('gpu', d => hry ? d.vykon > 40 && d.vykon < 120 : d.vykon < 70)), ram = vyber(k('ram', d => d.ddr === deska.ddr));
  const skrin = vyber(k('skrin', d => d.maxGpu >= gpu.delka && (cpu.tdp <= 160 || d.maxChladic >= 1.6) && (d.format === 'ATX' || deska.format === 'mATX'))), chladic = vyber(k('chladic', d => d.odvod >= cpu.tdp && d.vyska <= skrin.maxChladic));
  const w = (cpu.tdp + gpu.tdp) * 1.35 + 60, zdroj = k('zdroj', d => d.w >= w).sort((a, b) => a.cena - b.cena)[0];
  return noveZarizeni('pc', { cpu: cpu.id, deska: deska.id, gpu: gpu.id, ram1: ram.id, ram2: ram.id, chladic: chladic.id, disk: vyber(k('disk')).id, zdroj: zdroj.id, ventZ: 'vent-1', ventP: vyber(['vent-1', 'vent-2']), cmos: 'cmos-1', kond: 'kond-1', skrin: skrin.id });
}
const nahodnyMobil = (m = vyber(MODELY.tel)) => noveZarizeni('tel', Object.fromEntries([...Object.keys(CENY.tel).map(k => [k, `${m.id}-${k}-${k === 'deska' ? 3 : 3}`]), ['pojistka', 'pojistka-1']]), m.id);
const nahodnyNotebook = (m = vyber(MODELY.ntb)) => noveZarizeni('ntb', Object.fromEntries([...Object.keys(CENY.ntb).map(k => [k, `${m.id}-${k}-3`]), ['pojistka', 'pojistka-1'], ['ram1', vyber(['sodimm-1', 'sodimm-2'])], ['disk', vyber(['m2-1', 'm2-2'])]]), m.id);
const nahodnaKonzole = (m = vyber(MODELY.kon)) => noveZarizeni('kon', { ventilator: `${m.id}-ventK-3`, zdroj: `${m.id}-zdrojK-3`, mechanika: `${m.id}-mech-3`, deska: `${m.id}-deska-3`, pojistka: 'pojistka-1', hdmi: 'hdmi-1', disk: 'm2-2' }, m.id);
const nove = (typ, u) => typ === 'tel' ? nahodnyMobil(vyber(MODELY.tel.filter(m => !m.tablet || u >= 3))) : typ === 'kon' ? nahodnaKonzole() : typ === 'pc' ? nahodnePC(u) : nahodnyNotebook();
const nazevZ = z => z.typ === 'pc' ? (z.stavba ? ['Nový počítač na zakázku', 'Custom-built PC'] : [`Počítač ${dil(z, 'cpu')?.n ?? ''}`, `PC, ${dil(z, 'cpu')?.n ?? ''}`]) : model(z.model).n;

// ---------- Závady ----------
const vada = (id, stav) => z => { z.prvky[id].stav = stav; };
const Z = (id, typ, vaha, lvl, op, uprav, rada, rec) => ({ id, typ, vaha, lvl, op, uprav, rada, rec });
const ZAVADY = [
  Z('ramVolna', 'pc', 3, 1, ['zapojeni'], z => { z.prvky[vyber(['ram1', 'ram2'])].volny = true; }, ['Pípá? Vyndej obě paměti a zase je pořádně zacvakni.', 'Beeping? Take both memory sticks out and click them back in firmly.'],
    [['Stěhovali jsme se a od té doby jenom pípá a obrazovka je černá.', 'We moved house and since then it only beeps and the screen is black.'], ['Spadla na něj taška. Teď dlouze pípá a nic neukáže.', 'A bag fell on it. Now it gives long beeps and shows nothing.']]),
  Z('zdrojMrtvy', 'pc', 3, 1, ['vymena:zdroj'], vada('zdroj', 'mrtvy'), ['Vůbec nic? Otevři skříň, nech šňůru zapojenou a změř 24pinový konektor.', 'Completely dead? Open the case, leave the cord in and measure the 24-pin connector.'],
    [['Byla bouřka a od té doby je úplně mrtvý. Ani světýlko.', 'There was a storm and it has been dead ever since. Not even a light.'], ['Prasklo to, trochu to zasmrdělo a teď nejde zapnout.', 'It popped, smelled a bit and now it will not turn on.']]),
  Z('prehrivani', 'pc', 3, 1, ['cisteni', 'pasta'], z => { z.prach = .95; z.pasta = 'stara'; }, ['Vypíná se po chvíli? Koukni na teploty. Prach vyfoukej a pod chladič dej novou pastu.', 'Shuts off after a while? Check temperatures. Blow out the dust and renew the paste under the cooler.'],
    [['Hučí jak vysavač a po chvíli sám zhasne.', 'It roars like a vacuum cleaner and shuts down after a while.'], ['Při hraní se po pár minutách vypne. Je starý, nikdy jsem ho nečistil{|a}.', 'It shuts off a few minutes into a game. It is old and I have never cleaned it.']]),
  Z('ramVadna', 'pc', 2, 1, ['vymena:ram'], z => { z.prvky[vyber(['ram1', 'ram2'])].stav = 'slaby'; }, ['Modrá obrazovka? Spusť diagnostiku, řekne, který slot hlásí chyby.', 'Blue screen? Run the diagnostics, it tells you which slot reports errors.'],
    [['Každou chvíli modrá obrazovka. Pokaždé u něčeho jiného.', 'Blue screens all the time. Different thing every time.'], ['Padají mi hry i prohlížeč a občas se sám restartuje.', 'Games and the browser crash and sometimes it restarts on its own.']]),
  Z('gpuArtefakty', 'pc', 2, 2, ['vymena:gpu'], vada('gpu', 'slaby'), ['Barevné čtverečky na obraze dělá umírající grafika.', 'Coloured squares on screen mean a dying graphics card.'],
    [['Na obrazovce mi skáčou barevné čtverečky.', 'Coloured squares are jumping around on the screen.'], ['Obraz je samý proužek a flek, monitor je ale nový.', 'The picture is all stripes and blotches, but the monitor is new.']]),
  Z('gpuMrtva', 'pc', 2, 2, ['vymena:gpu'], vada('gpu', 'mrtvy'), ['Jedno dlouhé a tři krátká pípnutí znamenají problém s grafikou.', 'One long and three short beeps mean a graphics problem.'],
    [['Ventilátory se točí, ale obraz žádný. A nějak divně pípne.', 'The fans spin but there is no picture. And it beeps oddly.']]),
  Z('gpuKabel', 'pc', 2, 1, ['zapojeni'], z => { z.prvky.kGpu.in = false; }, ['Koukni, jestli je do grafiky zapojené napájení.', 'Check whether the graphics card power cable is plugged in.'],
    [['Čistil{|a} jsem ho doma vysavačem a teď není obraz.', 'I vacuumed it at home and now there is no picture.']]),
  Z('diskMrtvy', 'pc', 3, 1, ['vymena:disk', 'software'], vada('disk', 'mrtvy'), ['Hlásí, že nenašel disk? Zkontroluj kabely, a když sedí, vyměň ho a nahraj systém.', 'No boot device? Check the cables, and if they are fine, replace the drive and install the system.'],
    [['Zapne se, ale místo Oken píše něco anglicky bílým písmem.', 'It turns on, but shows some white text instead of the desktop.'], ['Něco v něm cvakalo a teď nenajede.', 'Something was clicking inside and now it will not start.']]),
  Z('diskKabel', 'pc', 2, 1, ['zapojeni'], z => { z.prvky[vyber(['kData', 'kNap'])].in = false; }, ['Disk nenalezen? Podívej se nejdřív na jeho kabely.', 'Drive not found? Look at its cables first.'],
    [['Přidával{|a} jsem dovnitř světýlka a teď nenajede systém.', 'I added some lights inside and now the system will not start.']]),
  Z('zdrojSlaby', 'pc', 2, 2, ['vymena:zdroj'], vada('zdroj', 'slaby'), ['Vypíná se při zátěži a teploty jsou v pořádku? Změř zdroj, 12 V má být skutečně 12.', 'Shuts off under load with normal temperatures? Measure the PSU, 12 V should really be 12.'],
    [['Na ploše v pohodě, ale spustím hru a cvak, tma.', 'Fine on the desktop, but I start a game and click, darkness.']]),
  Z('chladicMrtvy', 'pc', 2, 2, ['vymena:chladic', 'pasta'], vada('chladic', 'mrtvy'), ['Chladič se netočí. Vyměň ho a nezapomeň na pastu.', 'The cooler is not spinning. Replace it and do not forget the paste.'],
    [['Najede, pak začne pípat a hned se vypne. Je horký jak kamna.', 'It starts, then beeps and dies at once. Hot as a stove.']]),
  Z('cmos', 'pc', 2, 1, ['vymena:cmos'], vada('cmos', 'mrtvy'), ['Špatné datum po každém zapnutí je vybitá knoflíková baterie. Je pod grafikou.', 'A wrong date on every start means a flat coin cell. It sits under the graphics card.'],
    [['Pokaždé, když ho zapnu, tvrdí, že je rok 2009.', 'Every time I turn it on, it claims it is 2009.'], ['Weby mi hlásí špatný certifikát a hodiny jdou úplně blbě.', 'Websites complain about certificates and the clock is all wrong.']]),
  Z('kond', 'pc', 1, 3, ['pajeni:kond'], vada('kond', 'mrtvy'), ['Zapne se na vteřinu a zhasne? Hledej na desce vyboulený kondenzátor a přepájej ho.', 'Starts for a second and dies? Look for a bulging capacitor on the board and re-solder it.'],
    [['Cukne sebou, zasvítí a hned zhasne. Pořád dokola.', 'It twitches, lights up and dies. Over and over.']]),
  Z('virus', 'pc', 2, 1, ['software'], z => { z.sw = 'virus'; }, ['Tady nic nerozebírej. Spusť zkoušku a oprav systém servisní flashkou.', 'No need to open this one. Run a test and fix the system with the service drive.'],
    [['Skáčou na mě okna, že jsem vyhrál{|a} auto. Asi jsem nevyhrál{|a}.', 'Pop-ups keep telling me I won a car. I probably did not.']]),
  Z('hlucny', 'pc', 2, 1, ['vymena:vent'], z => { z.prvky[vyber(['ventZ', 'ventP'])].stav = 'slaby'; }, ['Najdi ventilátor, který drhne. Při zkoušce s otevřenou bočnicí se točí trhaně.', 'Find the fan that grinds. With the side panel off, you can see it stutter during a test.'],
    [['Drnčí to jak traktor. Jinak funguje.', 'It rattles like a tractor. Works fine otherwise.']]),
  Z('panel', 'pc', 1, 2, ['zapojeni'], z => { z.prvky.kPanel.in = false; }, ['Zdroj dává správné napětí, a přesto nic? Zkontroluj kabílek od zapínacího tlačítka.', 'The PSU voltage is right but nothing happens? Check the little power button cable.'],
    [['Měnil{|a} jsem si doma ventilátor a teď tlačítko nic nedělá.', 'I swapped a fan at home and now the button does nothing.']]),

  Z('displej', 'tel', 4, 1, ['vymena:displej'], vada('displej', 'praskly'), ['Prasklý displej se jen vymění. Pozor na kabel, než ho zvedneš.', 'A cracked display just needs replacing. Mind the cable before lifting it.'],
    [['Spadl mi na dlažbu. Displejem dolů, samozřejmě.', 'I dropped it on the pavement. Screen first, of course.'], ['Sednul{|a} jsem si na něj.', 'I sat on it.']]),
  Z('baterieSlaba', 'tel', 4, 1, ['vymena:baterie'], vada('baterie', 'slaby'), ['Diagnostika ukáže zdraví baterie. Pod 80 % je čas na novou.', 'Diagnostics show battery health. Below 80 % it is time for a new one.'],
    [['Ráno sto procent, v deset vypnutý.', 'A hundred percent in the morning, dead by ten.'], ['Vypne se klidně na třiceti procentech.', 'It switches off even at thirty percent.']]),
  Z('baterieNafoukla', 'tel', 1, 2, ['vymena:baterie'], vada('baterie', 'nafoukly'), ['Displej se zvedá, protože pod ním roste baterie. Páčit jen plastem a opatrně.', 'The display lifts because the battery is swelling. Plastic tools only, gently.'],
    [['Nějak se mi rozlézá. Displej vepředu kouká ven.', 'It is coming apart. The display is sticking out.']]),
  Z('portSpina', 'tel', 3, 1, ['cisteni'], z => { z.spina = true; }, ['Než začneš rozebírat, foukni do nabíjecího konektoru vzduchem.', 'Before opening anything, blow some air into the charging port.'],
    [['Nabíjí se, jen když kabel držím v jednom úhlu.', 'It only charges when I hold the cable at one angle.'], ['Nosím ho v kapse u kalhot a přestal se nabíjet.', 'I keep it in my jeans pocket and it stopped charging.']]),
  Z('port', 'tel', 3, 2, ['vymena:port'], vada('port', 'mrtvy'), ['Konektor je čistý a pořád nenabíjí? Vyměň nabíjecí konektor pod reproduktorem.', 'The port is clean and still not charging? Replace the charging port under the speaker.'],
    [['Zakopl{|a} jsem o kabel a od té doby nenabíjí.', 'I tripped over the cable and it has not charged since.']]),
  Z('kamera', 'tel', 2, 1, ['vymena:kamera'], vada('kamera', 'mrtvy'), ['Místo fotky černo? Vyměň modul fotoaparátu.', 'Black instead of a photo? Replace the camera module.'],
    [['Foťák ukazuje jen černo a za týden jedu na dovolenou.', 'The camera shows only black and I am off on holiday next week.']]),
  Z('repro', 'tel', 2, 1, ['vymena:repro'], vada('repro', 'mrtvy'), ['Nezvoní a nehraje? Vyměň spodní reproduktor.', 'No ringtone, no music? Replace the bottom speaker.'],
    [['Vůbec neslyším zvonění. A kontroloval{|a} jsem hlasitost, fakt.', 'I cannot hear it ringing at all. And yes, I checked the volume.']]),
  Z('voda', 'tel', 2, 3, ['cisteni', 'vymena:baterie'], z => { z.koroze = 1; z.prvky.baterie.stav = 'mrtvy'; }, ['Po vodě je deska zelená od koroze. Vyčisti ji lihem a vyměň baterii.', 'Water leaves green corrosion on the board. Clean it with alcohol and replace the battery.'],
    [['Spadl mi do… no, do vody. Dal{|a} jsem ho na noc do rýže.', 'It fell into… well, water. I put it in rice overnight.']]),
  Z('pojistkaT', 'tel', 1, 3, ['pajeni:pojistka'], vada('pojistka', 'mrtvy'), ['Konektor i baterie jsou v pořádku, a nenabíjí? Změř pojistku na desce.', 'Port and battery are fine but it will not charge? Measure the fuse on the board.'],
    [['Nabíjel{|a} jsem ho levnou nabíječkou z tržnice a cvaklo to.', 'I used a cheap market charger and heard a click.']]),
  Z('swT', 'tel', 2, 1, ['software'], z => { z.sw = 'system'; }, ['Zasekl se při startu. Oprav systém kabelem, nemusíš nic otvírat.', 'It is stuck while starting. Fix the system over the cable, nothing to open.'],
    [['Aktualizoval se přes noc a teď ukazuje jen logo.', 'It updated overnight and now only shows the logo.']]),
  Z('kDispT', 'tel', 1, 2, ['zapojeni'], z => { z.prvky.kDisp.volny = true; }, ['Vibruje, ale nesvítí a sklo je celé? Uvnitř se nejspíš uvolnil konektor displeje.', 'It vibrates but stays dark and the glass is fine? The display connector probably came loose.'],
    [['Po pádu vibruje a zvoní, ale displej je černý. Sklo celé.', 'After a fall it vibrates and rings, but the screen is black. The glass is fine.']]),

  Z('teploN', 'ntb', 4, 1, ['cisteni', 'pasta'], z => { z.prach = .95; z.pasta = 'stara'; }, ['Přehřívá se. Vyfoukej ventilátor a pod chladič dej novou pastu.', 'It overheats. Blow out the fan and renew the paste under the heatsink.'],
    [['Dá se na něm smažit vajíčko a pak se vypne.', 'You could fry an egg on it, then it shuts off.'], ['Hučí, pálí do kolen a je hrozně pomalý.', 'It is loud, burns my lap and is awfully slow.']]),
  Z('baterieN', 'ntb', 3, 1, ['vymena:baterie'], vada('baterie', 'slaby'), ['Diagnostika ukáže zdraví baterie.', 'Diagnostics show the battery health.'],
    [['Bez nabíječky vydrží přesně čtyři minuty.', 'Without the charger it lasts exactly four minutes.']]),
  Z('klavN', 'ntb', 3, 2, ['vymena:klavesnice'], vada('klavesnice', 'mrtvy'), ['Klávesnice je až pod deskou. Bude to dlouhé rozebírání.', 'The keyboard sits under the board. This will be a long teardown.'],
    [['Vylil{|a} jsem na něj kafe. S mlékem. Klávesy píšou, co chtějí.', 'I spilled coffee on it. With milk. The keys type whatever they like.'], ['Přestalo fungovat E, R a mezerník. Zkus si takhle napsat referát.', 'E, R and the space bar stopped working. Try writing an essay like that.']]),
  Z('displejN', 'ntb', 3, 2, ['vymena:displej'], vada('displej', 'praskly'), ['Prasklý panel vyměň celý i s víkem.', 'Replace the cracked panel together with the lid.'],
    [['Zavřel{|a} jsem ho a uvnitř zůstala tužka.', 'I closed it with a pencil still inside.']]),
  Z('diskN', 'ntb', 2, 1, ['vymena:m2', 'software'], vada('disk', 'mrtvy'), ['Nenajde disk. Vyměň M.2 a nahraj systém.', 'It cannot find the drive. Replace the M.2 and install the system.'],
    [['Píše, že nemá co spustit. Dneska jsem s ním přitom nic nedělal{|a}.', 'It says there is nothing to boot. And I did nothing to it today.']]),
  Z('ramN', 'ntb', 2, 1, ['vymena:sodimm'], vada('ram1', 'slaby'), ['Modré obrazovky? Diagnostika prověří paměť.', 'Blue screens? The diagnostics will check the memory.'],
    [['Modrá obrazovka vždycky, když něco neuložím.', 'Blue screen every time I forget to save.']]),
  Z('jackN', 'ntb', 3, 2, ['vymena:jack'], vada('jack', 'mrtvy'), ['Změř napájecí konektor. Má na něm být 19 V.', 'Measure the power jack. There should be 19 V.'],
    [['Nenabíjí se. Konektor se viklá jak zub.', 'It will not charge. The jack wobbles like a loose tooth.']]),
  Z('ventN', 'ntb', 2, 2, ['vymena:ventilator'], vada('ventilator', 'mrtvy'), ['Je tichý a horký? Ventilátor stojí, vyměň ho.', 'Quiet and hot? The fan is dead, replace it.'],
    [['Najednou je úplně tichý. Super, ne? Jenže se vypíná.', 'It is suddenly dead quiet. Great, right? Except it keeps shutting down.']]),
  Z('pojistkaN', 'ntb', 1, 3, ['pajeni:pojistka'], vada('pojistka', 'mrtvy'), ['Na konektoru 19 V je, ale dál to nejde. Změř pojistku na desce.', 'The jack has 19 V but it goes no further. Measure the fuse on the board.'],
    [['Zapojil{|a} jsem do něj nabíječku od jiného notebooku. Už se nenabíjí.', 'I plugged in a charger from another laptop. It no longer charges.']]),
  Z('virusN', 'ntb', 2, 1, ['software'], z => { z.sw = 'virus'; }, ['Rozebírat netřeba, vyčisti systém.', 'No need to open it, just clean the system.'],
    [['Stáhl{|a} jsem si zadarmo Photoshop. Nebyl to Photoshop.', 'I downloaded a free Photoshop. It was not Photoshop.']]),

  Z('teploK', 'kon', 4, 1, ['cisteni', 'pasta'], z => { z.prach = .95; z.pasta = 'stara'; }, ['Konzole nasává prach jako vysavač. Vyfoukej ji a dej novou pastu pod blok chlazení.', 'Consoles suck in dust like a vacuum. Blow it out and renew the paste under the cooling block.'],
    [['Startuje jak letadlo a uprostřed zápasu se vypne.', 'It takes off like a plane and shuts down mid-match.'], ['Stojí za televizí v prachu a píše, že je moc horká.', 'It sits in the dust behind the TV and says it is too hot.']]),
  Z('hdmi', 'kon', 4, 1, ['pajeni:hdmi'], vada('hdmi', 'mrtvy'), ['Běží, ale televize nic nevidí? Změř konektor HDMI. Bude se pájet.', 'It runs but the TV sees nothing? Measure the HDMI port. This one needs soldering.'],
    [['Brácha zakopl o kabel a od té doby na televizi nic není.', 'My brother tripped over the cable and the TV has been blank since.'], ['Svítí, hučí, ale obraz nikde.', 'Lights on, fan on, but no picture anywhere.']]),
  Z('zdrojK', 'kon', 3, 1, ['vymena:zdrojK'], vada('zdroj', 'mrtvy'), ['Ani světýlko? Změř napájení desky, má tam být 12 V.', 'Not even a light? Measure the board power, it should be 12 V.'],
    [['Cvaklo to a je po ní. Nesvítí vůbec nic.', 'It clicked and died. No lights at all.']]),
  Z('ventK', 'kon', 2, 1, ['vymena:ventK'], vada('ventilator', 'mrtvy'), ['Tichá a horká konzole má mrtvý ventilátor.', 'A quiet, hot console has a dead fan.'],
    [['Je podezřele tichá a po pěti minutách zhasne.', 'It is suspiciously quiet and dies after five minutes.']]),
  Z('mech', 'kon', 2, 1, ['vymena:mech'], vada('mechanika', 'mrtvy'), ['Nebere disky? Diagnostika potvrdí mechaniku.', 'Not reading discs? The diagnostics will confirm the drive.'],
    [['Sežrala mi disk a už ho nevrátila.', 'It ate my disc and never gave it back.'], ['Hry z internetu jedou, ale disky vůbec nečte.', 'Downloaded games work, but it will not read any discs.']]),
  Z('diskK', 'kon', 2, 1, ['vymena:m2', 'software'], vada('disk', 'mrtvy'), ['Nenajde úložiště. Vyměň M.2 a nahraj systém.', 'It cannot find its storage. Replace the M.2 and install the system.'],
    [['Píše, že nemůže najít úložiště. Měl{|a} jsem tam sto hodin hraní!', 'It says it cannot find storage. I had a hundred hours on there!']]),
  Z('pojistkaK', 'kon', 1, 2, ['pajeni:pojistka'], vada('pojistka', 'mrtvy'), ['Zdroj dává 12 V, a přesto nic? Změř pojistku na desce.', 'The PSU gives 12 V but nothing happens? Measure the fuse on the board.'],
    [['Vypadly pojistky v celém baráku a konzole už nenaskočila.', 'The power went out in the whole house and the console never came back.']])
];
const zavada = id => ZAVADY.find(x => x.id === id);

// Práce, které jde nacenit: [název, cena práce]
const PRACE = {
  zapojeni: [['Zapojení a kontrola kabelů', 'Reseat and check cables'], 350], cisteni: [['Vyčištění', 'Cleaning'], 400], pasta: [['Nová teplovodivá pasta', 'New thermal paste'], 300], software: [['Oprava systému', 'System repair'], 500],
  'pajeni:kond': [['Pájení kondenzátoru', 'Capacitor soldering'], 900], 'pajeni:pojistka': [['Pájení pojistky', 'Fuse soldering'], 1100], 'pajeni:hdmi': [['Pájení konektoru HDMI', 'HDMI port soldering'], 1200]
};
const PRACE_KAT = { pc: ['zdroj', 'ram', 'gpu', 'disk', 'chladic', 'vent', 'cmos', 'cpu', 'deska'], tel: ['displej', 'baterie', 'port', 'kamera', 'repro', 'deska'], ntb: ['baterie', 'displej', 'klavesnice', 'm2', 'sodimm', 'ventilator', 'jack', 'deska'], kon: ['zdrojK', 'ventK', 'mech', 'm2', 'deska'] };
const CENA_PRACE = { zdrojK: 700, ventK: 600, mech: 750, zdroj: 550, ram: 250, gpu: 350, disk: 400, chladic: 450, vent: 250, cmos: 250, cpu: 500, deska: 1300, displej: 800, baterie: 600, port: 800, kamera: 650, repro: 550, klavesnice: 1300, m2: 400, sodimm: 300, ventilator: 550, jack: 700 };
const nabidkaPraci = typ => [...PRACE_KAT[typ].map(k => 'vymena:' + k), 'zapojeni', 'cisteni', ...(typ === 'tel' ? [] : ['pasta']), 'software', typ === 'pc' ? 'pajeni:kond' : 'pajeni:pojistka', ...(typ === 'kon' ? ['pajeni:hdmi'] : [])];
function prace(z, op) {
  if (PRACE[op]) return { n: PRACE[op][0], prace: PRACE[op][1], dily: op === 'pajeni:hdmi' ? 190 : op.startsWith('pajeni') ? 35 : 0 };
  const kat = op.split(':')[1], id = SCHEMA[z.typ].find(p => p.kat === kat).id, d = dil(z, id) || kompatibilni(z, id)[0];
  return { n: [`Výměna: ${KAT[kat][0][0].toLowerCase() + KAT[kat][0].slice(1)}`, `Replace: ${KAT[kat][1][0] === 'C' && KAT[kat][1].startsWith('CPU') || KAT[kat][1].startsWith('BIOS') ? KAT[kat][1] : KAT[kat][1].toLowerCase()}`], prace: CENA_PRACE[kat], dily: standard(z, id)?.cena ?? d.cena };
}
// Díly, které se do zařízení hodí místo daného prvku
function kompatibilni(z, id) {
  const kat = prv(z, id).kat, ted = dil(z, id), deska = z.typ === 'pc' ? dil(z, 'deska') : null, skrin = DILY[z.skrin];
  return Object.values(DILY).filter(d => d.kat === kat && (!d.model || d.model === z.model) && (kat !== 'cpu' || !deska || d.patice === deska.patice) && (kat !== 'ram' || !deska || d.ddr === deska.ddr)
    && (kat !== 'deska' || z.typ !== 'pc' || (!ted || d.patice === ted.patice) && (skrin.format === 'ATX' || d.format === 'mATX')) && (kat !== 'gpu' || d.delka <= skrin.maxGpu) && (kat !== 'chladic' || d.vyska <= skrin.maxChladic && d.odvod >= (dil(z, 'cpu')?.tdp ?? 0))
    && (kat !== 'zdroj' || d.w >= potrebaW(z))).sort((a, b) => a.cena - b.cena);
}
const potrebaW = z => Math.round(((dil(z, 'cpu')?.tdp ?? 65) + (dil(z, 'gpu')?.tdp ?? 0)) * 1.35 + 60);
// Rozumná náhrada: stejný díl, nebo nejbližší cenou
const standard = (z, id) => { const k = kompatibilni(z, id), ted = dil(z, id); if (ted?.model) return k.find(d => d.q === 2) || k[0]; return k.find(d => d.id === ted?.id) || k[0]; };

// ---------- Rozbíjení a oprava ----------
function vyjmi(z, id) { const e = z.prvky[id]; e.in = false; z.zmen++; if (prv(z, id).druh === 'dil' || prv(z, id).druh === 'kabel') e.volny = false; if (id === 'chladic' && z.typ !== 'tel' && z.pasta !== 'zadna') z.pasta = 'stara'; if (id === 'zaves') z.lep = false; }
function vloz(z, id) { const e = z.prvky[id]; e.in = true; e.volny = false; z.zmen++; if (prv(z, id).druh === 'lepidlo') z.lep = true; }
function vymen(z, id, dilId) { const e = z.prvky[id]; e.dil = dilId; e.stav = 'ok'; e.novy = true; z.zmen++; if (id === 'disk') z.sw = 'system'; if (id === 'cpu') z.pasta = 'zadna'; if (id === 'deska') { z.koroze = 0; for (const x of prv(z, id).nese) Object.assign(z.prvky[x], { in: true, stav: 'ok', dil: z.prvky[x].dil || x + '-1' }); } }

// Co hrozí, když to hráč udělá. Vrací [varování, co se rozbije].
const sit230 = z => z.typ === 'pc' || z.typ === 'kon';
function nebezpeci(z, id, nastroj, o = {}) {
  const p = prv(z, id);
  if (sit230(z) && je(z, 'snura') && !p.vnejsi && !(p.id === 'snura')) return { v: ['Zařízení je pořád v zásuvce. Můžeš zkratovat desku. Nejdřív odpoj šňůru.', 'The device is still plugged in. You could short the board. Unplug the cord first.'], dil: 'deska' };
  if (!sit230(z) && je(z, 'kBat') && je(z, 'baterie') && z.prvky.baterie.stav !== 'mrtvy' && id !== 'kBat' && (p.druh === 'kabel' || p.druh === 'pajene' || p.esd)) return { v: ['Baterie je pořád připojená. Hrozí zkrat na desce. Nejdřív odpoj konektor baterie.', 'The battery is still connected. You could short the board. Disconnect the battery first.'], dil: 'deska' };
  if (id === 'displej' && z.typ === 'tel' && je(z, 'kDisp')) return { v: ['Displej ještě drží na kabelu. Když ho zvedneš, kabel utrhneš.', 'The display still hangs on its cable. Lift it and the cable tears.'], dil: 'displej' };
  if (id === 'baterie' && z.typ === 'tel' && nastroj === 'pinzeta') return { v: ['Kovem do baterie? Může se propíchnout a začít hořet. Vezmi plastovou páčku.', 'Metal on a battery? It can puncture and catch fire. Use the plastic spudger.'], dil: 'baterie' };
  if (p.esd && !o.esd) return { v: ['Nemáš antistatický náramek. Statická elektřina může díl zničit.', 'You are not wearing the wrist strap. Static can kill this part.'], dil: id, sance: .5 };
  return null;
}

// ---------- Zkouška ----------
// Vrací, co zařízení udělá: obraz, pípání, za kolik sekund zhasne, teplotu a jak daleko se dostalo.
function teplota(z) {
  const cpu = dil(z, 'cpu'), ch = dil(z, 'chladic');
  if (z.typ === 'tel') return z.prvky.baterie.stav === 'nafoukly' ? 46 : 33;
  let c = z.typ === 'kon' ? 64 : z.typ === 'pc' ? 40 + 30 * Math.min(1.3, (cpu?.tdp ?? 65) / (ch?.odvod ?? 60)) : 66;
  c += { dobra: 0, malo: 18, moc: 8, stara: 20, zadna: 40 }[z.pasta] + z.prach * 34;
  if (!je(z, 'chladic')) c += 90;
  if (z.typ === 'pc' && (!je(z, 'kChlad') || z.prvky.chladic.stav !== 'ok')) c += 55;
  if (z.typ !== 'pc' && (!je(z, 'kVent') || !zdravy(z, 'ventilator'))) c += 38;
  if (z.typ === 'pc') c += (zdravy(z, 'ventZ') ? 0 : 3) + (zdravy(z, 'ventP') ? 0 : 3);
  return Math.round(Math.min(c, 160));
}
const nabiji = z => z.typ === 'tel' ? zdravy(z, 'port') && je(z, 'kPort') && !z.prvky.kPort.volny && !z.spina && z.koroze < .3 && zdravy(z, 'pojistka') && zdravy(z, 'deska') : zdravy(z, 'jack') && je(z, 'kJack') && zdravy(z, 'pojistka') && zdravy(z, 'deska');
const sedi = (z, id) => je(z, id) && !z.prvky[id].volny;
function zapni(z) {
  const r = { obraz: 'nic', pip: '', zhasne: 0, teplota: teplota(z), toci: false, dosel: 0, hluk: false };   // dosel: 0 nic, 1 proud, 2 BIOS, 3 systém
  const st = id => z.prvky[id].stav;
  if (z.typ === 'pc') {
    if (!je(z, 'snura') || !je(z, 'zdroj') || st('zdroj') === 'mrtvy' || !je(z, 'k24') || !zdravy(z, 'deska') || !je(z, 'kPanel')) return r;
    r.toci = true; r.dosel = 1; r.hluk = ['ventZ', 'ventP'].some(v => je(z, v) && st(v) !== 'ok') || z.prach > .6 || r.teplota > 95;
    if (!zdravy(z, 'kond')) return { ...r, zhasne: 1.2 };
    if (!zdravy(z, 'cpu') || !je(z, 'paka') || !je(z, 'k8')) return r;
    if (r.teplota > 135) return { ...r, zhasne: 2 };
    const ram = ['ram1', 'ram2'].filter(x => je(z, x)); if (!ram.length || ram.some(x => z.prvky[x].volny || st(x) === 'mrtvy')) return { ...r, pip: '---' };
    if (!sedi(z, 'gpu') || st('gpu') === 'mrtvy' || !je(z, 'kGpu')) return { ...r, pip: '-...' };
    r.dosel = 2; r.artefakty = st('gpu') === 'slaby';
    if (r.teplota >= 112) return { ...r, obraz: 'bios', zhasne: 4, prehrati: true };
    if (st('cmos') !== 'ok' || !je(z, 'cmos')) r.cmos = true;
    if (!je(z, 'disk') || st('disk') === 'mrtvy' || !je(z, 'kData') || !je(z, 'kNap')) return { ...r, obraz: 'bezdisku' };
    if (z.sw === 'system') return { ...r, obraz: 'bezsystemu' };
    if (ram.some(x => st(x) === 'slaby')) return { ...r, obraz: 'modra' };
    r.dosel = 3; r.obraz = z.sw === 'virus' ? 'virus' : 'plocha';
    if (r.teplota >= 98) return { ...r, zhasne: 8, prehrati: true };
    if (st('zdroj') === 'slaby' || (dil(z, 'zdroj')?.w ?? 0) < potrebaW(z) - 60) return { ...r, zhasne: 7 };
    return r;
  }
  if (z.typ === 'kon') {
    if (!je(z, 'snura') || !zdravy(z, 'zdroj') || !je(z, 'kZdr') || !zdravy(z, 'deska') || !zdravy(z, 'pojistka')) return r;
    r.toci = true; r.dosel = 1; r.hluk = z.prach > .6; if (r.teplota > 135) return { ...r, zhasne: 2 };
    if (!zdravy(z, 'hdmi')) return r; r.dosel = 2;
    if (!sedi(z, 'disk') || st('disk') === 'mrtvy') return { ...r, obraz: 'bezdisku' }; if (z.sw !== 'ok') return { ...r, obraz: 'bezsystemu' };
    r.dosel = 3; r.obraz = 'plocha'; if (r.teplota >= 98) { r.zhasne = 8; r.prehrati = true; } return r;
  }
  if (z.typ === 'tel') {
    const b = st('baterie'), proud = je(z, 'baterie') && sedi(z, 'kBat') && (b === 'ok' || b === 'slaby' || b === 'nafoukly');
    if (!proud || !zdravy(z, 'deska') || z.koroze > .3) return r;
    r.dosel = 1; r.vibruje = true;
    if (!je(z, 'displej') || !sedi(z, 'kDisp') || st('displej') === 'mrtvy') return r;
    r.dosel = 2; r.praskly = st('displej') === 'praskly';
    if (z.sw === 'system') return { ...r, obraz: 'logo' };
    return { ...r, dosel: 3, obraz: 'domu', zhasne: b === 'slaby' ? 9 : 0, slaba: b !== 'ok' };
  }
  const bat = je(z, 'baterie') && je(z, 'kBat') && st('baterie') !== 'mrtvy';
  if (!zdravy(z, 'deska') || !(bat && z.bat > 0 || nabiji(z))) return r;
  r.toci = true; r.dosel = 1; r.hluk = z.prach > .6;
  if (r.teplota > 135) return { ...r, zhasne: 2 };
  if (!je(z, 'displej') || !sedi(z, 'kDisp')) return r;
  r.praskly = st('displej') !== 'ok';
  if (!sedi(z, 'ram1') || st('ram1') === 'mrtvy') return { ...r, pip: '---' };
  r.dosel = 2;
  if (!sedi(z, 'disk') || st('disk') === 'mrtvy') return { ...r, obraz: 'bezdisku' };
  if (z.sw === 'system') return { ...r, obraz: 'bezsystemu' };
  if (st('ram1') === 'slaby') return { ...r, obraz: 'modra' };
  r.dosel = 3; r.obraz = z.sw === 'virus' ? 'virus' : 'plocha';
  if (r.teplota >= 98) { r.zhasne = 8; r.prehrati = true; }
  return r;
}
// Diagnostický program: řádky [název, hodnota, v pořádku?]
const OK = ['v pořádku', 'OK'], CH = ['chyba', 'error'];
function diagnostika(z) {
  const r = zapni(z), st = id => z.prvky[id].stav, a = [];
  if (r.dosel < 2) return null;
  if (z.typ !== 'tel') {
    a.push([['Teplota procesoru', 'CPU temperature'], r.teplota + ' °C', r.teplota < 85]);
    for (const x of z.typ === 'pc' ? ['ram1', 'ram2'] : z.typ === 'ntb' ? ['ram1'] : []) if (je(z, x)) a.push([prv(z, x).n, st(x) === 'ok' ? OK : ['chyby v paměti', 'memory errors'], st(x) === 'ok']);
    const disk = je(z, 'disk') && st('disk') !== 'mrtvy' && (z.typ !== 'pc' || je(z, 'kData') && je(z, 'kNap'));
    a.push([['Disk', 'Drive'], disk ? OK : ['nenalezen', 'not found'], disk], [['Systém', 'System'], z.sw === 'ok' ? OK : z.sw === 'virus' ? ['nalezen škodlivý program', 'malware found'] : ['chybí', 'missing'], z.sw === 'ok']);
  }
  if (z.typ === 'pc') {
    const v = napeti(z, 'k24'); a.push([['Zdroj, větev 12 V', 'PSU, 12 V rail'], v.t, v.ok], [['Grafika', 'Graphics'], st('gpu') === 'ok' ? OK : CH, st('gpu') === 'ok'], [['Baterie BIOSu', 'BIOS battery'], zdravy(z, 'cmos') ? '3,0 V' : '1,1 V', zdravy(z, 'cmos')]);
    for (const x of ['ventZ', 'ventP']) a.push([prv(z, x).n, zdravy(z, x) ? '900 ot/min' : je(z, x) ? ['kolísá', 'unstable'] : ['nepřipojen', 'missing'], zdravy(z, x)]);
  } else if (z.typ === 'kon') {
    a.push([KAT.mech, zdravy(z, 'mechanika') && je(z, 'kMech') ? OK : ['nečte disky', 'cannot read discs'], zdravy(z, 'mechanika') && je(z, 'kMech')], [KAT.ventK, zdravy(z, 'ventilator') && je(z, 'kVent') ? '1 800 ot/min' : '0 ot/min', zdravy(z, 'ventilator') && je(z, 'kVent')]);
  } else {
    const h = { ok: 100, slaby: 61, nafoukly: 48, mrtvy: 0 }[st('baterie')]; a.push([['Zdraví baterie', 'Battery health'], h + ' %', h >= 80], [['Nabíjení', 'Charging'], nabiji(z) ? OK : ['nenabíjí', 'not charging'], nabiji(z)]);
    if (z.typ === 'tel') a.push([KAT.kamera, zdravy(z, 'kamera') && je(z, 'kCam') ? OK : ['nenalezen', 'not found'], zdravy(z, 'kamera') && je(z, 'kCam')], [KAT.repro, zdravy(z, 'repro') ? OK : ['bez zvuku', 'no sound'], zdravy(z, 'repro')], [['Displej', 'Display'], st('displej') === 'ok' ? OK : ['prasklý', 'cracked'], st('displej') === 'ok'], [['Systém', 'System'], z.sw === 'ok' ? OK : CH, z.sw === 'ok']);
    else a.push([KAT.klavesnice, zdravy(z, 'klavesnice') && je(z, 'kKlav') ? OK : ['nereaguje', 'not responding'], zdravy(z, 'klavesnice') && je(z, 'kKlav')], [KAT.ventilator, zdravy(z, 'ventilator') && je(z, 'kVent') ? '3 100 ot/min' : '0 ot/min', zdravy(z, 'ventilator') && je(z, 'kVent')], [['Displej', 'Display'], st('displej') === 'ok' ? OK : ['prasklý', 'cracked'], st('displej') === 'ok']);
  }
  return a;
}
// Multimetr: {t: text na displeji, ok, c: co má být správně}
function napeti(z, id) {
  const p = prv(z, id), st = z.prvky[id].stav, V = (x, c, o = .05) => ({ t: x.toFixed(2).replace('.', JAZYK.j === 'cs' ? ',' : '.') + ' V', ok: Math.abs(x - c) <= c * o, c: `${c} V` }), NEMA = { t: '0,00 V', ok: false };
  if (!p?.bod) return null;
  if (z.typ === 'pc') {
    if (id === 'cmos') return V(st === 'ok' ? 3.02 : 1.12, 3);
    if (id === 'kond') return st === 'ok' ? { t: '992 µF', ok: true, c: '1000 µF' } : { t: '37 µF', ok: false, c: '1000 µF' };
    if (id === 'kPanel') return je(z, id) ? { t: '0,2 Ω', ok: true, c: '< 1 Ω' } : { t: 'OL', ok: false, c: '< 1 Ω' };
    if (!je(z, 'snura') || !je(z, 'zdroj')) return { ...NEMA, c: '12 V', bez: true };
    const s = z.prvky.zdroj.stav; return V(s === 'ok' ? 12.08 : s === 'slaby' ? 10.71 : 0, 12);
  }
  if (id === 'hdmi') return st === 'ok' ? { t: '0,3 Ω', ok: true, c: '< 1 Ω' } : { t: 'OL', ok: false, c: '< 1 Ω' };
  if (id === 'kZdr') return !je(z, 'snura') || !je(z, 'zdroj') ? { ...NEMA, c: '12 V', bez: true } : V(z.prvky.zdroj.stav === 'ok' ? 12.05 : 0, 12);
  if (id === 'pojistka') return st === 'ok' ? { t: '0,1 Ω', ok: true, c: '< 1 Ω' } : { t: 'OL', ok: false, c: '< 1 Ω' };
  const c = z.typ === 'tel' ? 3.85 : 11.4;
  if (id === 'baterie' || id === 'kBat') { const s = z.prvky.baterie.stav; return V(s === 'ok' ? c : s === 'mrtvy' ? .4 : c * .86, c); }
  if (id === 'kPort') return V(zdravy(z, 'port') && !z.spina ? 5.04 : .3, 5);
  return V(zdravy(z, 'jack') ? 19.2 : 0, 19);
}

// ---------- Co ještě není v pořádku ----------
// vážnost 2 = nefunguje, 1 = nedbalost
function nedostatky(z) {
  const a = [], N = (co, id, v, n) => a.push({ co, id, v, n });
  for (const p of SCHEMA[z.typ]) {
    const e = z.prvky[p.id];
    if (!e.in) { if (p.id === 'ram2' && z.jednaRam || p.id === 'kGpu' && z.bezGpu) continue; N('chybi', p.id, p.druh === 'sroub' || ['bok', 'krytK', 'kryt', 'ventZ', 'ventP'].includes(p.id) || p.druh === 'lepidlo' ? 1 : 2, [`Není na místě: ${t(p.n)}`, `Not in place: ${p.n[1]}`]); }
    else if (e.volny) N('volny', p.id, 2, [`Špatně sedí: ${t(p.n)}`, `Badly seated: ${p.n[1]}`]);
    if (p.kat && e.dil && e.stav !== 'ok') N('vadny', p.id, 2, [`Vadný díl: ${t(p.n)}`, `Faulty part: ${p.n[1]}`]);
  }
  if (z.typ !== 'tel' && z.pasta !== 'dobra') N('pasta', 'chladic', z.pasta === 'zadna' || z.pasta === 'malo' ? 2 : teplota(z) >= 90 ? 2 : 1, ['Teplovodivá pasta není v pořádku', 'Thermal paste is not right']);
  if (z.prach > .3) N('prach', 'chladic', teplota(z) >= 90 ? 2 : 1, ['Uvnitř je prach', 'Dusty inside']);
  if (z.koroze > .3) N('koroze', 'deska', 2, ['Na desce je koroze', 'Corrosion on the board']);
  if (z.spina) N('spina', 'port', 2, ['Nabíjecí konektor je ucpaný', 'The charging port is clogged']);
  if (z.sw !== 'ok') N('sw', 'disk', 2, ['Systém není v pořádku', 'The system is not right']);
  return a;
}
const vPoradku = z => !nedostatky(z).some(n => n.v === 2);

// ---------- Nápověda: další krok k cíli ----------
const krokVen = (z, id, videno = new Set()) => { if (videno.has(id)) return null; videno.add(id); for (const x of koliduje(z, id)) { const k = krokVen(z, x, videno); if (k) return k; } return { akce: 'ven', id }; };
function krokDovnitr(z) {
  const ven = SCHEMA[z.typ].filter(p => !je(z, p.id) && !(p.kat && !z.prvky[p.id].dil) && !(p.id === 'ram2' && z.jednaRam));
  const muze = []; for (const p of ven) if (!chybiPod(z, p.id).length && !koliduje(z, p.id).length && !ven.some(x => p.kryje.includes(x.id)) && !(p.id === 'chladic' && z.typ !== 'tel' && z.pasta !== 'dobra') && !(p.id === 'snura' && ven.length > 1)) muze.push(p.id);
  const id = muze.find(x => x !== 'kBat') || muze[0]; return id ? { akce: 'dovnitr', id } : null;   // baterie se zapojuje až nakonec
}
function dalsiKrok(z) {
  const n = nedostatky(z), f = (...co) => n.find(x => co.includes(x.co));
  const vnitrni = sit230(z) ? je(z, 'snura') : je(z, 'kBat') && je(z, 'baterie');
  const bezProudu = id => vnitrni && !prv(z, id).vnejsi && id !== 'kBat' && id !== 'snura' ? krokVen(z, sit230(z) ? 'snura' : 'kBat') : null;
  if (f('spina')) return { akce: 'foukni', id: 'port' };
  let x = f('volny'); if (x) return bezProudu(x.id) || krokVen(z, x.id);
  x = f('vadny'); if (x) { if (!je(z, x.id)) return { akce: 'vymen', id: x.id }; return bezProudu(x.id) || krokVen(z, x.id); }
  x = f('koroze'); if (x) { const k = koliduje(z, 'deska').filter(i => prv(z, i).druh === 'odklop' || i === 'krytK'); return bezProudu('deska') || (k.length ? krokVen(z, k[0]) : { akce: 'otri', id: 'deska' }); }
  const kryt = { pc: 'bok', tel: 'zaves', ntb: 'kryt', kon: 'kryt' }[z.typ];
  if (f('prach')) return je(z, kryt) ? krokVen(z, kryt) : { akce: 'foukni', id: 'chladic' };
  if (f('pasta')) { if (je(z, 'chladic')) return bezProudu('chladic') || krokVen(z, 'chladic'); if (z.pasta === 'dobra') return null; const cil = z.typ === 'pc' ? 'cpu' : 'deska'; if (je(z, cil) && (z.typ !== 'pc' || je(z, 'paka'))) return { akce: z.pasta === 'zadna' ? 'pasta' : 'otri', id: cil }; }
  x = n.find(x => x.co === 'chybi' && koliduje(z, x.id).length); if (x) return bezProudu(x.id) || krokVen(z, koliduje(z, x.id)[0]);   // chybějící kousek je pod krytem
  const d = krokDovnitr(z); if (d) return nebezpeci(z, d.id, '', { esd: true }) && bezProudu(d.id) || d;
  if (f('sw')) return { akce: 'software', id: null };
  return null;
}

// ---------- Stavba na zakázku ----------
const UCELY = {
  kancl: { n: ['kancelář a internet', 'office and web'], rec: [['Potřebuju tichý počítač na maily a tabulky. Žádné svítící nesmysly.', 'I need a quiet PC for mail and spreadsheets. No glowing nonsense.']], cpu: 45, gpu: 0, ram: 16, disk: 500, rozpocet: [12500, 15500] },
  hry: { n: ['hraní', 'gaming'], rec: [['Chci hrát nové hry a ať to netrhá. Postav mi něco pořádného.', 'I want to play new games without stutter. Build me something proper.']], cpu: 70, gpu: 64, ram: 32, disk: 1000, rozpocet: [22000, 26500] },
  strih: { n: ['střih videa', 'video editing'], rec: [['Stříhám videa a renderuju přes noc. Potřebuju silný procesor a hodně paměti.', 'I edit videos and render overnight. I need a strong CPU and lots of memory.']], cpu: 120, gpu: 64, ram: 32, disk: 2000, rozpocet: [35000, 41500] },
  max: { n: ['hraní na maximum', 'maxed-out gaming'], rec: [['Rozpočet mám velký a očekávání ještě větší. Chci nejrychlejší stroj v ulici.', 'My budget is big and my expectations are bigger. I want the fastest rig on the street.']], cpu: 120, gpu: 125, ram: 64, disk: 2000, rozpocet: [61000, 70000] }
};
const SESTAVA = ['skrin', 'deska', 'cpu', 'chladic', 'ram', 'gpu', 'disk', 'zdroj'];
function kontrolaSestavy(s) {      // s: {kat: id dílu}, vrací seznam problémů
  const d = k => DILY[s[k]], a = [], { skrin, deska, cpu, chladic, ram, gpu, zdroj } = Object.fromEntries(SESTAVA.map(k => [k, d(k)]));
  if (deska && cpu && deska.patice !== cpu.patice) a.push([`Procesor má patici ${cpu.patice}, deska ${deska.patice}.`, `The CPU uses socket ${cpu.patice}, the board ${deska.patice}.`]);
  if (deska && ram && deska.ddr !== ram.ddr) a.push([`Deska bere ${deska.ddr}, paměť je ${ram.ddr}.`, `The board takes ${deska.ddr}, the memory is ${ram.ddr}.`]);
  if (deska && skrin && skrin.format === 'mATX' && deska.format === 'ATX') a.push(['Deska ATX se do téhle malé skříně nevejde.', 'An ATX board does not fit this small case.']);
  if (gpu && skrin && gpu.delka > skrin.maxGpu) a.push(['Grafika je na tuhle skříň moc dlouhá.', 'The graphics card is too long for this case.']);
  if (chladic && skrin && chladic.vyska > skrin.maxChladic) a.push(['Chladič je na tuhle skříň moc vysoký.', 'The cooler is too tall for this case.']);
  if (chladic && cpu && chladic.odvod < cpu.tdp) a.push([`Chladič zvládne ${chladic.odvod} W, procesor topí ${cpu.tdp} W.`, `The cooler handles ${chladic.odvod} W, the CPU puts out ${cpu.tdp} W.`]);
  if (cpu && gpu && zdroj) { const w = Math.round((cpu.tdp + gpu.tdp) * 1.35 + 60); if (zdroj.w < w) a.push([`Zdroj má ${zdroj.w} W, sestava potřebuje aspoň ${w} W.`, `The PSU has ${zdroj.w} W, this build needs at least ${w} W.`]); }
  return a;
}
const DROBNE = ['vent-2', 'vent-2', 'cmos-1', 'kond-1'];
const cenaSestavy = s => SESTAVA.reduce((c, k) => c + (DILY[s[k]]?.cena ?? 0) * (k === 'ram' ? 2 : 1), 0) + 780;   // dva ventilátory
const vykonSestavy = s => { const c = DILY[s.cpu]?.vykon ?? 0, g = DILY[s.gpu]?.vykon ?? 0; return { hry: Math.round(Math.min(g, c * 1.15) * .85 + Math.max(g, c) * .15), prace: Math.round(c * .8 + (DILY[s.ram]?.gb ?? 0) * .6 + (DILY[s.disk]?.rychlost ?? 0) * 4) }; };
function splneni(s, u) { const ram = (DILY[s.ram]?.gb ?? 0) * 2; return [[KAT.cpu, DILY[s.cpu]?.vykon >= u.cpu], [KAT.gpu, DILY[s.gpu]?.vykon >= u.gpu], [['Paměť aspoň {x} GB', 'Memory at least {x} GB'], ram >= u.ram, { x: u.ram }], [['Disk aspoň {x} GB', 'Drive at least {x} GB'], (DILY[s.disk]?.gb ?? 0) >= u.disk, { x: u.disk }]]; }
function pcZeSestavy(s) {
  const z = noveZarizeni('pc', { cpu: s.cpu, deska: s.deska, gpu: s.gpu, ram1: s.ram, ram2: s.ram, chladic: s.chladic, disk: s.disk, zdroj: s.zdroj, ventZ: 'vent-2', ventP: 'vent-2', cmos: 'cmos-1', kond: 'kond-1', skrin: s.skrin });
  for (const p of SCHEMA.pc) if (!['cmos', 'kond', 'ventZ', 'ventP', 'sVz1', 'sVz2', 'sVp1', 'sVp2'].includes(p.id)) z.prvky[p.id].in = false;
  Object.assign(z, { pasta: 'zadna', sw: 'system', stavba: true }); z.prvky.deska.in = false; z.prvky.cmos.in = z.prvky.kond.in = true;
  return z;
}

// ---------- Zakázky ----------
let citac = 1;
function zakaznik(povaha = vyber(Object.keys(POVAHY))) {
  const zena = povaha === 'babicka' ? true : R.n() < .5, i = Math.floor(R.n() * JMENA.p.length);
  return { povaha, zena, jmeno: `${povaha === 'babicka' ? vyber(['Zdena', 'Věra', 'Hana']) : vyber(zena ? JMENA.z : JMENA.m)} ${zena ? JMENA.pz[i] : JMENA.p[i]}`, vzhled: Math.floor(R.n() * 1e6) };
}
function novaZakazka(S, vynut = {}) {
  const l = uroven(S), typy = ['pc', ...(l >= 2 ? ['tel'] : []), ...(l >= 3 ? ['ntb'] : []), ...(l >= 4 ? ['kon'] : [])];
  const typ = vynut.typ || (vynut.zavada && zavada(vynut.zavada).typ) || vyber(typy), k = zakaznik(vynut.povaha);
  if (typ === 'stavba') { const m = Object.keys(UCELY).filter(x => x !== 'max' || l >= 6).filter(x => x !== 'strih' || l >= 5), ucel = vynut.ucel || vyber(m), u = UCELY[ucel];
    return { id: citac++, typ, k, ucel, rec: vyber(u.rec), ahoj: vyber(POVAHY[k.povaha].ahoj.slice(0, 1)), rozpocet: Math.round(mezi(...u.rozpocet) / 100) * 100, stav: 'novy', den: S.den, termin: S.den + 4, zapis: [], z: null }; }
  const mozne = ZAVADY.filter(x => x.typ === typ && x.lvl <= Math.max(1, l - (typ === 'tel' ? 1 : typ === 'ntb' ? 2 : typ === 'kon' ? 3 : 0)) && !(S.posledni || []).includes(x.id)), seznam = mozne.length ? mozne : ZAVADY.filter(x => x.typ === typ && x.lvl === 1);
  let s = R.n() * seznam.reduce((a, x) => a + x.vaha, 0), f = seznam.find(x => (s -= x.vaha) < 0) || seznam[0]; if (vynut.zavada) f = zavada(vynut.zavada);
  const z = nove(typ, l); f.uprav(z); if (typ !== 'tel' && f.op[0] !== 'cisteni') z.prach = mezi(0, .3);
  S.posledni = [f.id, ...(S.posledni || [])].slice(0, 5);
  const fer = f.op.reduce((a, o) => { const p = prace(z, o); return a + p.prace + p.dily; }, 0);
  return { id: citac++, typ, k, zavada: f.id, z, rec: vyber(f.rec), ahoj: vyber(POVAHY[k.povaha].ahoj), rozpocet: Math.round(fer * mezi(1.05, 1.45) * POVAHY[k.povaha].k / 10) * 10, stav: 'novy', den: S.den, termin: S.den + 2, zapis: [], cena: 0, op: [], chyby: 0 };
}
// Odpověď na cenovou nabídku: ano / smlouva (navrhne svou cenu) / ne
function odpovedNaCenu(zk, cena, minimum) {
  const strop = Math.max(zk.rozpocet, minimum * 1.05);
  return cena <= strop ? { o: 'ano' } : cena <= strop * 1.3 && !zk.smlouval ? { o: 'smlouva', cena: Math.round(strop / 10) * 10 } : { o: 'ne' };
}
function hodnoceni(zk, S) {
  const n = nedostatky(zk.z), d = []; let h = 5;
  const drob = n.filter(x => x.v === 1), srouby = drob.filter(x => /^s[A-Z]/.test(x.id) && x.co === 'chybi').length, jine = drob.length - srouby;
  if (srouby) { h -= srouby > 3 ? 1 : .5; d.push([`Chybí šroubky: ${srouby}`, `Missing screws: ${srouby}`]); }
  for (const x of drob.filter(x => !/^s[A-Z]/.test(x.id))) d.push(x.n); if (jine) h -= jine > 2 ? 1.5 : .5 * jine;
  if (S.den > zk.termin) { h -= 1; d.push(['Pozdě hotovo', 'Finished late']); }
  if (zk.reklamace) { h -= 1; d.push(['Napoprvé to nefungovalo', 'It did not work the first time']); }
  const q = Object.values(zk.z.prvky).filter(e => e.novy && e.dil).map(e => DILY[e.dil].q); if (q.length && Math.min(...q) === 1) { h -= .5; d.push(['Levné díly', 'Cheap parts']); } else if (q.some(x => x === 3)) { h += .5; d.push(['Kvalitní díly', 'Quality parts']); }
  if (S.vyl.kavovar) h += .25;
  return { h: Math.round(omez(h, 1, 5) * 2) / 2, d };
}
const uroven = S => { let l = 1; while (S.xp >= XP(l + 1)) l++; return l; };
const XP = l => l <= 1 ? 0 : [0, 0, 60, 210, 440, 780, 1280, 1950, 2850][l] ?? 2850 + (l - 8) * 1100;
const kapacita = S => S.vyl.regal2 ? 8 : S.vyl.regal ? 5 : 3;
const povest = S => S.recenze.length ? S.recenze.reduce((a, r) => a + r.h, 0) / S.recenze.length : 0;
const najem = S => S.den < 3 ? 0 : 250 + uroven(S) * 90 + (S.vyl.brigadnik ? 450 : 0);

const novaHra = () => ({ v: 1, den: 1, cas: 540, penize: 4500, xp: 0, vyl: {}, sklad: { 'pasta': 4 }, objednavky: [], zakazky: [], recenze: [], reklamace: [], bazar: [], prodej: [], stat: { opraveno: 0, prijem: 0, postaveno: 0, prodano: 0 }, dnes: { prijem: 0, dily: 0, hotovo: 0 }, posledni: [], volna: false });

// ---------- Bazar ----------
function hodnotaZ(z) { return z.typ === 'pc' ? Math.round(Object.values(z.prvky).reduce((a, e) => a + (DILY[e.dil]?.cena ?? 0), DILY[z.skrin].cena) * .62) : model(z.model).cena; }
function nabidkaBazaru(S) {
  const l = uroven(S), typ = vyber(['pc', 'tel', ...(l >= 3 ? ['ntb'] : []), ...(l >= 4 ? ['kon'] : [])]), z = nove(typ, l), f = vyber(ZAVADY.filter(x => x.typ === typ)); f.uprav(z); if (typ !== 'tel') z.prach = Math.max(z.prach, mezi(.2, .8));
  const c = hodnotaZ(z); return { id: citac++, z, zavada: f.id, hodnota: c, cena: Math.round(c * mezi(.4, .6) / 50) * 50, rec: vyber(f.rec), kdo: zakaznik() };
}
// Pravděpodobnost, že se vystavený kus za den prodá
const sanceProdeje = (cena, hodnota, pov) => omez(1.55 - cena / hodnota * 1.15 + (pov - 3) * .08, .02, .95);

if (typeof module !== 'undefined') module.exports = { R, SCHEMA, PRV, prv, je, zdravy, dil, koliduje, chybiPod, noveZarizeni, nahodnePC, nahodnyMobil, nahodnyNotebook, nahodnaKonzole, sit230, nove, nazevZ, ZAVADY, zavada, prace, nabidkaPraci, kompatibilni, standard, potrebaW, vyjmi, vloz, vymen, nebezpeci, teplota, zapni, diagnostika, napeti, nedostatky, vPoradku, krokVen, krokDovnitr, dalsiKrok, UCELY, SESTAVA, kontrolaSestavy, cenaSestavy, vykonSestavy, splneni, pcZeSestavy, novaZakazka, odpovedNaCenu, hodnoceni, uroven, XP, kapacita, povest, najem, novaHra, hodnotaZ, nabidkaBazaru, sanceProdeje, nabiji };
