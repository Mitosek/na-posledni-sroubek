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
  ],
  dron: [
    P('baterie', 'dil', KAT.baterie, 'ruka', [], { kat: 'baterie', bod: 1, vnejsi: 1 }),
    ...[1, 2, 3, 4].flatMap(i => [P('vr' + i, 'dil', [`Vrtule ${i}`, `Propeller ${i}`], 'ruka', ['mot' + i], { kat: 'vrtule', vnejsi: 1, kryje: [`sM${i}a`, `sM${i}b`] }), S(`sM${i}a`, 'mot' + i, 'ph0', undefined, { vnejsi: 1 }), S(`sM${i}b`, 'mot' + i, 'ph0', undefined, { vnejsi: 1 }), P('mot' + i, 'dil', [`Motorek ${i}`, `Motor ${i}`], 'ruka', [], { kat: 'motor', vnejsi: 1 })]),
    ...srouby('sKr', 4, 'kryt', 'ph0', { vnejsi: 1 }), P('kryt', 'dil', ['Horní kryt dronu', 'Drone top cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('kGps', 'kabel', ['Kabel GPS', 'GPS cable'], 'packa', ['deska', 'gps']), P('gps', 'dil', KAT.gps, 'pinzeta', [], { kat: 'gps' }),
    P('kKam', 'kabel', ['Kabel kamery', 'Camera cable'], 'packa', ['deska', 'kamera']), ...srouby('sKa', 2, 'kamera', 'ph0'), P('kamera', 'dil', KAT.kamera, 'ruka', [], { kat: 'kamera' }),
    ...srouby('sD', 4, 'deska', 'ph0'), P('deska', 'dil', ['Řídicí deska', 'Flight controller'], 'ruka', [], { kat: 'deska', esd: 1 })
  ],
  hod: [
    P('pasek', 'dil', ['Řemínek', 'Strap'], 'ruka', [], { vnejsi: 1, kryje: ['sH1', 'sH2', 'sH3', 'sH4'] }), ...srouby('sH', 4, 'kryt', 'p2', { vnejsi: 1 }), P('kryt', 'dil', ['Zadní víčko', 'Back cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('kBat', 'kabel', ['Konektor baterie', 'Battery connector'], 'packa', ['deska', 'baterie'], { bod: 1 }), P('baterie', 'dil', KAT.baterie, 'packa', [], { kat: 'baterie', bod: 1, kryje: ['deska', 'sD1', 'sD2'] }),
    P('kSen', 'kabel', ['Kabel snímače tepu', 'Sensor cable'], 'packa', ['deska', 'senzor']), P('senzor', 'dil', KAT.senzor, 'pinzeta', [], { kat: 'senzor', kryje: ['baterie'] }),
    P('kDisp', 'kabel', ['Kabel displeje', 'Display cable'], 'packa', ['deska', 'displej']), S('sKo1', 'korunka', 'ph0'), P('korunka', 'dil', KAT.korunka, 'pinzeta', [], { kat: 'korunka' }),
    ...srouby('sD', 2, 'deska', 'ph0'), P('deska', 'dil', KAT.deska, 'packa', [], { kat: 'deska', esd: 1, kryje: ['displej'] }), P('displej', 'dil', KAT.displej, 'packa', [], { kat: 'displej' })
  ],
  tisk: [
    P('snura', 'kabel', ['Napájecí šňůra', 'Power cord'], 'ruka', [], { vnejsi: 1 }), P('viko', 'dil', ['Víko tiskárny', 'Printer lid'], 'ruka', [], { vnejsi: 1, kryje: ['toner', 'papir', 'pec', 'kPec', 'sPe1', 'sPe2', 'valecek', 'sVa1'] }),
    P('toner', 'dil', KAT.toner, 'ruka', [], { kat: 'toner', kryje: ['papir', 'valecek', 'sVa1'] }), P('papir', 'dil', ['Zaseknutý papír', 'Jammed paper'], 'pinzeta', [], { kat: 'cizi', cizi: 1, kryje: ['valecek', 'sVa1'] }),
    S('sVa1', 'valecek', 'ph2'), P('valecek', 'dil', KAT.valecek, 'ruka', [], { kat: 'valecek' }),
    P('kPec', 'kabel', ['Napájení zapékací jednotky', 'Fuser power cable'], 'ruka', ['pec', 'deska'], { bod: 1 }), ...srouby('sPe', 2, 'pec', 'ph2'), P('pec', 'dil', KAT.pec, 'ruka', [], { kat: 'pec' }),
    ...srouby('sKr', 2, 'kryt', 'ph2', { vnejsi: 1 }), P('kryt', 'dil', ['Kryt elektroniky', 'Electronics cover'], 'packa', [], { vnejsi: 1, kryje: ['deska', 'sD1', 'sD2', 'sD3', 'kPec'] }),
    ...srouby('sD', 3, 'deska', 'ph2'), P('deska', 'dil', KAT.deska, 'ruka', [], { kat: 'deska', esd: 1 })
  ],
  retro: [
    P('snura', 'kabel', ['Napájecí šňůra', 'Power cord'], 'ruka', [], { vnejsi: 1 }), P('ovladac', 'dil', KAT.ovladac, 'ruka', [], { kat: 'ovladac', vnejsi: 1 }), P('kazeta', 'dil', ['Herní kazeta', 'Game cartridge'], 'ruka', [], { vnejsi: 1, kryje: ['kryt', 'sKr1', 'sKr2', 'sKr3', 'sKr4'] }),
    ...srouby('sKr', 4, 'kryt', 'ph2', { vnejsi: 1 }), P('kryt', 'dil', ['Horní kryt', 'Top cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('kTr', 'kabel', ['Kabel napájení', 'Power cable'], 'ruka', ['deska', 'trafo'], { bod: 1 }), ...srouby('sTr', 2, 'trafo', 'ph2'), P('trafo', 'dil', KAT.trafo, 'ruka', [], { kat: 'trafo' }),
    ...srouby('sSl', 2, 'slot', 'ph0'), P('slot', 'dil', KAT.slot, 'ruka', ['deska'], { kat: 'slot' }), P('kond', 'pajene', KAT.kond, 'pajka', ['deska'], { kat: 'kond', bod: 1 }),
    ...srouby('sD', 4, 'deska', 'ph2'), P('deska', 'dil', KAT.deska, 'ruka', [], { kat: 'deska', esd: 1 })
  ],
  kava: [
    P('snura', 'kabel', ['Napájecí šňůra', 'Power cord'], 'ruka', [], { vnejsi: 1 }), P('nadrzka', 'dil', ['Nádržka na vodu', 'Water tank'], 'ruka', [], { vnejsi: 1 }), ...srouby('sKr', 4, 'kryt', 'ph2', { vnejsi: 1 }), P('kryt', 'dil', ['Kryt kávovaru', 'Machine cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('sparka', 'dil', KAT.sparka, 'ruka', [], { kat: 'sparka', kryje: ['tesneni'] }), P('tesneni', 'dil', KAT.tesneni, 'pinzeta', [], { kat: 'tesneni' }),
    P('kCer', 'kabel', ['Kabel čerpadla', 'Pump cable'], 'ruka', ['deska', 'cerpadlo'], { bod: 1 }), ...srouby('sCe', 2, 'cerpadlo', 'ph2'), P('cerpadlo', 'dil', KAT.cerpadlo, 'ruka', [], { kat: 'cerpadlo' }),
    P('kBoj', 'kabel', ['Kabel topného tělesa', 'Heater cable'], 'ruka', ['deska', 'bojler'], { bod: 1 }), ...srouby('sBj', 2, 'bojler', 'ph2'), P('bojler', 'dil', KAT.bojler, 'ruka', [], { kat: 'bojler' }),
    P('kMly', 'kabel', ['Kabel mlýnku', 'Grinder cable'], 'ruka', ['deska', 'mlynek']), ...srouby('sMl', 2, 'mlynek', 'ph2'), P('mlynek', 'dil', KAT.mlynek, 'ruka', [], { kat: 'mlynek' }),
    ...srouby('sD', 3, 'deska', 'ph2'), P('deska', 'dil', KAT.deska, 'ruka', [], { kat: 'deska', esd: 1 })
  ],
  vys: [
    P('nadoba', 'dil', ['Nádoba na prach', 'Dust bin'], 'ruka', [], { vnejsi: 1, kryje: ['filtr'] }), P('filtr', 'dil', KAT.filtr, 'ruka', [], { kat: 'filtr', vnejsi: 1 }), P('kartac', 'dil', KAT.kartac, 'ruka', [], { kat: 'kartac', vnejsi: 1 }), S('sBo1', 'bocni', 'ph2', undefined, { vnejsi: 1 }), P('bocni', 'dil', KAT.bocni, 'ruka', [], { kat: 'bocni', vnejsi: 1 }),
    ...srouby('sKr', 5, 'kryt', 'ph2', { vnejsi: 1 }), P('kryt', 'dil', ['Spodní kryt', 'Bottom cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('kBat', 'kabel', ['Konektor baterie', 'Battery connector'], 'packa', ['deska', 'baterie'], { bod: 1 }), P('baterie', 'dil', KAT.baterie, 'ruka', [], { kat: 'baterie', bod: 1 }),
    P('kSac', 'kabel', ['Kabel sacího motoru', 'Suction motor cable'], 'packa', ['deska', 'saci']), ...srouby('sSa', 2, 'saci', 'ph0'), P('saci', 'dil', KAT.saci, 'ruka', [], { kat: 'saci' }),
    ...srouby('sKl', 2, 'kolL', 'ph0'), P('kolL', 'dil', ['Levé kolečko', 'Left wheel'], 'ruka', [], { kat: 'kolecko' }), ...srouby('sKp', 2, 'kolP', 'ph0'), P('kolP', 'dil', ['Pravé kolečko', 'Right wheel'], 'ruka', [], { kat: 'kolecko' }),
    P('kLid', 'kabel', ['Kabel laserového senzoru', 'Laser sensor cable'], 'packa', ['deska', 'lidar']), ...srouby('sLi', 2, 'lidar', 'ph0'), P('lidar', 'dil', KAT.lidar, 'pinzeta', [], { kat: 'lidar' }),
    ...srouby('sD', 3, 'deska', 'ph0'), P('deska', 'dil', KAT.deska, 'ruka', [], { kat: 'deska', esd: 1 })
  ],
  tv: [
    P('snura', 'kabel', ['Napájecí šňůra', 'Power cord'], 'ruka', [], { vnejsi: 1 }), ...srouby('sKr', 8, 'kryt', 'ph2', { vnejsi: 1 }), P('kryt', 'dil', ['Zadní kryt televize', 'TV back cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('kNap', 'kabel', ['Napájení hlavní desky', 'Main board power'], 'ruka', ['deska', 'zdroj'], { bod: 1 }), P('kLed', 'kabel', ['Napájení podsvícení', 'Backlight power'], 'ruka', ['zdroj', 'led'], { bod: 1 }),
    ...srouby('sZd', 3, 'zdroj', 'ph2'), P('zdroj', 'dil', KAT.zdrojT, 'ruka', [], { kat: 'zdrojT', kryje: ['led'] }), P('kTco', 'kabel', ['Plochý kabel T-CON', 'T-CON ribbon cable'], 'packa', ['deska', 'tcon']), ...srouby('sTc', 2, 'tcon', 'ph0'), P('tcon', 'dil', KAT.tcon, 'pinzeta', [], { kat: 'tcon', esd: 1 }),
    P('kRep', 'kabel', ['Kabel reproduktorů', 'Speaker cable'], 'packa', ['deska', 'repro']), ...srouby('sRe', 2, 'repro', 'ph2'), P('repro', 'dil', ['Reproduktory', 'Speakers'], 'ruka', [], { kat: 'repro' }),
    ...srouby('sD', 4, 'deska', 'ph2'), P('deska', 'dil', KAT.deska, 'ruka', [], { kat: 'deska', esd: 1, kryje: ['led'] }), P('led', 'dil', KAT.ledT, 'packa', [], { kat: 'ledT' })
  ],
  auto: [
    P('kryt', 'dil', ['Kapota', 'Bonnet'], 'ruka', [], { vnejsi: 1, kryje: ['kBat', 'sBa1', 'sBa2', 'baterie', 'pojA', 'kAlt', 'sAl1', 'sAl2', 'alt', 'sD1', 'sD2', 'deska'] }), P('kBat', 'kabel', ['Minusový kabel baterie', 'Battery negative cable'], 'ruka', ['deska', 'baterie'], { bod: 1 }),
    ...srouby('sBa', 2, 'baterie', 'ph2'), P('baterie', 'dil', KAT.akuA, 'ruka', [], { kat: 'akuA', bod: 1 }), P('pojA', 'dil', KAT.pojA, 'pinzeta', [], { kat: 'pojA', bod: 1 }),
    P('kAlt', 'kabel', ['Kabel alternátoru', 'Alternator cable'], 'ruka', ['deska', 'alt'], { bod: 1 }), ...srouby('sAl', 2, 'alt', 'ph2'), P('alt', 'dil', KAT.alt, 'ruka', [], { kat: 'alt' }),
    P('zarL', 'dil', ['Levá žárovka světlometu', 'Left headlight bulb'], 'ruka', [], { kat: 'zarA', vnejsi: 1 }), P('zarP', 'dil', ['Pravá žárovka světlometu', 'Right headlight bulb'], 'ruka', [], { kat: 'zarA', vnejsi: 1 }),
    P('ramR', 'dil', ['Rámeček rádia', 'Radio trim'], 'packa', [], { vnejsi: 1, kryje: ['sRa1', 'sRa2', 'radio', 'kRad'] }), ...srouby('sRa', 2, 'radio', 'ph2'), P('kRad', 'kabel', ['Kabel rádia', 'Radio cable'], 'ruka', ['deska', 'radio'], { bod: 1 }), P('radio', 'dil', KAT.radio, 'ruka', [], { kat: 'radio' }),
    ...srouby('sBu', 2, 'budik', 'ph2', { vnejsi: 1 }), P('kBud', 'kabel', ['Kabel budíků', 'Cluster cable'], 'ruka', ['deska', 'budik']), P('budik', 'dil', KAT.budik, 'packa', [], { kat: 'budik' }),
    P('vicKl', 'dil', ['Víčko klíčku', 'Key fob cover'], 'packa', [], { vnejsi: 1, kryje: ['batKl'] }), P('batKl', 'dil', KAT.batKl, 'pinzeta', [], { kat: 'batKl', bod: 1, vnejsi: 1 }),
    ...srouby('sD', 2, 'deska', 'ph2'), P('deska', 'dil', ['Řídicí jednotka', 'Engine control unit'], 'ruka', [], { kat: 'deska', esd: 1 })
  ],
  kolo: [
    P('pneu', 'dil', KAT.pneu, 'packa', ['motor'], { kat: 'pneu', vnejsi: 1 }), ...srouby('sMo', 2, 'motor', 'ph2', { vnejsi: 1 }), P('motor', 'dil', KAT.motorK, 'ruka', [], { kat: 'motorK', vnejsi: 1 }), S('sBr1', 'brzda', 'ph2', undefined, { vnejsi: 1 }), P('brzda', 'dil', KAT.brzda, 'ruka', [], { kat: 'brzda', vnejsi: 1 }),
    S('sPl1', 'plyn', 'ph0', undefined, { vnejsi: 1 }), P('plyn', 'dil', KAT.plyn, 'ruka', [], { kat: 'plyn', vnejsi: 1 }), S('sSv1', 'svetlo', 'ph0', undefined, { vnejsi: 1 }), P('svetlo', 'dil', KAT.svetlo, 'ruka', [], { kat: 'svetlo', vnejsi: 1 }),
    ...srouby('sKr', 6, 'kryt', 'ph2', { vnejsi: 1 }), P('kryt', 'dil', ['Kryt podlážky', 'Deck cover'], 'packa', [], { kryje: '*', vnejsi: 1 }),
    P('kBat', 'kabel', ['Konektor baterie', 'Battery connector'], 'ruka', ['deska', 'baterie'], { bod: 1 }), P('baterie', 'dil', KAT.baterie, 'ruka', [], { kat: 'baterie', bod: 1 }), P('kMot', 'kabel', ['Kabel motoru', 'Motor cable'], 'ruka', ['deska', 'motor'], { bod: 1 }),
    P('kPort', 'kabel', ['Kabel nabíjení', 'Charging cable'], 'ruka', ['deska', 'port'], { bod: 1 }), S('sPo1', 'port', 'ph0'), P('port', 'dil', KAT.port, 'ruka', [], { kat: 'port' }),
    ...srouby('sD', 2, 'deska', 'ph2'), P('deska', 'dil', ['Řídicí jednotka', 'Controller'], 'ruka', [], { kat: 'deska', esd: 1 })
  ]
};
// Co se u čeho čistí ručně: [díl, nástroj, co to je, co z toho vypadne]
const CISTI = {
  retro: ['kazeta', 'hadrik', ['Čištění kontaktů', 'Cleaning the contacts'], ['Kontakty se lesknou jako nové.', 'The contacts shine like new.'], ['Kontakty kazety jsou špinavé', 'The cartridge contacts are dirty'], ['Nejdřív kazetu vytáhni, kontakty má zespodu.', 'Pull the cartridge out first, the contacts are at the bottom.'], ['Vyčisti kontakty kazety hadříkem s lihem.', 'Clean the cartridge contacts with the alcohol wipe.'], ['Kontakty kazety vyčištěné lihem', 'Cartridge contacts cleaned with alcohol']],
  kava: ['sparka', 'hadrik', ['Čištění spařovací jednotky', 'Cleaning the brew unit'], ['Zaschlá káva je pryč, voda zase projde.', 'The dried coffee is gone, water can pass again.'], ['Spařovací jednotka je zanesená kávou', 'The brew unit is clogged with coffee'], ['Nejdřív spařovací jednotku vyndej, uvnitř stroje se vyčistit nedá.', 'Take the brew unit out first, you cannot clean it inside the machine.'], ['Vyčisti spařovací jednotku hadříkem.', 'Clean the brew unit with the wipe.'], ['Spařovací jednotka vyčištěná', 'Brew unit cleaned']],
  vys: ['kartac', 'pinzeta', ['Vytahování vlasů', 'Pulling out hair'], ['Vlasy, nit a jedna gumička. Kartáč se zase točí.', 'Hair, thread and one hairband. The brush spins again.'], ['Hlavní kartáč je omotaný vlasy', 'The main brush is wrapped in hair'], ['Nejdřív kartáč vyndej, ať se k vlasům dostaneš.', 'Take the brush out first to get to the hair.'], ['Vytahej vlasy z kartáče pinzetou.', 'Pull the hair out of the brush with tweezers.'], ['Kartáč zbavený vlasů', 'Hair removed from the brush']]
};
// Čím se zařízení liší: má chladič s pastou, co ho otevře a čím se odpojí od proudu
const CHLAZENE = { pc: 1, ntb: 1, kon: 1 }, chlazene = z => !!CHLAZENE[z.typ], KRYT = { pc: 'bok', tel: 'zaves', ntb: 'kryt', kon: 'kryt', dron: 'kryt', hod: 'kryt', tisk: 'toner', retro: 'kryt', kava: 'kryt', vys: 'kryt', tv: 'kryt', kolo: 'kryt', auto: 'kryt' }, SIT = { pc: 1, kon: 1, tisk: 1, retro: 1, kava: 1, tv: 1 };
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
  const cpu = vyber(k('cpu', d => d.patice === patice)), deska = vyber(k('deska', d => d.patice === patice)), gpu = vyber(k('gpu', d => hry ? d.vykon > 40 && d.vykon < 120 : d.vykon < 70)), ram = vyber(k('ram', d => d.ddr === deska.ddr && !d.rgb));
  const skrin = vyber(k('skrin', d => d.maxGpu >= gpu.delka && (cpu.tdp <= 160 || d.maxChladic >= 1.6) && (d.format === 'ATX' || deska.format === 'mATX'))), chladic = vyber(k('chladic', d => !d.voda && d.odvod >= cpu.tdp && d.vyska <= skrin.maxChladic));
  const w = (cpu.tdp + gpu.tdp) * 1.35 + 60, zdroj = k('zdroj', d => d.w >= w).sort((a, b) => a.cena - b.cena)[0];
  return noveZarizeni('pc', { cpu: cpu.id, deska: deska.id, gpu: gpu.id, ram1: ram.id, ram2: ram.id, chladic: chladic.id, disk: vyber(k('disk')).id, zdroj: zdroj.id, ventZ: 'vent-1', ventP: vyber(['vent-1', 'vent-2']), cmos: 'cmos-1', kond: 'kond-1', skrin: skrin.id });
}
const nahodnyMobil = (m = vyber(MODELY.tel)) => noveZarizeni('tel', Object.fromEntries([...Object.keys(CENY.tel).map(k => [k, `${m.id}-${k}-${k === 'deska' ? 3 : 3}`]), ['pojistka', 'pojistka-1']]), m.id);
const nahodnyNotebook = (m = vyber(MODELY.ntb)) => noveZarizeni('ntb', Object.fromEntries([...Object.keys(CENY.ntb).map(k => [k, `${m.id}-${k}-3`]), ['pojistka', 'pojistka-1'], ['ram1', vyber(['sodimm-1', 'sodimm-2'])], ['disk', vyber(['m2-1', 'm2-2'])]]), m.id);
const nahodnaKonzole = (m = vyber(MODELY.kon)) => noveZarizeni('kon', { ventilator: `${m.id}-ventK-3`, zdroj: `${m.id}-zdrojK-3`, mechanika: `${m.id}-mech-3`, deska: `${m.id}-deska-3`, pojistka: 'pojistka-1', hdmi: 'hdmi-1', disk: 'm2-2' }, m.id);
const noveJine = (typ, m = vyber(MODELY[typ])) => noveZarizeni(typ, Object.fromEntries(SCHEMA[typ].filter(p => p.kat && !p.cizi).map(p => [p.id, p.kat === 'kond' ? 'kond-1' : `${m.id}-${p.kat}-3`])), m.id);
const kusZ = m => MODELY.tel.includes(m) ? nahodnyMobil(m) : MODELY.ntb.includes(m) ? nahodnyNotebook(m) : MODELY.kon.includes(m) ? nahodnaKonzole(m) : noveJine(Object.keys(MODELY).find(k => MODELY[k].includes(m)), m);
const nove = (typ, u) => NOVE[typ] ? noveJine(typ) : typ === 'tel' ? nahodnyMobil(vyber(MODELY.tel.filter(m => !m.tablet || u >= 3))) : typ === 'kon' ? nahodnaKonzole() : typ === 'pc' ? nahodnePC(u) : nahodnyNotebook();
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
    [['Vypadly pojistky v celém baráku a konzole už nenaskočila.', 'The power went out in the whole house and the console never came back.']]),

  Z('vrtule', 'dron', 4, 1, ['vymena:vrtule'], z => { z.prvky['vr' + vyber([1, 2, 3, 4])].stav = 'mrtvy'; }, ['Vibruje? Prohlédni si listy vrtulí, jedna bude ulomená.', 'Vibrating? Look at the propeller blades, one will be broken.'],
    [['Přistál{|a} jsem s ním do stromu. Od té doby se třese jak osika.', 'I landed it in a tree. It has been shaking like a leaf since.'], ['Pes ho chytil za letu. Dron, ne naopak.', 'The dog caught it mid-air.']]),
  Z('motorD', 'dron', 3, 1, ['vymena:motor'], z => { z.prvky['mot' + vyber([1, 2, 3, 4])].stav = 'mrtvy'; }, ['Jeden motorek stojí. Zkouška ukáže který, pod vrtulí má dva šroubky.', 'One motor is dead. The test shows which one, it has two screws under the propeller.'],
    [['Hned po startu se převrátí na záda a dělá brouka.', 'It flips on its back right after take-off and lies there like a beetle.'], ['Spadl do písku na hřišti a jedna vrtule se už netočí.', 'It fell into a sandpit and one propeller no longer spins.']]),
  Z('baterieD', 'dron', 3, 1, ['vymena:baterie'], vada('baterie', 'slaby'), ['Baterie se vysune zezadu. Změř ji, má mít 15,4 V.', 'The battery slides out of the back. Measure it, it should read 15.4 V.'],
    [['Vzlétne, zapípá a hned přistává. Doručit nestihne ani dopis.', 'It takes off, beeps and lands. It could not deliver a letter.']]),
  Z('gpsD', 'dron', 2, 2, ['vymena:gps'], vada('gps', 'mrtvy'), ['Nenajde družice? Modul GPS je pod horním krytem.', 'No satellites? The GPS module is under the top cover.'],
    [['Myslí si, že je v Brazílii, a snaží se vrátit domů.', 'It thinks it is in Brazil and keeps trying to fly home.']]),
  Z('kameraD', 'dron', 2, 2, ['vymena:kamera'], vada('kamera', 'mrtvy'), ['Kamera nedává obraz. Drží na dvou šroubcích a jednom kabelu.', 'No picture from the camera. It sits on two screws and one cable.'],
    [['Létá krásně, ale natočil{|a} jsem dvacet minut černé tmy.', 'It flies beautifully, but I filmed twenty minutes of pure black.']]),
  Z('kGpsD', 'dron', 1, 2, ['zapojeni'], z => { z.prvky.kGps.volny = true; }, ['Modul GPS je v pořádku, zkus znovu zapojit jeho kabel.', 'The GPS module is fine, try reseating its cable.'],
    [['Po tvrdém přistání přestal vědět, kde je.', 'After a hard landing it no longer knows where it is.']]),
  Z('swD', 'dron', 2, 1, ['software'], z => { z.sw = 'system'; }, ['Kontrolky blikají, ale aplikace ho nevidí. Oprav systém kabelem.', 'The lights blink but the app cannot see it. Repair the system over the cable.'],
    [['Přerušil{|a} jsem aktualizaci a teď jenom bliká.', 'I interrupted an update and now it only blinks.']]),

  Z('displejH', 'hod', 4, 1, ['vymena:displej'], vada('displej', 'praskly'), ['K displeji se jde zezadu: řemínek, víčko, baterie, deska.', 'You reach the display from the back: strap, cover, battery, board.'],
    [['Praštil{|a} jsem s nimi o futro. Futru nic není.', 'I hit the door frame with it. The door frame is fine.']]),
  Z('baterieH', 'hod', 4, 1, ['vymena:baterie'], vada('baterie', 'slaby'), ['Vydrží jen chvíli? Vyměň baterii, je pod snímačem tepu.', 'Dies quickly? Replace the battery, it sits under the heart rate sensor.'],
    [['Nabíjím je třikrát denně. To je častěji, než jím.', 'I charge it three times a day. That is more often than I eat.']]),
  Z('senzorH', 'hod', 3, 1, ['vymena:senzor'], vada('senzor', 'mrtvy'), ['Neměří tep? Snímač je hned pod zadním víčkem.', 'No pulse reading? The sensor is right under the back cover.'],
    [['Podle hodinek jsem už tři dny po smrti.', 'According to my watch I have been dead for three days.']]),
  Z('korunkaH', 'hod', 3, 1, ['vymena:korunka'], vada('korunka', 'mrtvy'), ['Zadřenou korunku drží zevnitř jeden šroubek.', 'The jammed crown is held by one screw from the inside.'],
    [['Kolečko na boku se zaseklo. Těsto na pizzu, neptejte se.', 'The little wheel is stuck. Pizza dough, do not ask.']]),
  Z('swH', 'hod', 2, 1, ['software'], z => { z.sw = 'system'; }, ['Zasekly se při startu, oprav systém. Rozebírat nemusíš.', 'Stuck while starting, repair the system. No need to open it.'],
    [['Ukazují jen logo a ticho. Čas si musím hádat ze slunce.', 'It only shows the logo. I have to guess the time from the sun.']]),

  Z('papirT', 'tisk', 4, 1, ['papir'], z => { Object.assign(z.prvky.papir, { in: true, stav: 'ok', dil: 'papir' }); }, ['Odklop víko, vyndej toner a papír vytáhni pinzetou.', 'Open the lid, take the toner out and pull the paper with tweezers.'],
    [['Zasekl se papír. Tahal{|a} jsem za něj a teď je uvnitř ještě víc papíru.', 'Paper jam. I pulled on it and now there is somehow more paper inside.'], ['Píše, že je v ní papír. Já žádný nevidím.', 'It says there is paper inside. I cannot see any.']]),
  Z('tonerT', 'tisk', 4, 1, ['vymena:toner'], vada('toner', 'mrtvy'), ['Bledé nebo prázdné stránky znamenají prázdný toner.', 'Pale or blank pages mean an empty toner.'],
    [['Tiskne krásně, akorát úplně bíle.', 'It prints beautifully, just completely white.']]),
  Z('valecekT', 'tisk', 3, 1, ['vymena:valecek'], vada('valecek', 'mrtvy'), ['Nebere papír? Ojetý podávací váleček je pod tonerem.', 'Not picking up paper? The worn feed roller is under the toner.'],
    [['Hučí, snaží se, ale papír prostě nevezme.', 'It hums and tries, but it will not grab any paper.']]),
  Z('pecT', 'tisk', 2, 2, ['vymena:pec'], vada('pec', 'mrtvy'), ['Když jde tisk setřít prstem, nehřeje zapékací jednotka. Změř její kabel.', 'If the print smears, the fuser is cold. Measure its cable.'],
    [['Všechno, co vytisknu, jde setřít prstem. I diplom.', 'Everything I print wipes off with a finger. Even my diploma.']]),
  Z('kPecT', 'tisk', 2, 2, ['zapojeni'], z => { z.prvky.kPec.in = false; }, ['Zapékací jednotka je studená, ale zdravá. Podívej se na její kabel.', 'The fuser is cold but healthy. Check its cable.'],
    [['Čistil{|a} jsem ji uvnitř a teď se tisk rozmazává.', 'I cleaned it inside and now the print smears.']]),
  Z('prachT', 'tisk', 2, 1, ['cisteni'], z => { z.prach = .95; }, ['Šmouhy na každé stránce? Vyndej toner a vyfoukej vnitřek vzduchem.', 'Smudges on every page? Take the toner out and blow the inside clean.'],
    [['Každá stránka má uprostřed černou čáru. Jako nějaká parte.', 'Every page has a black line down the middle. Like a funeral notice.']]),
  Z('swTi', 'tisk', 2, 1, ['software'], z => { z.sw = 'system'; }, ['Klasika. Přeinstaluj ovladač přes zkoušku, rozebírat není co.', 'A classic. Reinstall the driver from the test panel, nothing to open.'],
    [['Počítač tvrdí, že žádná tiskárna neexistuje. Stojí přitom vedle něj.', 'The computer claims there is no printer. It is standing right next to it.']]),

  Z('kazetaR', 'retro', 4, 1, ['cisteni'], z => { z.spina = true; }, ['Do kazety se nefouká! Vyndej ji a kontakty očisti hadříkem s lihem.', 'Do not blow into it! Take the cartridge out and clean the contacts with alcohol.'],
    [['Našel{|a} jsem ji na půdě. Bliká a hra se nenačte ani po fouknutí.', 'I found it in the attic. It blinks and will not load, even after blowing on it.']]),
  Z('ovladacR', 'retro', 3, 1, ['vymena:ovladac'], vada('ovladac', 'mrtvy'), ['Postavička neskáče? Vyměň ovladač, stačí ho vytáhnout ze zdířky.', 'Not jumping? Swap the controller, just unplug it.'],
    [['Tlačítko na skok nefunguje. U skákačky trochu problém.', 'The jump button is dead. A bit of a problem in a jumping game.']]),
  Z('trafoR', 'retro', 3, 1, ['vymena:trafo'], vada('trafo', 'mrtvy'), ['Nic nesvítí? Na kabelu napájení má být 9 V.', 'No lights? The power cable should read 9 V.'],
    [['Zapojil{|a} jsem ji po dvaceti letech. Prsklo to a voní to jako dětství.', 'I plugged it in after twenty years. It popped and smells like my childhood.']]),
  Z('kondR', 'retro', 3, 2, ['pajeni:kond'], vada('kond', 'mrtvy'), ['Staré kondenzátory vytékají. Najdi ho na desce a přepájej.', 'Old capacitors leak. Find it on the board and re-solder it.'],
    [['Obraz plave a zvuk bručí jak medvěd.', 'The picture swims and the sound growls like a bear.']]),
  Z('slotR', 'retro', 2, 2, ['vymena:slot'], vada('slot', 'mrtvy'), ['Kontakty kazety jsou čisté, a stejně nic? Slot má ohnuté piny.', 'Clean contacts and still nothing? The slot has bent pins.'],
    [['Mladší bratr do ní strčil toust. Je z ní cítit máslo.', 'My little brother put toast in it. It smells of butter.']]),

  Z('sparkaK', 'kava', 4, 1, ['cisteni'], z => { z.spina = true; }, ['Káva teče po kapkách? Vyndej spařovací jednotku a vyčisti ji.', 'Coffee only drips? Take out the brew unit and clean it.'],
    [['Káva teče po kapkách. Než dokape, je čas na oběd.', 'The coffee only drips. By the time it is done, it is lunchtime.']]),
  Z('cerpadloK', 'kava', 3, 1, ['vymena:cerpadlo'], vada('cerpadlo', 'mrtvy'), ['Nic neteče? Změř kabel čerpadla, má mít kolem 180 Ω.', 'Nothing flows? Measure the pump cable, it should read about 180 Ω.'],
    [['Hučí, vrčí, ale vodu nepustí. Kolegové jsou nebezpeční.', 'It hums and growls but gives no water. My colleagues are getting dangerous.']]),
  Z('bojlerK', 'kava', 3, 1, ['vymena:bojler'], vada('bojler', 'mrtvy'), ['Studená káva znamená spálené topné těleso. Na kabelu má být 46 Ω.', 'Cold coffee means a burnt heating element. Its cable should read 46 Ω.'],
    [['Dělá výborné espresso. Úplně studené.', 'It makes excellent espresso. Stone cold.']]),
  Z('kBojK', 'kava', 2, 2, ['zapojeni'], z => { z.prvky.kBoj.in = false; }, ['Topné těleso je zdravé, jen k němu nevede kabel.', 'The heater is healthy, it just has no cable attached.'],
    [['Odvápňoval{|a} jsem ho podle videa a teď je káva studená.', 'I descaled it following a video and now the coffee is cold.']]),
  Z('mlynekK', 'kava', 3, 2, ['vymena:mlynek'], vada('mlynek', 'mrtvy'), ['Voda teče čistá? Mlýnek nemele.', 'Clear water comes out? The grinder is not grinding.'],
    [['Do zrn se dostal kamínek. Zapraskalo to a teď teče jen horká voda.', 'A pebble got into the beans. It crunched and now only hot water comes out.']]),
  Z('tesneniK', 'kava', 3, 1, ['vymena:tesneni'], vada('tesneni', 'mrtvy'), ['Teče pod strojem? Těsnění je pod spařovací jednotkou.', 'Leaking underneath? The seal is under the brew unit.'],
    [['Káva v hrnku, káva pod hrnkem, káva v zásuvce s příbory.', 'Coffee in the cup, coffee under the cup, coffee in the cutlery drawer.']]),

  Z('kartacV', 'vys', 4, 1, ['cisteni'], z => { z.spina = true; }, ['Hlavní kartáč se zasekl. Vyndej ho a vytahej vlasy pinzetou.', 'The main brush is stuck. Take it out and pull the hair with tweezers.'],
    [['Mám dva psy a dlouhé vlasy. Vysavač to vzdal.', 'I have two dogs and long hair. The vacuum gave up.']]),
  Z('filtrV', 'vys', 3, 1, ['vymena:filtr'], vada('filtr', 'mrtvy'), ['Slabě saje? Filtr je pod nádobou na prach.', 'Weak suction? The filter is under the dust bin.'],
    [['Jezdí, hučí, ale drobky za ním zůstávají. Spíš je hladí.', 'It drives and hums, but the crumbs stay. It just pets them.']]),
  Z('baterieV', 'vys', 3, 1, ['vymena:baterie'], vada('baterie', 'slaby'), ['Nedojede domů? Změř baterii, má mít 14,4 V.', 'It cannot make it home? Measure the battery, it should be 14.4 V.'],
    [['Vždycky umře pod gaučem. Na tom nejhorším místě.', 'It always dies under the sofa. In the worst possible spot.']]),
  Z('bocniV', 'vys', 2, 1, ['vymena:bocni'], vada('bocni', 'mrtvy'), ['Rohy zůstávají špinavé? Boční kartáček drží na jednom šroubku.', 'Dirty corners? The side brush is held by a single screw.'],
    [['Do rohů se mu nechce. A chrastí.', 'It refuses to do corners. And it rattles.']]),
  Z('koleckoV', 'vys', 2, 2, ['vymena:kolecko'], z => { z.prvky[vyber(['kolL', 'kolP'])].stav = 'mrtvy'; }, ['Točí se dokola? Jedno hnací kolečko stojí.', 'Going in circles? One of the drive wheels is dead.'],
    [['Točí se pořád dokola. Pes z toho má závrať.', 'It goes round and round. The dog is getting dizzy.']]),
  Z('saciV', 'vys', 2, 2, ['vymena:saci'], vada('saci', 'mrtvy'), ['Jezdí potichu a nesaje? Sací motor je mrtvý.', 'Drives silently with no suction? The suction motor is dead.'],
    [['Je krásně tichý. Moc tichý. A nic nevysaje.', 'It is lovely and quiet. Too quiet. And it picks up nothing.']]),
  Z('lidarV', 'vys', 2, 2, ['vymena:lidar'], vada('lidar', 'mrtvy'), ['Naráží do všeho? Laserový senzor nevidí pokoj.', 'Bumping into everything? The laser sensor cannot see the room.'],
    [['Naráží do všeho, i do mě. Mám pocit, že schválně.', 'It bumps into everything, including me. I think it is on purpose.']]),
  Z('swV', 'vys', 2, 1, ['software'], z => { z.sw = 'system'; }, ['Bliká a nejede? Stačí nahrát systém.', 'Blinking and not moving? It only needs new software.'],
    [['Po aktualizaci mluví španělsky a nehne se z místa.', 'After an update it speaks Spanish and will not move.']]),

  Z('ledT', 'tv', 4, 1, ['vymena:ledT'], vada('led', 'mrtvy'), ['Zvuk hraje a obraz je černý? Posviť si baterkou. Když obraz zahlédneš, nesvítí LED pásky.', 'Sound but a black picture? Shine a torch at it. If you glimpse the image, the LED strips are dead.'],
    [['Hraje, ale obrazovka je černá. Fotbal jenom poslouchám.', 'It plays sound but the screen is black. I only listen to football now.']]),
  Z('zdrojT', 'tv', 3, 1, ['vymena:zdrojT'], vada('zdroj', 'mrtvy'), ['Vůbec nic? Na napájení hlavní desky má být 12 V.', 'Completely dead? The main board power should read 12 V.'],
    [['Zhasla uprostřed seriálu a už se nerozsvítila. Nevím, kdo byl vrah!', 'It died in the middle of a series. I do not know who the murderer was!']]),
  Z('tconT', 'tv', 3, 2, ['vymena:tcon'], vada('tcon', 'mrtvy'), ['Svislé pruhy přes půl obrazu dělá deska T-CON.', 'Vertical stripes across half the picture come from the T-CON board.'],
    [['Přes půlku obrazu jsou barevné pruhy. Všichni v televizi jsou zebry.', 'Half the picture is coloured stripes. Everyone on TV is a zebra.']]),
  Z('kTcoT', 'tv', 2, 2, ['zapojeni'], z => { z.prvky.kTco.volny = true; }, ['Obraz bliká? Zkus znovu zapojit plochý kabel k desce T-CON.', 'Flickering picture? Reseat the ribbon cable to the T-CON board.'],
    [['Po stěhování obraz bliká. Když do ní bouchnu, na chvíli přestane.', 'It has flickered since we moved. When I hit it, it stops for a while.']]),
  Z('reproT', 'tv', 2, 1, ['vymena:repro'], vada('repro', 'mrtvy'), ['Obraz ano, zvuk ne? Reproduktory jsou po stranách dole.', 'Picture but no sound? The speakers are at the bottom sides.'],
    [['Obraz krásný, zvuk žádný. Sleduju zprávy jako pantomimu.', 'Beautiful picture, no sound. I watch the news as a mime show.']]),
  Z('swTv', 'tv', 2, 1, ['software'], z => { z.sw = 'system'; }, ['Točí se kolečko a nic? Oprav systém, šroubovák nech ležet.', 'Just a spinning wheel? Repair the system, leave the screwdriver alone.'],
    [['Od včerejší aktualizace se mi točí kolečko a nic.', 'Since yesterday’s update I only see a spinning wheel.']]),

  Z('akuA', 'auto', 4, 1, ['vymena:akuA'], vada('baterie', 'mrtvy'), ['Startér jen cvakne? Změř autobaterii, má mít aspoň 12,4 V. Minusový kabel odpoj vždycky jako první.', 'Only a click from the starter? Measure the battery, it should read at least 12.4 V. Always disconnect the negative cable first.'],
    [['Otočím klíčkem a ono to jenom cvakne. Ráno, večer, pořád.', 'I turn the key and it just clicks. Morning, evening, always.'], ['Nechal{|a} jsem přes noc svítit světla. A pak ještě jednou.', 'I left the lights on overnight. And then I did it again.']]),
  Z('pojA', 'auto', 3, 1, ['vymena:pojA'], vada('pojA', 'mrtvy'), ['Rádio i zásuvka mlčí najednou? To bude společná pojistka pod kapotou.', 'Radio and socket dead at the same time? That is their shared fuse under the bonnet.'],
    [['Strčil{|a} jsem do zapalovače vařič na párky. Od té doby nehraje rádio.', 'I plugged a hot dog cooker into the lighter socket. The radio has been silent since.']]),
  Z('zarA', 'auto', 4, 1, ['vymena:zarA'], z => { z.prvky[vyber(['zarL', 'zarP'])].stav = 'mrtvy'; }, ['Svítí jen jedno oko? Žárovka se dá vytáhnout zepředu, kapotu nech být.', 'One eye dark? The bulb comes out from the front, leave the bonnet alone.'],
    [['Potkávám samé lidi, co na mě blikají. Prý jezdím jako motorka.', 'Everyone keeps flashing at me. They say I look like a motorbike.']]),
  Z('radioA', 'auto', 3, 1, ['vymena:radio'], vada('radio', 'mrtvy'), ['Zásuvka jde a rádio ne? Vypáčit rámeček, dva šroubky a je venku.', 'Socket works but the radio does not? Pry off the trim, two screws and it is out.'],
    [['Hraje jenom jednu stanici a na té je pořád dechovka.', 'It only plays one station and that one is brass band music all day.'], ['Rádio zhaslo uprostřed písničky. Musel{|a} jsem si dozpívat.', 'The radio died in the middle of a song. I had to finish singing it myself.']]),
  Z('kRadA', 'auto', 2, 1, ['zapojeni'], z => { z.prvky.kRad.volny = true; }, ['Rádio vypadává na každé díře? Zkus znovu zapojit jeho kabel.', 'The radio cuts out on every pothole? Reseat its cable.'],
    [['Na kostkách rádio vypadává. Na dálnici hraje, ale tam ho neslyším.', 'The radio cuts out on cobbles. It plays on the motorway, but I cannot hear it there.']]),
  Z('budikA', 'auto', 2, 2, ['vymena:budik'], vada('budik', 'mrtvy'), ['Ručičky ani se nehnou, auto ale jede? Vyměň přístrojový štít.', 'The needles do not move but the car drives? Replace the instrument cluster.'],
    [['Tachometr ukazuje nulu. Policie ukázala osmdesát.', 'The speedometer says zero. The police said eighty.']]),
  Z('klicA', 'auto', 4, 1, ['vymena:batKl'], vada('batKl', 'mrtvy'), ['Auto neposlouchá klíček? Vypáčit víčko a vyměnit knoflíkovou baterii. Hotovo za minutu.', 'The car ignores the key? Pry off the cover and swap the coin cell. Done in a minute.'],
    [['Klíčkem mávám před autem jak kouzelník. Nic.', 'I wave the key at the car like a wizard. Nothing.']]),
  Z('altA', 'auto', 3, 2, ['vymena:alt'], vada('alt', 'mrtvy'), ['Baterie je nová, a pořád se vybíjí? Za jízdy ji má dobíjet alternátor, na kabelu má být 14 V.', 'New battery and still going flat? The alternator should charge it, its cable should read 14 V.'],
    [['Baterii jsem měnil{|a} před týdnem a zase je prázdná. Na palubce svítí červená krabička.', 'I replaced the battery a week ago and it is flat again. A little red box glows on the dash.']]),
  Z('swA', 'auto', 2, 1, ['software'], z => { z.sw = 'system'; }, ['Svítí kontrolka motoru, ale všechno jede? Připoj diagnostiku a nahraj jednotce systém.', 'Engine light on but everything runs? Connect the diagnostics and reflash the control unit.'],
    [['Svítí oranžový motorek. Přelepil{|a} jsem ho náplastí, ale trápí mě svědomí.', 'A little orange engine is glowing. I put a plaster over it but my conscience hurts.']]),

  Z('pneuK', 'kolo', 4, 1, ['vymena:pneu'], vada('pneu', 'mrtvy'), ['Defekt. Pneumatiku stáhneš plastovou páčkou, nic jiného rozebírat nemusíš.', 'A puncture. Pry the tyre off with the plastic tool, nothing else needs to come apart.'],
    [['Přejel{|a} jsem hřebík. Udělalo to pššš a jel{|a} jsem po ráfku.', 'I ran over a nail. It went pssst and I rode home on the rim.']]),
  Z('brzdaK', 'kolo', 4, 1, ['vymena:brzda'], vada('brzda', 'mrtvy'), ['Brzdy pískají nebo nebrzdí? Sjeté destičky drží na jednom šroubu.', 'Squealing or no brakes? The worn pads are held by one screw.'],
    [['Brzdí až u semaforu. Toho za tím, u kterého jsem brzdil{|a}.', 'It stops at the traffic light. The one after the one I braked at.']]),
  Z('baterieKo', 'kolo', 3, 1, ['vymena:baterie'], vada('baterie', 'slaby'), ['Dojezd pár metrů? Baterie je v podlážce, má mít 36 V.', 'A range of a few metres? The battery is in the deck, it should read 36 V.'],
    [['Dojede na konec ulice. Zpátky ji tlačím.', 'It gets me to the end of the street. I push it back.']]),
  Z('motorKo', 'kolo', 2, 2, ['vymena:motorK'], vada('motor', 'mrtvy'), ['Všechno svítí a kolo stojí? Změř kabel motoru.', 'Everything lights up but the wheel is still? Measure the motor cable.'],
    [['Svítí, pípá, ale nejede. Takže mám drahou lampičku.', 'It lights up and beeps but will not go. An expensive lamp, then.']]),
  Z('kMotKo', 'kolo', 2, 2, ['zapojeni'], z => { z.prvky.kMot.volny = true; }, ['Cuká a zastavuje? Kabel motoru v podlážce není pořádně zapojený.', 'Jerking and stopping? The motor cable in the deck is loose.'],
    [['Cuká to jak rodeo. Po každém obrubníku hůř.', 'It bucks like a rodeo. Worse after every kerb.']]),
  Z('plynK', 'kolo', 3, 1, ['vymena:plyn'], vada('plyn', 'mrtvy'), ['Nereaguje na plyn? Páčka na řídítkách drží na jednom šroubku.', 'No response to the throttle? The lever on the bars is held by one screw.'],
    [['Mačkám plyn a ono nic. Jako výtah.', 'I press the throttle and nothing happens. Like a lift button.']]),
  Z('svetloK', 'kolo', 2, 1, ['vymena:svetlo'], vada('svetlo', 'mrtvy'), ['Nesvítí? Přední světlo je na řídítkách na jednom šroubku.', 'No light? The headlight sits on the bars with one screw.'],
    [['Nesvítí mi světlo. Pan policista si toho všiml první.', 'My light is out. A policeman noticed first.']]),
  Z('portK', 'kolo', 2, 2, ['vymena:port'], vada('port', 'mrtvy'), ['Nenabíjí? Na kabelu nabíjení má být 42 V.', 'Not charging? The charging cable should read 42 V.'],
    [['Nechal{|a} jsem ji v dešti s otevřenou krytkou. Už se nenabíjí.', 'I left it in the rain with the cap open. It no longer charges.']]),
  Z('swK', 'kolo', 2, 1, ['software'], z => { z.sw = 'system'; }, ['Displej ukazuje chybu E10? Nahraj systém kabelem.', 'The display says E10? Reinstall the system over the cable.'],
    [['Na displeji svítí E10. Benzin to není, to jsem zkoušel{|a} hledat.', 'The display says E10. It is not the petrol, I looked it up.']]),

  // Pod mikroskopem: deska je mrtvá, ale vyměnit se nemusí. mik = co se na ní dělá
  Z('mikroT', 'tel', 3, 1, ['mikro'], z => { z.prvky.deska.stav = 'mikro'; z.mikro = 'zkrat'; }, ['Mobil je mrtvý a pojistka i baterie jsou v pořádku? Na desce je zkrat. Vyndej ji a dej pod mikroskop.', 'Phone is dead but fuse and battery are fine? There is a short on the board. Take it out and put it under the microscope.'],
    [['Jinde řekli, že je na odpis. Jsou tam ale fotky ze svatby.', 'Another shop wrote it off. But the wedding photos are on it.']]),
  Z('mikroN', 'ntb', 3, 1, ['mikro'], z => { z.prvky.deska.stav = 'mikro'; z.mikro = 'cip'; }, ['Napětí je všude v pořádku a notebook nereaguje? Uvolnil se čip. Desku dej pod mikroskop.', 'Voltage is fine everywhere and the laptop does not react? A chip has come loose. Put the board under the microscope.'],
    [['Hodně se zahřál, cuknul a od té doby nic. V záruce už není o čtyři dny.', 'It got very hot, twitched and then nothing. The warranty ended four days ago.']]),
  Z('mikroK', 'kon', 3, 1, ['mikro'], z => { z.prvky.deska.stav = 'mikro'; z.mikro = 'cip'; }, ['Zdroj i pojistka jsou zdravé? Pod grafickým čipem praskl cín. Desku dej pod mikroskop.', 'Power supply and fuse are healthy? The solder under the graphics chip cracked. Put the board under the microscope.'],
    [['Brácha ji zkoušel zapéct v troubě. Prý to viděl na internetu.', 'My brother tried baking it in the oven. He saw it on the internet.']]),
  Z('mikroD', 'dron', 2, 1, ['mikro'], z => { z.prvky.deska.stav = 'mikro'; z.mikro = 'cesta'; }, ['Baterie je plná a dron nereaguje? Na desce je přerušená cesta. Patří pod mikroskop.', 'Battery full but the drone does not respond? A trace on the board is broken. It belongs under the microscope.'],
    [['Přistál v potoce. Usušil{|a} jsem ho v rýži a pak ho rozbila rýže.', 'It landed in a stream. I dried it in rice, and then the rice broke it.']])
];
for (const f of ZAVADY) if (f.op[0] === 'mikro') f.mik = 1;
// Zařízení, která se zkoušejí podle seznamu součástí: [název, hodnota, v pořádku, co je při zkoušce poznat]
const NOVE = {
  dron: { proud: z => je(z, 'baterie') && z.prvky.baterie.stav !== 'mrtvy' && zdravy(z, 'deska'), testy: z => [[['Napětí baterie', 'Battery voltage'], zdravy(z, 'baterie') ? '15,4 V' : '13,1 V', zdravy(z, 'baterie')],
    ...[1, 2, 3, 4].map(i => { const v = zdravy(z, 'vr' + i), m = zdravy(z, 'mot' + i); return [[`Rameno ${i}`, `Arm ${i}`], !m ? ['motorek stojí', 'motor stopped'] : !v ? ['vibrace', 'vibrations'] : OK_, m && v, !m ? [`Motorek ${i} se netočí`, `Motor ${i} does not spin`] : [`Rameno ${i} silně vibruje`, `Arm ${i} vibrates badly`]]; }),
    ((g = zdravy(z, 'gps') && je(z, 'kGps') && !z.prvky.kGps.volny) => [KAT.gps, g ? ['14 družic', '14 satellites'] : ['0 družic', '0 satellites'], g, ['Nenašel žádnou družici GPS', 'Found no GPS satellites']])(), ((k = zdravy(z, 'kamera') && je(z, 'kKam')) => [KAT.kamera, k ? OK_ : ['bez obrazu', 'no picture'], k, ['Kamera neposílá obraz', 'The camera sends no picture']])()] },
  hod: { proud: z => je(z, 'baterie') && je(z, 'kBat') && z.prvky.baterie.stav !== 'mrtvy' && zdravy(z, 'deska') && je(z, 'displej') && je(z, 'kDisp'), testy: z => [[['Zdraví baterie', 'Battery health'], zdravy(z, 'baterie') ? '100 %' : '58 %', zdravy(z, 'baterie')], [KAT.displej, zdravy(z, 'displej') ? OK_ : ['prasklý', 'cracked'], zdravy(z, 'displej')],
    ((s = zdravy(z, 'senzor') && je(z, 'kSen')) => [KAT.senzor, s ? ['72 tepů', '72 bpm'] : ['bez signálu', 'no signal'], s, ['Neměří tep', 'No pulse reading']])(), [KAT.korunka, zdravy(z, 'korunka') ? OK_ : ['neotáčí se', 'does not turn'], zdravy(z, 'korunka'), ['Korunka se neotáčí', 'The crown does not turn']]] },
  tisk: { proud: z => je(z, 'snura') && zdravy(z, 'deska'), testy: z => { const p = !je(z, 'papir'), v = zdravy(z, 'valecek'), t = zdravy(z, 'toner'), h = zdravy(z, 'pec') && je(z, 'kPec'), c = z.prach <= .6; return [[['Dráha papíru', 'Paper path'], p ? ['volná', 'clear'] : ['zaseknutý papír', 'paper jam'], p, ['Hlásí zaseknutý papír', 'Reports a paper jam']], [KAT.valecek, v ? OK_ : ['prokluzuje', 'slipping'], v, ['Nenatáhne papír', 'Does not pick up paper']], [KAT.toner, t ? '84 %' : '0 %', t, ['Stránka vyjela prázdná', 'The page came out blank']], [KAT.pec, h ? '195 °C' : '21 °C', h, ['Tisk jde setřít prstem', 'The print smears']], [['Čistota tisku', 'Print cleanliness'], c ? OK_ : ['šmouhy', 'smudges'], c, ['Na stránce je černá čára', 'There is a black line on the page']]]; } },
  kava: { proud: z => je(z, 'snura') && zdravy(z, 'deska'), testy: z => { const T = (n, d, k, dob, zle, pr) => { const o = zdravy(z, d) && (!k || je(z, k) && !z.prvky[k].volny); return [n, o ? dob : zle, o, pr]; }, c = !z.spina; return [T(KAT.cerpadlo, 'cerpadlo', 'kCer', ['9 barů', '9 bar'], ['0 barů', '0 bar'], ['Čerpadlo hučí, ale voda neteče', 'The pump hums but no water flows']), T(KAT.bojler, 'bojler', 'kBoj', '92 °C', '19 °C', ['Káva je studená', 'The coffee is cold']), T(KAT.mlynek, 'mlynek', 'kMly', OK_, ['nemele', 'not grinding'], ['Mlýnek nemele, teče jen voda', 'The grinder is dead, only water comes out']), [KAT.sparka, c && zdravy(z, 'sparka') ? OK_ : ['ucpaná', 'clogged'], c && zdravy(z, 'sparka'), ['Káva jen kape', 'The coffee only drips']], T(KAT.tesneni, 'tesneni', null, OK_, ['prosakuje', 'leaking'], ['Pod strojem je louže', 'There is a puddle under the machine'])]; } },
  vys: { proud: z => je(z, 'baterie') && je(z, 'kBat') && z.prvky.baterie.stav !== 'mrtvy' && zdravy(z, 'deska'), testy: z => { const T = (n, d, k, dob, zle, pr) => { const o = zdravy(z, d) && (!k || je(z, k)); return [n, o ? dob : zle, o, pr]; }; return [[['Napětí baterie', 'Battery voltage'], zdravy(z, 'baterie') ? '14,4 V' : '12,1 V', zdravy(z, 'baterie')], [KAT.kartac, !z.spina && zdravy(z, 'kartac') ? OK_ : ['zaseknutý', 'stuck'], !z.spina && zdravy(z, 'kartac'), ['Hlavní kartáč se netočí', 'The main brush does not spin']], T(KAT.bocni, 'bocni', null, OK_, ['ulomený', 'broken'], ['Boční kartáček chrastí', 'The side brush rattles']), T(KAT.filtr, 'filtr', null, OK_, ['ucpaný', 'clogged'], ['Saje jen slabě', 'Suction is weak']), T(KAT.saci, 'saci', 'kSac', '2 000 Pa', '0 Pa', ['Vůbec nesaje', 'No suction at all']), T(PRV.vys.kolL.n, 'kolL', null, OK_, ['stojí', 'stopped'], ['Levé kolečko stojí, točí se dokola', 'The left wheel is dead, it goes in circles']), T(PRV.vys.kolP.n, 'kolP', null, OK_, ['stojí', 'stopped'], ['Pravé kolečko stojí, točí se dokola', 'The right wheel is dead, it goes in circles']), T(KAT.lidar, 'lidar', 'kLid', ['mapa hotová', 'map ready'], ['bez signálu', 'no signal'], ['Nevidí pokoj a naráží', 'It cannot see the room and bumps into things'])]; } },
  tv: { proud: z => je(z, 'snura') && zdravy(z, 'zdroj') && je(z, 'kNap') && zdravy(z, 'deska'), testy: z => { const l = zdravy(z, 'led') && je(z, 'kLed'), k = je(z, 'kTco') && !z.prvky.kTco.volny, c = zdravy(z, 'tcon'), s = zdravy(z, 'repro') && je(z, 'kRep'); return [[KAT.ledT, l ? '48 V' : ['nesvítí', 'dark'], l, ['Zvuk hraje, obraz je černý', 'There is sound but the picture is black']], [KAT.tcon, c ? OK_ : CH, c, ['Přes půl obrazu jsou barevné pruhy', 'Coloured stripes across half the picture']], [PRV.tv.kTco.n, k ? OK_ : ['špatný kontakt', 'bad contact'], k, ['Obraz bliká', 'The picture flickers']], [['Zvuk', 'Sound'], s ? OK_ : ['ticho', 'silence'], s, ['Obraz jede, ale bez zvuku', 'Picture but no sound']]]; } },
  kolo: { proud: z => je(z, 'baterie') && je(z, 'kBat') && z.prvky.baterie.stav !== 'mrtvy' && zdravy(z, 'deska'), testy: z => { const T = (n, d, k, dob, zle, pr) => { const o = zdravy(z, d) && (!k || je(z, k) && !z.prvky[k].volny); return [n, o ? dob : zle, o, pr]; }, kv = je(z, 'kMot') && z.prvky.kMot.volny; return [[['Napětí baterie', 'Battery voltage'], zdravy(z, 'baterie') ? '36,0 V' : '30,9 V', zdravy(z, 'baterie')], T(KAT.motorK, 'motor', 'kMot', '300 W', kv ? ['vypadává', 'cutting out'] : '0 W', kv ? ['Motor cuká a vypadává', 'The motor jerks and cuts out'] : ['Motor se netočí', 'The motor does not spin']), T(KAT.pneu, 'pneu', null, '3,2 bar', '0 bar', ['Pneumatika je prázdná', 'The tyre is flat']), T(KAT.brzda, 'brzda', null, OK_, ['sjeté', 'worn out'], ['Brzda pískne a nebrzdí', 'The brake squeals and does not hold']), T(KAT.plyn, 'plyn', null, OK_, ['nereaguje', 'no response'], ['Páčka plynu nereaguje', 'The throttle does not respond']), T(KAT.svetlo, 'svetlo', null, OK_, ['nesvítí', 'dark'], ['Přední světlo nesvítí', 'The headlight is out']), T(KAT.port, 'port', 'kPort', '42 V', '0 V', ['S nabíječkou nenabíjí', 'It does not charge'])]; } },
  auto: { proud: z => je(z, 'baterie') && je(z, 'kBat') && z.prvky.baterie.stav !== 'mrtvy' && zdravy(z, 'deska'), testy: z => { const T = (n, d, k, dob, zle, pr) => { const o = zdravy(z, d) && (!k || je(z, k) && !z.prvky[k].volny); return [n, o ? dob : zle, o, pr]; }, poj = zdravy(z, 'pojA'), sv = zdravy(z, 'zarL') && zdravy(z, 'zarP'), kv = je(z, 'kRad') && z.prvky.kRad.volny; return [[['Autobaterie', 'Car battery'], zdravy(z, 'baterie') ? '12,6 V' : '11,2 V', zdravy(z, 'baterie')], T(['Dobíjení', 'Charging'], 'alt', 'kAlt', '14,2 V', '0 V', ['Svítí červená kontrolka dobíjení', 'The red charging light is on']), [['Světlomety', 'Headlights'], sv ? OK_ : ['jeden nesvítí', 'one is out'], sv, ['Jeden světlomet nesvítí', 'One headlight is out']], [['Zásuvka 12 V', '12 V socket'], poj ? OK_ : ['bez proudu', 'no power'], poj, ['Rádio i zásuvka jsou bez proudu', 'The radio and the socket have no power']], ...(poj ? [T(KAT.radio, 'radio', 'kRad', OK_, kv ? ['vypadává', 'cutting out'] : ['mlčí', 'silent'], kv ? ['Rádio praská a vypadává', 'The radio crackles and cuts out'] : ['Rádio mlčí, zásuvka jde', 'The radio is silent, the socket works'])] : []), T(KAT.budik, 'budik', 'kBud', OK_, ['nehýbe se', 'not moving'], ['Ručičky na palubce se nehýbou', 'The needles on the dash do not move']), T(['Klíček', 'Key fob'], 'batKl', null, OK_, ['bez signálu', 'no signal'], ['Auto na klíček nereaguje', 'The car does not respond to the key'])]; } },
  retro: { proud: z => je(z, 'snura') && zdravy(z, 'trafo') && je(z, 'kTr') && zdravy(z, 'deska'), testy: z => { const k = je(z, 'kazeta') && !z.spina, s = zdravy(z, 'slot'), o = zdravy(z, 'ovladac'), c = zdravy(z, 'kond'); return [[['Kazeta', 'Cartridge'], !je(z, 'kazeta') ? ['chybí', 'missing'] : k ? OK_ : ['špinavé kontakty', 'dirty contacts'], k, ['Kontrolka bliká, hra se nenačte', 'The light blinks, the game will not load']], [KAT.slot, s ? OK_ : ['ohnuté piny', 'bent pins'], s, ['Kazeta v slotu nedrží kontakt', 'The cartridge has no contact in the slot']], [KAT.ovladac, o ? OK_ : ['tlačítko A nereaguje', 'button A is dead'], o, ['Postavička neskáče', 'The character does not jump']], [['Obraz a zvuk', 'Picture and sound'], c ? OK_ : ['ruší', 'interference'], c, ['Obraz se vlní a zvuk bručí', 'The picture ripples and the sound hums']]]; } }
}, OK_ = ['v pořádku', 'OK'];
const zavada = id => ZAVADY.find(x => x.id === id);

// Práce, které jde nacenit: [název, cena práce]
const PRACE = { mikro: [['Oprava pod mikroskopem', 'Microscope repair'], 3400],
  zapojeni: [['Zapojení a kontrola kabelů', 'Reseat and check cables'], 350], cisteni: [['Vyčištění', 'Cleaning'], 400], pasta: [['Nová teplovodivá pasta', 'New thermal paste'], 300], software: [['Oprava systému', 'System repair'], 500], papir: [['Vytažení zaseknutého papíru', 'Clearing a paper jam'], 350],
  'pajeni:kond': [['Pájení kondenzátoru', 'Capacitor soldering'], 900], 'pajeni:pojistka': [['Pájení pojistky', 'Fuse soldering'], 1100], 'pajeni:hdmi': [['Pájení konektoru HDMI', 'HDMI port soldering'], 1200]
};
const PRACE_KAT = { pc: ['zdroj', 'ram', 'gpu', 'disk', 'chladic', 'vent', 'cmos', 'cpu', 'deska'], tel: ['displej', 'baterie', 'port', 'kamera', 'repro', 'deska'], ntb: ['baterie', 'displej', 'klavesnice', 'm2', 'sodimm', 'ventilator', 'jack', 'deska'], kon: ['zdrojK', 'ventK', 'mech', 'm2', 'deska'], dron: ['vrtule', 'motor', 'baterie', 'gps', 'kamera', 'deska'], hod: ['displej', 'baterie', 'senzor', 'korunka', 'deska'], tisk: ['toner', 'valecek', 'pec', 'deska'], retro: ['ovladac', 'trafo', 'slot', 'deska'], kava: ['cerpadlo', 'bojler', 'mlynek', 'sparka', 'tesneni', 'deska'], vys: ['baterie', 'filtr', 'kartac', 'bocni', 'saci', 'kolecko', 'lidar', 'deska'], tv: ['zdrojT', 'ledT', 'tcon', 'repro', 'deska'], kolo: ['pneu', 'brzda', 'baterie', 'motorK', 'plyn', 'svetlo', 'port', 'deska'], auto: ['akuA', 'pojA', 'zarA', 'alt', 'radio', 'budik', 'batKl', 'deska'] };
const CENA_PRACE = { akuA: 450, pojA: 250, zarA: 250, alt: 1400, radio: 700, budik: 900, batKl: 150, pneu: 350, motorK: 700, brzda: 250, plyn: 300, svetlo: 200, cerpadlo: 550, bojler: 650, sparka: 250, mlynek: 550, tesneni: 250, zdrojT: 600, ledT: 1200, tcon: 550, kartac: 100, bocni: 100, filtr: 80, saci: 600, kolecko: 450, lidar: 550, motor: 350, vrtule: 150, gps: 450, senzor: 500, korunka: 450, toner: 150, valecek: 400, pec: 650, trafo: 450, slot: 550, ovladac: 200, zdrojK: 700, ventK: 600, mech: 750, zdroj: 550, ram: 250, gpu: 350, disk: 400, chladic: 450, vent: 250, cmos: 250, cpu: 500, deska: 1300, displej: 800, baterie: 600, port: 800, kamera: 650, repro: 550, klavesnice: 1300, m2: 400, sodimm: 300, ventilator: 550, jack: 700 };
const nabidkaPraci = typ => [...PRACE_KAT[typ].map(k => 'vymena:' + k), 'zapojeni', ...(['dron', 'hod', 'tv', 'kolo', 'auto'].includes(typ) ? [] : ['cisteni']), ...(CHLAZENE[typ] ? ['pasta'] : []), ...(typ === 'retro' || typ === 'kava' ? [] : ['software']), ...(typ === 'tisk' ? ['papir'] : []), ...(typ === 'pc' || typ === 'retro' ? ['pajeni:kond'] : NOVE[typ] ? [] : ['pajeni:pojistka']), ...(typ === 'kon' ? ['pajeni:hdmi'] : []), ...(['tel', 'ntb', 'kon', 'dron'].includes(typ) ? ['mikro'] : [])];
function prace(z, op) {
  if (PRACE[op]) return { n: PRACE[op][0], prace: PRACE[op][1], dily: op === 'pajeni:hdmi' ? 190 : op.startsWith('pajeni') ? 35 : 0 };
  const kat = op.split(':')[1], id = SCHEMA[z.typ].find(p => p.kat === kat).id, d = dil(z, id) || kompatibilni(z, id)[0];
  const mala = s => /^[A-ZÁ-Ž]{2}|T-CON/.test(s) ? s : s[0].toLowerCase() + s.slice(1);
  return { n: [`Výměna: ${mala(KAT[kat][0])}`, `Replace: ${mala(KAT[kat][1])}`], prace: CENA_PRACE[kat], dily: standard(z, id)?.cena ?? d.cena };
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
function vyjmi(z, id) { const e = z.prvky[id]; e.in = false; z.zmen++; if (prv(z, id).druh === 'dil' || prv(z, id).druh === 'kabel') e.volny = false; if (prv(z, id).cizi) e.dil = null; if (id === 'chladic' && chlazene(z) && z.pasta !== 'zadna') z.pasta = 'stara'; if (id === 'zaves') z.lep = false; }
function vloz(z, id) { const e = z.prvky[id]; e.in = true; e.volny = false; z.zmen++; if (prv(z, id).druh === 'lepidlo') z.lep = true; }
function vymen(z, id, dilId) { const e = z.prvky[id]; e.dil = dilId; e.stav = 'ok'; e.novy = true; z.zmen++; if (id === 'disk') z.sw = 'system'; if (id === 'cpu') z.pasta = 'zadna'; if (id === 'deska') { z.koroze = 0; for (const x of prv(z, id).nese) Object.assign(z.prvky[x], { in: true, stav: 'ok', dil: z.prvky[x].dil || x + '-1' }); } }

// Co hrozí, když to hráč udělá. Vrací [varování, co se rozbije].
const sit230 = z => !!SIT[z.typ], odpoj = z => sit230(z) ? 'snura' : z.typ === 'dron' ? 'baterie' : 'kBat', podProudem = z => sit230(z) ? je(z, 'snura') : (z.typ === 'dron' || je(z, 'kBat')) && je(z, 'baterie');
function nebezpeci(z, id, nastroj, o = {}) {
  const p = prv(z, id);
  if (sit230(z) && je(z, 'snura') && !p.vnejsi && !(p.id === 'snura')) return { v: ['Zařízení je pořád v zásuvce. Můžeš zkratovat desku. Nejdřív odpoj šňůru.', 'The device is still plugged in. You could short the board. Unplug the cord first.'], dil: 'deska' };
  if (!sit230(z) && podProudem(z) && z.prvky.baterie.stav !== 'mrtvy' && id !== odpoj(z) && !p.vnejsi && (p.druh === 'kabel' || p.druh === 'pajene' || p.esd)) return { v: ['Baterie je pořád připojená. Hrozí zkrat na desce. Nejdřív odpoj konektor baterie.', 'The battery is still connected. You could short the board. Disconnect the battery first.'], dil: 'deska' };
  if (id === 'displej' && z.typ === 'tel' && je(z, 'kDisp')) return { v: ['Displej ještě drží na kabelu. Když ho zvedneš, kabel utrhneš.', 'The display still hangs on its cable. Lift it and the cable tears.'], dil: 'displej' };
  if (id === 'baterie' && z.typ === 'tel' && nastroj === 'pinzeta') return { v: ['Kovem do baterie? Může se propíchnout a začít hořet. Vezmi plastovou páčku.', 'Metal on a battery? It can puncture and catch fire. Use the plastic spudger.'], dil: 'baterie' };
  if (p.esd && !o.esd) return { v: ['Nemáš antistatický náramek. Statická elektřina může díl zničit.', 'You are not wearing the wrist strap. Static can kill this part.'], dil: id, sance: .5 };
  return null;
}

// ---------- Zkouška ----------
// Vrací, co zařízení udělá: obraz, pípání, za kolik sekund zhasne, teplotu a jak daleko se dostalo.
function teplota(z) {
  const cpu = dil(z, 'cpu'), ch = dil(z, 'chladic');
  if (NOVE[z.typ]) return 34; if (z.typ === 'tel') return z.prvky.baterie.stav === 'nafoukly' ? 46 : 33;
  let c = z.typ === 'kon' ? 64 : z.typ === 'pc' ? 40 + 30 * Math.min(z.oc || z.mv ? 2.6 : 1.3, (cpu?.tdp ?? 65) * (1 + (z.oc || 0) * .012 + (z.mv || 0) * .0042) / (ch?.odvod ?? 60)) : 66;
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
  if (NOVE[z.typ]) { const N = NOVE[z.typ]; if (!N.proud(z)) return r; r.toci = z.typ === 'tisk' || z.typ === 'vys'; r.dosel = z.sw === 'ok' ? 3 : 2; r.obraz = z.sw === 'ok' ? 'app' : 'logo'; r.praskly = z.typ === 'hod' && st('displej') !== 'ok'; r.hluk = z.typ === 'tisk' && z.prach > .6; if (r.dosel === 3) { r.chyby = N.testy(z).filter(x => !x[2] && x[3]).map(x => x[3]); if (z.prvky.baterie?.stav === 'slaby') r.zhasne = 7; } return r; }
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
    if (z.oc && (z.mv || 0) < potrebaMv(z)) return { ...r, dosel: 2, obraz: 'modra', nestabilni: true };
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
// ---------- Přetaktování, podsvícení a závody ----------
// Každý kus procesoru je jinak povedený: kolik milivoltů potřebuje navíc, záleží i na štěstí
const potrebaMv = z => Math.round(((z.oc || 0) / (z.loterie ||= +mezi(.86, 1.16).toFixed(3))) ** 1.42 * 1.55), OC_MAX = 30, MV_MAX = 200;
const pocetRgb = s => (DILY[s.ram]?.rgb ? 2 : 0) + (DILY[s.vent]?.rgb ? 2 : 0) + ['chladic', 'gpu'].filter(k => DILY[s[k]]?.rgb).length, rgbZ = z => Object.values(z.prvky).filter(e => e.in && DILY[e.dil]?.rgb).length;
const BARVY_RGB = { duha: { n: ['duhově', 'in rainbow colours'], c: null }, modra: { n: ['modře', 'blue'], c: 0x2a7bff }, cervena: { n: ['červeně', 'red'], c: 0xff2a2a }, zelena: { n: ['zeleně', 'green'], c: 0x2aff6a }, fialova: { n: ['fialově', 'purple'], c: 0xa040ff }, bila: { n: ['bíle', 'white'], c: 0xffffff } };
function skoreZ(z) { const s = Object.fromEntries(['cpu', 'gpu', 'disk'].map(k => [k, z.prvky[k].dil])), v = vykonSestavy({ ...s, ram: je(z, 'ram1') ? z.prvky.ram1.dil : null }), T = teplota(z), brzda = Math.max(.6, 1 - Math.max(0, T - 84) * .014); return Math.round((v.hry * 55 + v.prace * 35) * (1 + (z.oc || 0) * .0088) * brzda * (je(z, 'ram1') && je(z, 'ram2') ? 1 : .88)); }
const SOUPERI = [[['Turbo Holub', 'Turbo Pigeon'], .6], [['Lojza z garáže', 'Garage Lojza'], .79], [['Pixelová Petra', 'Pixel Petra'], 1]], CENY_ZAVODU = [12000, 6000, 3000], jeZavod = den => den % 7 === 6, kolikaty = den => Math.floor((den - 1) / 7);
const souperi = den => SOUPERI.map(([n, k], i) => ({ n, skore: Math.round(Math.min(17400, 8900 + kolikaty(den) * 1900) * k * (1 + ((den * 37 + i * 53) % 11 - 5) * .006)) }));
const vysledekZavodu = (den, skore) => { const v = [...souperi(den), { n: null, skore, ja: true }].sort((a, b) => b.skore - a.skore); return { v, misto: v.findIndex(x => x.ja) + 1 }; };
const UCEL_ZAVOD = { n: ['závodní stroj', 'racing rig'], rec: [['Můj vlastní stroj. Ať letí.', 'My own machine. Let it fly.']], cpu: 0, gpu: 0, ram: 16, disk: 500, rozpocet: [1e6, 1e6] }, ucelZ = zk => zk.zavod ? UCEL_ZAVOD : UCELY[zk.ucel];

// Diagnostický program: řádky [název, hodnota, v pořádku?]
const OK = ['v pořádku', 'OK'], CH = ['chyba', 'error'];
function diagnostika(z) {
  const r = zapni(z), st = id => z.prvky[id].stav, a = [];
  if (r.dosel < 2) return null; if (NOVE[z.typ]) return [...NOVE[z.typ].testy(z).map(x => x.slice(0, 3)), ...(z.typ === 'retro' || z.typ === 'kava' ? [] : [[['Systém', 'System'], z.sw === 'ok' ? OK : CH, z.sw === 'ok']])];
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
const st0 = (z, id) => z.prvky[id].stav;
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
  if (id === 'kond') return st === 'ok' ? { t: '992 µF', ok: true, c: '1000 µF' } : { t: '37 µF', ok: false, c: '1000 µF' }; if (id === 'kPec') return st0(z, 'pec') === 'ok' ? { t: '12 Ω', ok: true, c: '12 Ω' } : { t: 'OL', ok: false, c: '12 Ω' }; if (id === 'kTr') return !je(z, 'snura') || !je(z, 'trafo') ? { ...NEMA, c: '9 V', bez: true } : V(st0(z, 'trafo') === 'ok' ? 9.06 : 0, 9);
  const O = (dob, c) => dob ? { t: c, ok: true, c } : { t: 'OL', ok: false, c }, sit = d => !je(z, 'snura') || d && !je(z, d); if (id === 'kBoj') return O(st0(z, 'bojler') === 'ok', '46 Ω'); if (id === 'kCer') return O(st0(z, 'cerpadlo') === 'ok', '180 Ω'); if (id === 'kMot') return O(st0(z, 'motor') === 'ok', '0,3 Ω'); if (id === 'kNap') return sit('zdroj') ? { ...NEMA, c: '12 V', bez: true } : V(st0(z, 'zdroj') === 'ok' ? 12.06 : 0, 12); if (id === 'kLed') return sit('zdroj') ? { ...NEMA, c: '48 V', bez: true } : V(st0(z, 'zdroj') !== 'ok' ? 0 : st0(z, 'led') === 'ok' ? 48.3 : 61.7, 48); if (z.typ === 'kolo' && id === 'kPort') return V(st0(z, 'port') === 'ok' ? 41.8 : 0, 42);
  if (z.typ === 'auto') { if (id === 'batKl') return V(st === 'ok' ? 3.02 : 1.12, 3); if (id === 'baterie' || id === 'kBat') { const s = st0(z, 'baterie'); return V(s === 'ok' ? 12.6 : s === 'mrtvy' ? 7.9 : 11.2, 12.6); } if (id === 'pojA') return O(st === 'ok', '0,1 Ω'); if (!je(z, 'baterie') || st0(z, 'baterie') === 'mrtvy') return { ...NEMA, c: '12 V', bez: true }; if (id === 'kAlt') return V(st0(z, 'alt') === 'ok' ? 14.2 : 0, 14); return V(st0(z, 'pojA') === 'ok' ? 12.5 : 0, 12); }
  if (id === 'hdmi') return st === 'ok' ? { t: '0,3 Ω', ok: true, c: '< 1 Ω' } : { t: 'OL', ok: false, c: '< 1 Ω' };
  if (id === 'kZdr') return !je(z, 'snura') || !je(z, 'zdroj') ? { ...NEMA, c: '12 V', bez: true } : V(z.prvky.zdroj.stav === 'ok' ? 12.05 : 0, 12);
  if (id === 'pojistka') return st === 'ok' ? { t: '0,1 Ω', ok: true, c: '< 1 Ω' } : { t: 'OL', ok: false, c: '< 1 Ω' };
  const c = z.typ === 'tel' || z.typ === 'hod' ? 3.85 : z.typ === 'dron' ? 15.4 : z.typ === 'kolo' ? 36 : z.typ === 'vys' ? 14.4 : 11.4;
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
    if (!e.in) { if (p.id === 'ram2' && z.jednaRam || p.id === 'kGpu' && z.bezGpu || p.cizi) continue; N('chybi', p.id, p.druh === 'sroub' || ['bok', 'krytK', 'kryt', 'ramR', 'vicKl', 'viko', 'pasek', 'nadrzka', 'nadoba', 'ventZ', 'ventP'].includes(p.id) || p.druh === 'lepidlo' ? 1 : 2, [`Není na místě: ${t(p.n)}`, `Not in place: ${p.n[1]}`]); }
    else if (e.volny) N('volny', p.id, 2, [`Špatně sedí: ${t(p.n)}`, `Badly seated: ${p.n[1]}`]);
    if (p.cizi) { N('cizi', p.id, 2, ['Uvnitř je zaseknutý papír', 'Paper is jammed inside']); continue; }
    if (p.kat && e.dil && e.stav === 'mikro') N('vadny', p.id, 2, ['Drobná závada na desce', 'A tiny fault on the board']); else if (p.kat && e.dil && e.stav !== 'ok') N('vadny', p.id, 2, [`Vadný díl: ${t(p.n)}`, `Faulty part: ${p.n[1]}`]);
  }
  if (chlazene(z) && z.pasta !== 'dobra') N('pasta', 'chladic', z.pasta === 'zadna' || z.pasta === 'malo' ? 2 : teplota(z) >= 90 ? 2 : 1, ['Teplovodivá pasta není v pořádku', 'Thermal paste is not right']);
  if (z.prach > .3) N('prach', KRYT[z.typ], z.typ === 'tisk' ? z.prach > .6 ? 2 : 1 : teplota(z) >= 90 ? 2 : 1, ['Uvnitř je prach', 'Dusty inside']);
  if (z.koroze > .3) N('koroze', 'deska', 2, ['Na desce je koroze', 'Corrosion on the board']);
  if (z.spina) CISTI[z.typ] ? N('spina', CISTI[z.typ][0], 2, CISTI[z.typ][4]) : N('spina', 'port', 2, ['Nabíjecí konektor je ucpaný', 'The charging port is clogged']);
  if (z.sw !== 'ok') N('sw', 'disk', 2, ['Systém není v pořádku', 'The system is not right']);
  return a;
}
const vPoradku = z => !nedostatky(z).some(n => n.v === 2);

// ---------- Nápověda: další krok k cíli ----------
const krokVen = (z, id, videno = new Set()) => { if (videno.has(id)) return null; videno.add(id); for (const x of koliduje(z, id)) { const k = krokVen(z, x, videno); if (k) return k; } return { akce: 'ven', id }; };
function krokDovnitr(z) {
  const ven = SCHEMA[z.typ].filter(p => !je(z, p.id) && !(p.kat && !z.prvky[p.id].dil) && !(p.id === 'ram2' && z.jednaRam) && !p.cizi);
  const muze = []; for (const p of ven) if (!chybiPod(z, p.id).length && !koliduje(z, p.id).length && !ven.some(x => p.kryje.includes(x.id)) && !(p.id === 'chladic' && chlazene(z) && z.pasta !== 'dobra') && !(p.id === 'snura' && ven.length > 1)) muze.push(p.id);
  const od = odpoj(z), id = muze.find(x => x !== od) || muze[0]; return id ? { akce: 'dovnitr', id } : null;   // baterie se zapojuje až nakonec
}
// Vnější díl může viset na vnitřním kabelu: i pak se nejdřív odpojuje proud
function dalsiKrok(z) { const k = dalsiKrok0(z); return k?.akce === 'ven' && podProudem(z) && !prv(z, k.id).vnejsi && k.id !== odpoj(z) ? krokVen(z, odpoj(z)) : k; }
function dalsiKrok0(z) {
  const n = nedostatky(z), f = (...co) => n.find(x => co.includes(x.co));
  const vnitrni = podProudem(z);
  const bezProudu = id => vnitrni && !prv(z, id).vnejsi && id !== odpoj(z) ? krokVen(z, odpoj(z)) : null;
  if (f('spina') && CISTI[z.typ]) { const c = CISTI[z.typ][0]; return je(z, c) ? bezProudu(c) || krokVen(z, c) : { akce: 'otri', id: c }; } if (f('cizi')) return bezProudu(f('cizi').id) || krokVen(z, f('cizi').id);
  if (f('spina')) return { akce: 'foukni', id: 'port' };
  let x = f('volny'); if (x) return bezProudu(x.id) || krokVen(z, x.id);
  x = f('vadny'); if (x) { if (!je(z, x.id)) return { akce: z.prvky[x.id].stav === 'mikro' ? 'mikro' : 'vymen', id: x.id }; return bezProudu(x.id) || krokVen(z, x.id); }
  x = f('koroze'); if (x) { const k = koliduje(z, 'deska').filter(i => prv(z, i).druh === 'odklop' || i === 'krytK'); return bezProudu('deska') || (k.length ? krokVen(z, k[0]) : { akce: 'otri', id: 'deska' }); }
  const kryt = KRYT[z.typ];
  if (f('prach')) return je(z, kryt) ? bezProudu(kryt) || krokVen(z, kryt) : { akce: 'foukni', id: chlazene(z) ? 'chladic' : 'valecek' };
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
  max: { n: ['hraní na maximum', 'maxed-out gaming'], rec: [['Rozpočet mám velký a očekávání ještě větší. Chci nejrychlejší stroj v ulici.', 'My budget is big and my expectations are bigger. I want the fastest rig on the street.']], cpu: 120, gpu: 125, ram: 64, disk: 2000, rozpocet: [61000, 70000] },
  stream: { n: ['streamování', 'streaming'], rec: [['Streamuju a počítač je pořád v záběru. Ať je silný a ať svítí {b}!', 'I stream and the PC is always in the shot. Make it strong and make it glow {b}!']], cpu: 85, gpu: 88, ram: 32, disk: 1000, rgb: 4, rozpocet: [33500, 39500] }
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
const cenaSestavy = s => SESTAVA.reduce((c, k) => c + (DILY[s[k]]?.cena ?? 0) * (k === 'ram' ? 2 : 1), 0) + DILY[s.vent || 'vent-2'].cena * 2;   // dva ventilátory
const vykonSestavy = s => { const c = DILY[s.cpu]?.vykon ?? 0, g = DILY[s.gpu]?.vykon ?? 0; return { hry: Math.round(Math.min(g, c * 1.15) * .85 + Math.max(g, c) * .15), prace: Math.round(c * .8 + (DILY[s.ram]?.gb ?? 0) * .6 + (DILY[s.disk]?.rychlost ?? 0) * 4) }; };
function splneni(s, u) { const ram = (DILY[s.ram]?.gb ?? 0) * 2; return [[KAT.cpu, DILY[s.cpu]?.vykon >= u.cpu], [KAT.gpu, DILY[s.gpu]?.vykon >= u.gpu], [['Paměť aspoň {x} GB', 'Memory at least {x} GB'], ram >= u.ram, { x: u.ram }], [['Disk aspoň {x} GB', 'Drive at least {x} GB'], (DILY[s.disk]?.gb ?? 0) >= u.disk, { x: u.disk }], ...(u.rgb ? [[['Svítících kusů aspoň {x}', 'At least {x} glowing pieces'], pocetRgb(s) >= u.rgb, { x: u.rgb }]] : [])]; }
function pcZeSestavy(s) {
  const z = noveZarizeni('pc', { cpu: s.cpu, deska: s.deska, gpu: s.gpu, ram1: s.ram, ram2: s.ram, chladic: s.chladic, disk: s.disk, zdroj: s.zdroj, ventZ: s.vent || 'vent-2', ventP: s.vent || 'vent-2', cmos: 'cmos-1', kond: 'kond-1', skrin: s.skrin });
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
const OD_UROVNE = { tel: 2, tisk: 2, ntb: 3, retro: 3, kon: 4, hod: 4, dron: 5, kava: 3, vys: 4, tv: 5, kolo: 5, auto: 4 }, typyUrovne = l => ['pc', 'pc', ...Object.keys(OD_UROVNE).filter(k => l >= OD_UROVNE[k]).flatMap(k => ['tel', 'ntb', 'kon'].includes(k) ? [k, k] : [k])];
function novaZakazka(S, vynut = {}) {
  const l = uroven(S), typy = typyUrovne(l);
  const typ = vynut.typ || (vynut.zavada && zavada(vynut.zavada).typ) || vyber(typy), k = zakaznik(vynut.povaha);
  const mar = typeof umi === 'function' && umi(S, 'marek') ? 1.1 : 1; if (typ === 'stavba') { const m = Object.keys(UCELY).filter(x => x !== 'max' || l >= 6).filter(x => !['strih', 'stream'].includes(x) || l >= 5), ucel = vynut.ucel || vyber(m), u = UCELY[ucel]; const barva = u.rgb && vyber(['modra', 'cervena', 'zelena', 'fialova', 'bila']); if (barva) k.b = BARVY_RGB[barva].n;
    return { id: citac++, typ, k, ucel, barva, rec: vyber(u.rec), ahoj: vyber(POVAHY[k.povaha].ahoj.slice(0, 1)), rozpocet: Math.round(mezi(...u.rozpocet) * mar / 100) * 100, stav: 'novy', den: S.den, termin: S.den + 4, zapis: [], z: null }; }
  const mozne = ZAVADY.filter(x => x.typ === typ && (!x.mik || S.vyl.mikroskop) && x.lvl <= Math.max(1, l - (OD_UROVNE[typ] ? OD_UROVNE[typ] - 1 : 0)) && !(S.posledni || []).includes(x.id)), seznam = mozne.length ? mozne : ZAVADY.filter(x => x.typ === typ && x.lvl === 1 && !x.mik);
  let s = R.n() * seznam.reduce((a, x) => a + x.vaha, 0), f = seznam.find(x => (s -= x.vaha) < 0) || seznam[0]; if (vynut.zavada) f = zavada(vynut.zavada);
  const z = nove(typ, l); f.uprav(z); if (chlazene(z) && f.op[0] !== 'cisteni') z.prach = mezi(0, .3);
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
  if (S.vyl.kavovar) h += .25; if (zk.mikroQ !== undefined) { if (zk.mikroQ < .75) { h -= .5; d.push(['Spoje na desce nejsou moc hezké', 'The joints on the board are not pretty']); } else if (zk.mikroQ > .92) { h += .5; d.push(['Práce jako od hodináře', 'Work like a watchmaker’s']); } }
  return { h: Math.round(omez(h, 1, 5) * 2) / 2, d };
}
const plnych = S => S.zakazky.filter(z => !z.zavod).length;
const uroven = S => { let l = 1; while (S.xp >= XP(l + 1)) l++; return l; };
const XP = l => l <= 1 ? 0 : [0, 0, 60, 210, 440, 780, 1280, 1950, 2850][l] ?? 2850 + (l - 8) * 1100;
const kapacita = S => S.vyl.regal2 ? 8 : S.vyl.regal ? 5 : 3;
const povest = S => S.recenze.length ? S.recenze.reduce((a, r) => a + r.h, 0) / S.recenze.length : 0;
const najem = S => S.den < 3 ? 0 : 250 + uroven(S) * 90 + (S.vyl.brigadnik ? 450 : 0);

// Rok má čtyři týdny: zima, jaro, léto, podzim
const obdobi = den => Math.floor((den - 1) / 7) % 4, OBDOBI = [['zima', 'winter'], ['jaro', 'spring'], ['léto', 'summer'], ['podzim', 'autumn']];
const novaHra = () => ({ v: 1, den: 1, cas: 540, penize: 4500, xp: 0, vyl: {}, sklad: { 'pasta': 4 }, objednavky: [], zakazky: [], recenze: [], reklamace: [], bazar: [], prodej: [], stat: { opraveno: 0, prijem: 0, postaveno: 0, prodano: 0 }, dnes: { prijem: 0, dily: 0, hotovo: 0 }, posledni: [], volna: false });

// ---------- Bazar ----------
function hodnotaZ(z) { return z.typ === 'pc' ? Math.round(Object.values(z.prvky).reduce((a, e) => a + (DILY[e.dil]?.cena ?? 0), DILY[z.skrin].cena) * .62) : model(z.model).cena; }
function nabidkaBazaru(S) {
  const l = uroven(S), typ = vyber(typyUrovne(Math.max(2, l)).filter(x => x !== 'auto')), z = nove(typ, l), f = vyber(ZAVADY.filter(x => x.typ === typ && (!x.mik || S.vyl.mikroskop))); f.uprav(z); if (chlazene(z)) z.prach = Math.max(z.prach, mezi(.2, .8));
  const c = hodnotaZ(z); return { id: citac++, z, zavada: f.id, hodnota: c, cena: Math.round(c * mezi(.4, .6) * (typeof umi === 'function' && umi(S, 'karel') ? .9 : 1) / 50) * 50, rec: vyber(f.rec), kdo: zakaznik() };
}
// Pravděpodobnost, že se vystavený kus za den prodá
const sanceProdeje = (cena, hodnota, pov) => omez(1.55 - cena / hodnota * 1.15 + (pov - 3) * .08, .02, .95);

if (typeof module !== 'undefined') module.exports = { R, vyber, mezi, omez, zakaznik, SCHEMA, PRV, prv, je, zdravy, dil, koliduje, chybiPod, noveZarizeni, nahodnePC, nahodnyMobil, nahodnyNotebook, nahodnaKonzole, sit230, nove, nazevZ, ZAVADY, zavada, prace, nabidkaPraci, kompatibilni, standard, potrebaW, vyjmi, vloz, vymen, nebezpeci, teplota, zapni, diagnostika, napeti, nedostatky, vPoradku, krokVen, krokDovnitr, dalsiKrok, UCELY, SESTAVA, kontrolaSestavy, cenaSestavy, vykonSestavy, splneni, pcZeSestavy, novaZakazka, odpovedNaCenu, hodnoceni, uroven, XP, kapacita, povest, najem, novaHra, hodnotaZ, nabidkaBazaru, sanceProdeje, nabiji, obdobi, OBDOBI, NOVE, plnych, potrebaMv, OC_MAX, MV_MAX, pocetRgb, rgbZ, BARVY_RGB, skoreZ, souperi, jeZavod, vysledekZavodu, CENY_ZAVODU, UCEL_ZAVOD, ucelZ, noveJine, kusZ, KRYT, CISTI, chlazene, odpoj, podProudem, typyUrovne, OD_UROVNE };
