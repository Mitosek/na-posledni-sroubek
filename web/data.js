// Texty jsou dvojice [česky, anglicky]. {x} se doplní, {muž|žena} vybere tvar podle zákazníka.
const JAZYK = { j: 'cs' };
const t = (p, v = {}) => (Array.isArray(p) ? p[JAZYK.j === 'cs' ? 0 : 1] : String(p ?? ''))
  .replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, z) => v.zena ? z : m).replace(/\{(\w+)\}/g, (c, k) => k in v ? (Array.isArray(v[k]) ? t(v[k], v) : v[k]) : c);

const NASTROJE = [
  { id: 'ruka', n: ['Ruka', 'Hand'], p: ['Vyndává a vkládá díly, odpojuje kabely.', 'Removes and fits parts, unplugs cables.'] },
  { id: 'ph2', n: ['Šroubovák PH2', 'PH2 screwdriver'], p: ['Velké křížové šrouby ve stolním počítači.', 'Large Phillips screws in desktop PCs.'] },
  { id: 'ph0', n: ['Šroubovák PH0', 'PH0 screwdriver'], p: ['Drobné křížové šroubky v noteboocích a mobilech.', 'Tiny Phillips screws in laptops and phones.'] },
  { id: 'p2', n: ['Pentalobe P2', 'Pentalobe P2'], p: ['Pětihranné šroubky na spodní hraně mobilů.', 'Five-point screws on the bottom edge of phones.'] },
  { id: 'packa', n: ['Plastová páčka', 'Plastic spudger'], p: ['Vypáčí kryty, konektory a baterie bez zkratu.', 'Pries covers, connectors and batteries without shorting anything.'] },
  { id: 'pinzeta', n: ['Pinzeta', 'Tweezers'], p: ['Na malé díly, třeba kameru nebo baterii BIOSu.', 'For small parts such as cameras or the BIOS battery.'] },
  { id: 'horko', n: ['Horkovzduch', 'Heat gun'], p: ['Drž nad displejem, dokud lepidlo nezměkne (70 až 95 °C).', 'Hold over the display until the glue softens (70 to 95 °C).'] },
  { id: 'trsatko', n: ['Trsátko', 'Opening pick'], p: ['Projede změklé lepidlo kolem displeje.', 'Slices softened glue around the display.'] },
  { id: 'lepidlo', n: ['Lepicí páska', 'Adhesive'], p: ['Nové lepidlo pod displej, než ho zavřeš.', 'Fresh adhesive before you close the display.'] },
  { id: 'multimetr', n: ['Multimetr', 'Multimeter'], p: ['Měří napětí a průchodnost. Klikni na díl nebo konektor.', 'Measures voltage and continuity. Click a part or connector.'] },
  { id: 'pajka', n: ['Páječka', 'Soldering iron'], p: ['Drž na součástce a pusť v zeleném pásmu.', 'Hold on the component and release in the green zone.'] },
  { id: 'hadrik', n: ['Hadřík s lihem', 'Alcohol wipe'], p: ['Setře starou pastu a vyčistí korozi.', 'Wipes off old thermal paste and cleans corrosion.'] },
  { id: 'pasta', n: ['Teplovodivá pasta', 'Thermal paste'], p: ['Drž na procesoru a pusť, až bude kapka akorát.', 'Hold over the CPU and release when the blob is just right.'] },
  { id: 'vzduch', n: ['Stlačený vzduch', 'Compressed air'], p: ['Drž a vyfoukej prach z chlazení a z konektorů.', 'Hold to blow dust out of coolers and ports.'] }
];
const NASTROJ = Object.fromEntries(NASTROJE.map(n => [n.id, n]));

// ---------- Katalog dílů ----------
const KAT = {
  skrin: ['Skříň', 'Case'], deska: ['Základní deska', 'Motherboard'], cpu: ['Procesor', 'CPU'], chladic: ['Chladič', 'CPU cooler'], ram: ['Paměť', 'Memory'],
  gpu: ['Grafická karta', 'Graphics card'], zdroj: ['Zdroj', 'Power supply'], disk: ['Disk', 'Drive'], vent: ['Ventilátor', 'Case fan'], cmos: ['Baterie BIOSu', 'BIOS battery'],
  kond: ['Kondenzátor', 'Capacitor'], pojistka: ['Pojistka', 'Fuse'], displej: ['Displej', 'Display'], baterie: ['Baterie', 'Battery'], kamera: ['Fotoaparát', 'Camera'],
  port: ['Nabíjecí konektor', 'Charging port'], repro: ['Reproduktor', 'Speaker'], klavesnice: ['Klávesnice', 'Keyboard'], ventilator: ['Ventilátor notebooku', 'Laptop fan'],
  jack: ['Napájecí konektor', 'Power jack'], ventK: ['Ventilátor konzole', 'Console fan'], zdrojK: ['Zdroj konzole', 'Console power supply'], mech: ['Disková mechanika', 'Disc drive'], hdmi: ['Konektor HDMI', 'HDMI port'], sodimm: ['Paměť do notebooku', 'Laptop memory'], m2: ['Disk M.2', 'M.2 drive'], pasta: ['Teplovodivá pasta', 'Thermal paste'],
  motor: ['Motorek dronu', 'Drone motor'], vrtule: ['Vrtule', 'Propeller'], gps: ['Modul GPS', 'GPS module'], senzor: ['Snímač tepu', 'Heart rate sensor'], korunka: ['Korunka', 'Crown'], toner: ['Toner', 'Toner'], valecek: ['Podávací váleček', 'Feed roller'], pec: ['Zapékací jednotka', 'Fuser unit'], trafo: ['Napájecí modul', 'Power module'], slot: ['Slot na kazety', 'Cartridge slot'], ovladac: ['Ovladač', 'Controller'],
  pneu: ['Pneumatika', 'Tyre'], motorK: ['Kolo s motorem', 'Motor wheel'], brzda: ['Brzdové destičky', 'Brake pads'], plyn: ['Páčka plynu', 'Throttle'], svetlo: ['Přední světlo', 'Headlight'],
  cerpadlo: ['Čerpadlo', 'Water pump'], bojler: ['Topné těleso', 'Heating element'], sparka: ['Spařovací jednotka', 'Brew unit'], mlynek: ['Mlýnek', 'Grinder'], tesneni: ['Těsnění', 'Seal ring'],
  zdrojT: ['Napájecí deska', 'Power board'], ledT: ['LED podsvícení', 'LED backlight'], tcon: ['Deska T-CON', 'T-CON board'],
  akuA: ['Autobaterie', 'Car battery'], pojA: ['Pojistka zásuvky a rádia', 'Radio and socket fuse'], zarA: ['Žárovka světlometu', 'Headlight bulb'], alt: ['Alternátor', 'Alternator'], radio: ['Autorádio', 'Car radio'], budik: ['Přístrojový štít', 'Instrument cluster'], batKl: ['Baterie do klíčku', 'Key fob battery'],
  kartac: ['Hlavní kartáč', 'Main brush'], bocni: ['Boční kartáček', 'Side brush'], filtr: ['Filtr', 'Filter'], saci: ['Sací motor', 'Suction motor'], kolecko: ['Hnací kolečko', 'Drive wheel'], lidar: ['Laserový senzor', 'Laser sensor']
};
const KVALITA = [null, ['levný', 'budget'], ['standardní', 'standard'], ['prémiový', 'premium']];
const KVALITA_N = [null, ['neoriginál', 'aftermarket'], ['ověřená náhrada', 'trusted copy'], ['originál', 'original']];
const DILY = {};
const pridej = (kat, q, cena, n, o = {}) => { const id = o.id || `${kat}-${Object.values(DILY).filter(d => d.kat === kat).length + 1}`; DILY[id] = { id, kat, q, cena, n, ...o }; };

pridej('cpu', 1, 1900, 'Zornix R3 310', { patice: 'Z4', vykon: 45, tdp: 65 });
pridej('cpu', 2, 3600, 'Zornix R5 560', { patice: 'Z4', vykon: 70, tdp: 65 });
pridej('cpu', 3, 6400, 'Zornix R7 780', { patice: 'Z4', vykon: 95, tdp: 105 });
pridej('cpu', 2, 5200, 'Kvantum C5-14', { patice: 'K7', vykon: 88, tdp: 65 });
pridej('cpu', 3, 9800, 'Kvantum C7-17', { patice: 'K7', vykon: 122, tdp: 125 });
pridej('cpu', 3, 14900, 'Kvantum C9-19', { patice: 'K7', vykon: 160, tdp: 170 });
pridej('deska', 1, 1390, 'Základna Z4 Eco', { patice: 'Z4', ddr: 'DDR4', format: 'mATX', barva: 0x1d5b3a });
pridej('deska', 2, 1990, 'Plošňák Z4', { patice: 'Z4', ddr: 'DDR4', format: 'ATX', barva: 0x16324a });
pridej('deska', 3, 3190, 'Plošňák Z4 Pro', { patice: 'Z4', ddr: 'DDR4', format: 'ATX', barva: 0x17191c });
pridej('deska', 1, 2790, 'Základna K7 Eco', { patice: 'K7', ddr: 'DDR5', format: 'mATX', barva: 0x1d5b3a });
pridej('deska', 2, 3990, 'Plošňák K7', { patice: 'K7', ddr: 'DDR5', format: 'ATX', barva: 0x16324a });
pridej('deska', 3, 6900, 'Plošňák K7 Max', { patice: 'K7', ddr: 'DDR5', format: 'ATX', barva: 0x17191c });
pridej('ram', 1, 550, 'Paměťák DDR4 8 GB', { ddr: 'DDR4', gb: 8, barva: 0x1c6b41 });
pridej('ram', 2, 1090, 'Rychlík DDR4 16 GB', { ddr: 'DDR4', gb: 16, barva: 0x2b2f36 });
pridej('ram', 2, 1650, 'Rychlík DDR5 16 GB', { ddr: 'DDR5', gb: 16, barva: 0x2b2f36 });
pridej('ram', 3, 3150, 'Expres DDR5 32 GB', { ddr: 'DDR5', gb: 32, barva: 0xb3262a });
pridej('gpu', 1, 2600, 'Grafon 30', { vykon: 32, tdp: 75, delka: 1.95, barva: 0x2a2d31 });
pridej('gpu', 2, 6900, 'Grafon 60', { vykon: 64, tdp: 160, delka: 2.4, barva: 0x1e2226 });
pridej('gpu', 2, 12900, 'Grafon 75 XT', { vykon: 90, tdp: 220, delka: 2.65, barva: 0x3a3f45 });
pridej('gpu', 3, 23900, 'Pixelon 90', { vykon: 130, tdp: 320, delka: 2.95, barva: 0xd9dcde });
pridej('zdroj', 1, 890, 'Voltík 450 W', { w: 450 });
pridej('zdroj', 2, 1490, 'Voltík 550 W Bronz', { w: 550 });
pridej('zdroj', 3, 2690, 'Blesk 750 W Zlato', { w: 750 });
pridej('zdroj', 3, 4490, 'Blesk 1000 W Platina', { w: 1000 });
pridej('chladic', 1, 390, 'Vánek 92', { vyska: 1.25, odvod: 80, hluk: 2 });
pridej('chladic', 2, 990, 'Vichr 120', { vyska: 1.5, odvod: 160, hluk: 1 });
pridej('chladic', 3, 1990, 'Severák Duo', { vyska: 1.6, odvod: 260, hluk: 0 });
pridej('disk', 1, 890, 'Ploten HDD 1 TB', { gb: 1000, rychlost: 1, hdd: true });
pridej('disk', 2, 990, 'Svižník SSD 500 GB', { gb: 500, rychlost: 3 });
pridej('disk', 2, 1690, 'Svižník SSD 1 TB', { gb: 1000, rychlost: 3 });
pridej('disk', 3, 3290, 'Svižník Pro SSD 2 TB', { gb: 2000, rychlost: 4 });
pridej('vent', 1, 190, 'Větrník 120', { hluk: 1 });
pridej('vent', 3, 390, 'Větrník Ticho 120', { hluk: 0 });
pridej('skrin', 1, 890, 'Bedna Basic', { format: 'mATX', maxGpu: 2.7, maxChladic: 1.55, barva: 0x26292d, vzhled: 'plech' });
pridej('skrin', 2, 1790, 'Bedna Sklo', { format: 'ATX', maxGpu: 3.05, maxChladic: 1.65, barva: 0x1b1d20, vzhled: 'sklo' });
pridej('skrin', 3, 2990, 'Bedna Aero Bílá', { format: 'ATX', maxGpu: 3.05, maxChladic: 1.65, barva: 0xdfe3e6, vzhled: 'sklo' });
pridej('cmos', 2, 45, ['Knoflíková baterie CR2032', 'CR2032 coin cell']);
pridej('kond', 2, 35, ['Kondenzátor 1000 µF', '1000 µF capacitor']);
pridej('pojistka', 2, 25, ['SMD pojistka 3 A', '3 A SMD fuse']);
pridej('pasta', 2, 180, ['Pasta Mrazík, 5 dávek', 'Mrazík paste, 5 doses'], { davky: 5, id: 'pasta' });
pridej('hdmi', 2, 190, ['Konektor HDMI', 'HDMI port']);
pridej('sodimm', 1, 650, 'Paměťák SO-DIMM 8 GB', { gb: 8 });
pridej('sodimm', 2, 1190, 'Rychlík SO-DIMM 16 GB', { gb: 16 });
pridej('m2', 1, 890, 'Svižník M.2 500 GB', { gb: 500 });
pridej('m2', 2, 1690, 'Svižník M.2 1 TB', { gb: 1000 });

// Díly pro vlastní stroje: vodní chlazení a podsvícení
pridej('chladic', 3, 3490, ['Ledovec 240, vodní', 'Ledovec 240 liquid'], { id: 'voda-1', vyska: 1.45, odvod: 330, hluk: 0, voda: 1 });
pridej('chladic', 3, 4990, ['Ledovec Duha 240, vodní', 'Ledovec Duha 240 liquid'], { id: 'voda-2', vyska: 1.45, odvod: 380, hluk: 0, voda: 1, rgb: 1 });
pridej('ram', 3, 1490, 'Duha DDR4 16 GB', { id: 'ram-rgb4', ddr: 'DDR4', gb: 16, barva: 0x1b1d20, rgb: 1 });
pridej('ram', 3, 3690, 'Duha DDR5 32 GB', { id: 'ram-rgb5', ddr: 'DDR5', gb: 32, barva: 0x1b1d20, rgb: 1 });
pridej('vent', 3, 590, 'Větrník Duha 120', { id: 'vent-rgb', hluk: 0, rgb: 1 });
pridej('gpu', 3, 34900, 'Pixelon 95 Titan', { id: 'gpu-titan', vykon: 165, tdp: 420, delka: 3.0, barva: 0x24272c, rgb: 1 });

const MODELY = {
  tel: [
    { id: 'boruvka12', n: 'Borůvka 12', k: 1, cena: 7900, barva: 0x31548f, kamer: 2 },
    { id: 'boruvka15', n: 'Borůvka 15 Pro', k: 1.6, cena: 17900, barva: 0x8d8579, kamer: 3 },
    { id: 'sutr9', n: 'Šutr Note 9', k: .65, cena: 4200, barva: 0x2d3331, kamer: 2 },
    { id: 'hvezdon', n: 'Hvězdon S3', k: 1.15, cena: 9900, barva: 0x7b3148, kamer: 3 },
    { id: 'tabule', n: 'Tabule 10', k: 1.35, cena: 11900, barva: 0x9aa3aa, kamer: 2, tablet: true }
  ],
  ntb: [
    { id: 'laptam', n: 'LapTam 14', k: .8, cena: 8900, barva: 0x3c4147 },
    { id: 'herkules', n: 'Herkules GX 16', k: 1.45, cena: 24900, barva: 0x191b1f },
    { id: 'tlapka', n: 'Tlapka Air', k: 1.2, cena: 19900, barva: 0xb9bfc4 }
  ],
  kon: [
    { id: 'hraj5', n: 'HrajStanice 5', k: 1, cena: 11900, barva: 0xe6e9eb },
    { id: 'kostka', n: 'Kostka X', k: 1.1, cena: 12900, barva: 0x1b1d20 }
  ],
  dron: [{ id: 'kuryr4', n: 'Kurýr 4', k: 1, cena: 14900, barva: 0xd9762b }, { id: 'vazka', n: 'Vážka Mini', k: .7, cena: 8900, barva: 0xd5d9dc }],
  hod: [{ id: 'tiktak3', n: 'TikTak 3', k: 1, cena: 6900, barva: 0x2b2f34 }, { id: 'puls', n: 'Puls Sport', k: .75, cena: 4900, barva: 0xc8503a }],
  tisk: [{ id: 'papirak', n: 'Papírák 210', k: 1, cena: 4900, barva: 0xe0e2e2 }, { id: 'kancelot', n: 'Kancelot Pro', k: 1.4, cena: 8900, barva: 0x3a3f46 }],
  retro: [{ id: 'hrajtron', n: 'Hrajtron 8', k: 1, cena: 3900, barva: 0xcdc6b8 }, { id: 'mega16', n: 'Megabox 16', k: 1.2, cena: 4700, barva: 0x26282d }],
  kava: [{ id: 'kafomat', n: 'Kafomat Duo', k: 1, cena: 8900, barva: 0x2b2e33 }, { id: 'espresko', n: 'Espresko Mini', k: .75, cena: 5900, barva: 0xb3262a }],
  vys: [{ id: 'smejdil', n: 'Smejdil S2', k: 1, cena: 7900, barva: 0xe6e8ea }, { id: 'prachulka', n: 'Prachulka', k: .75, cena: 5400, barva: 0x26292e }],
  auto: [{ id: 'zabka', n: 'Žabka 602', k: 1, cena: 58000, barva: 0x6f9a4a }, { id: 'beruska', n: 'Beruška Cabrio', k: 1.35, cena: 129000, barva: 0xb3262a }, { id: 'tatranka', n: 'Tatranka 900', k: 1.6, cena: 189000, barva: 0x2f5f8a }],
  tv: [{ id: 'telka43', n: 'Telka 43', k: 1, cena: 9900, barva: 0x1b1d20 }, { id: 'obrazovka55', n: 'Obrazovka 55 Pro', k: 1.5, cena: 17900, barva: 0x33373c }],
  kolo: [{ id: 'svist', n: 'Svist City', k: 1, cena: 11900, barva: 0x2b2f34 }, { id: 'blecha', n: 'Blecha 300', k: .8, cena: 8900, barva: 0x2f7d5a }]
};
const CENY = { tel: { displej: 2300, baterie: 650, kamera: 1200, port: 390, repro: 290, deska: 4900 }, ntb: { displej: 2700, baterie: 1300, klavesnice: 1050, ventilator: 560, jack: 340, deska: 6500 }, kon: { ventK: 620, zdrojK: 1450, mech: 1700, deska: 5900 }, dron: { motor: 480, vrtule: 120, baterie: 1400, kamera: 2600, gps: 620, deska: 3900 }, hod: { displej: 1900, baterie: 420, senzor: 560, korunka: 240, deska: 2600 }, tisk: { toner: 890, valecek: 240, pec: 1250, deska: 1700 }, retro: { trafo: 490, slot: 320, ovladac: 390, deska: 1400 }, kava: { cerpadlo: 620, bojler: 890, sparka: 980, mlynek: 1150, tesneni: 90, deska: 1900 }, vys: { baterie: 1100, kartac: 390, bocni: 120, filtr: 190, saci: 1250, kolecko: 560, lidar: 1450, deska: 2400 }, auto: { akuA: 1900, pojA: 25, zarA: 140, alt: 3400, radio: 1650, budik: 2100, batKl: 45, deska: 5200 }, tv: { zdrojT: 1350, ledT: 980, tcon: 1150, repro: 420, deska: 3200 }, kolo: { baterie: 3900, motorK: 2900, pneu: 420, brzda: 190, plyn: 340, svetlo: 290, port: 260, deska: 2200 } };
for (const typ of Object.keys(CENY)) for (const m of MODELY[typ]) for (const [kat, c] of Object.entries(CENY[typ])) for (const [q, k] of [[1, .55], [2, 1], [3, 1.55]])
  if (!(kat === 'deska' && q === 1)) pridej(kat, q, Math.round(c * m.k * k / 10) * 10, [`${KAT[kat][0]} ${m.n}`, `${m.n} ${KAT[kat][1].toLowerCase()}`], { id: `${m.id}-${kat}-${q}`, model: m.id });
const model = id => Object.values(MODELY).flat().find(m => m.id === id);

// ---------- Vylepšení ----------
const VYLEPSENI = [
  { id: 'aku', sk: 0, cena: 1490, n: ['Aku šroubovák', 'Electric screwdriver'], p: ['Jedním kliknutím povolí nebo utáhne všechny šroubky dílu.', 'One click undoes or tightens every screw of a part.'] },
  { id: 'esd', sk: 0, cena: 990, n: ['Antistatická podložka', 'Antistatic mat'], p: ['Náramek už nemusíš nasazovat, statika dílům neublíží.', 'No wrist strap needed, static can no longer harm parts.'] },
  { id: 'podlozka', sk: 0, cena: 2400, n: ['Nahřívací podložka', 'Heating pad'], p: ['Prohřeje mobil přesně na 85 °C a nepřepálí ho.', 'Warms phones to exactly 85 °C and never overheats them.'] },
  { id: 'stanice', sk: 0, cena: 2900, n: ['Pájecí stanice', 'Soldering station'], p: ['Drží teplotu, zelené pásmo při pájení je skoro dvakrát širší.', 'Holds its temperature, the green zone is almost twice as wide.'] },
  { id: 'mikroskop', sk: 0, cena: 16900, n: ['Mikroskop', 'Microscope'], p: ['Otevře těžké opravy na čipech. Zkraty, uvolněné čipy a přerušené cesty, které jinde odmítli. Platí se za ně nejvíc.', 'Unlocks hard chip repairs: shorts, loose chips and broken traces others turned down. They pay the most.'] },
  { id: 'ultrazvuk', sk: 0, cena: 4900, n: ['Ultrazvuková čistička', 'Ultrasonic cleaner'], p: ['Korozi po vodě vyčistí najednou a beze zbytku.', 'Removes water corrosion in one go.'] },
  { id: 'termo', sk: 0, cena: 5900, n: ['Termokamera', 'Thermal camera'], p: ['Při zkoušce ukáže nejteplejší místo a napoví, kde je závada.', 'Shows the hottest spot during tests and hints at the fault.'] },
  { id: 'regal', sk: 1, cena: 1200, n: ['Větší regál', 'Bigger shelf'], p: ['Místo na 5 zakázek místo 3.', 'Room for 5 jobs instead of 3.'] },
  { id: 'regal2', sk: 1, cena: 3200, po: 'regal', n: ['Druhý regál', 'Second shelf'], p: ['Místo na 8 zakázek.', 'Room for 8 jobs.'] },
  { id: 'lavice', sk: 1, cena: 900, n: ['Lavička pro zákazníky', 'Customer bench'], p: ['Zákazníci čekají dvakrát déle.', 'Customers wait twice as long.'] },
  { id: 'neon', sk: 1, cena: 2600, n: ['Světelný nápis', 'Neon sign'], p: ['Přijde víc zákazníků.', 'Brings in more customers.'] },
  { id: 'kavovar', sk: 1, cena: 3500, n: ['Kávovar', 'Coffee machine'], p: ['Spokojenější zákazníci a vyšší spropitné.', 'Happier customers and bigger tips.'] },
  { id: 'brigadnik', sk: 1, cena: 14900, n: ['Brigádník Ondra', 'Ondra, the helper'], p: ['Na jedno kliknutí složí rozebrané zařízení. Bere 450 Kč na den.', 'Puts a taken-apart device back together in one click. Costs 450 Kč a day.'] },
  { id: 'akvarium', sk: 1, cena: 9900, n: ['Akvárium', 'Aquarium'], p: ['Pět rybiček, které nikdy nic nepotřebují.', 'Five fish who never need anything.'] },
  { id: 'automat', sk: 1, cena: 24900, n: ['Herní automat', 'Arcade machine'], p: ['Pýcha každé dílny. A má v sobě tvoji hru.', 'The pride of any workshop.'] },
  { id: 'kytka', sk: 1, cena: 450, n: ['Monstera v květináči', 'Potted monstera'], p: ['Jen pro radost. A trochu kyslíku.', 'Just for joy. And a bit of oxygen.'] },
  { id: 'plakat', sk: 1, cena: 290, n: ['Plakát Dron kurýr', 'Drone courier poster'], p: ['Výzdoba na zeď.', 'Wall decoration.'] }
];

// ---------- Zákazníci ----------
const POVAHY = {
  babicka: { zena: null, vek: 'stary', k: 1.0, trp: 1.6, spr: 1.4,
    ahoj: [['Dobrý den, zlatíčko. Vnuk říkal, že tady to spravíte.', 'Hello, dear. My grandson says you can fix this.'], ['Dobrý den, já těmhle krámům vůbec nerozumím.', 'Good day, I do not understand these gadgets at all.']],
    ano: ['Tak dobře, vy tomu rozumíte.', 'All right then, you know best.'], ne: ['Tolik? To si radši koupím nové brýle.', 'That much? I would rather buy new glasses.'],
    super: ['Vy jste poklad! Příště vám přinesu buchtu.', 'So clever! Next time I am bringing you a cake.'] },
  hrac: { vek: 'mlady', k: 1.25, trp: .8, spr: 1,
    ahoj: [['Čau, večer máme turnaj a tohle se stane teď.', 'Hey, tournament tonight and this happens now.'], ['Nazdar, potřebuju to zpátky co nejdřív, tým čeká.', 'Hi, I need this back soon, my team is waiting.']],
    ano: ['Ber to, hlavně ať to jede.', 'Take it, just make it run.'], ne: ['Za to mám půlku nový grafiky, díky.', 'That is half a new graphics card, thanks.'],
    super: ['Paráda, jede to jak z krabice!', 'Awesome, runs like new!'] },
  student: { vek: 'mlady', k: .85, trp: 1.1, spr: .6,
    ahoj: [['Ahoj, mám tam seminárku a odevzdávám ji zítra.', 'Hi, my essay is on there and it is due tomorrow.'], ['Dobrý den, moc peněz nemám, ale bez tohohle nedám školu.', 'Hello, I am a bit broke, but I cannot study without it.']],
    ano: ['Dobře, to ještě dám dohromady.', 'OK, I can scrape that together.'], ne: ['To je celá moje brigáda, to nedám.', 'That is my whole paycheck, I cannot.'],
    super: ['Díky moc, zachránili jste mi semestr!', 'Thank you, you saved my semester!'] },
  manazer: { vek: 'stredni', k: 1.5, trp: .7, spr: 1.3,
    ahoj: [['Dobrý den, za hodinu mám poradu. Zvládnete to rychle?', 'Good day, I have a meeting in an hour. Can you be quick?'], ['Dobrý den, cenu neřeším, potřebuju, aby to fungovalo.', 'Hello, price is not the issue, I need it working.']],
    ano: ['Souhlasím, pošlete mi účet.', 'Agreed, send me the bill.'], ne: ['To mi nepřipadá přiměřené. Půjdu jinam.', 'That does not seem reasonable. I will go elsewhere.'],
    super: ['Profesionální práce. Doporučím vás v kanceláři.', 'Professional work. I will recommend you at the office.'] },
  kutil: { vek: 'stredni', k: .95, trp: 1.3, spr: .9,
    ahoj: [['Zdravím, už jsem to doma zkoušel{|a} spravit {sám|sama}, a nic.', 'Hi, I tried to fix it myself at home. No luck.'], ['Dobrej, já bych si to udělal{|a}, ale nemám to správný nářadí.', 'Hello, I would do it myself, but I lack the right tools.']],
    ano: ['No jo, za poctivou práci se platí.', 'Fair enough, honest work costs money.'], ne: ['Za tolik? To si to radši spájím doma.', 'For that much? I will solder it at home.'],
    super: ['Čistá práce, i šroubky sedí. Klobouk dolů.', 'Clean work, every screw in place. Hats off.'] },
  influencer: { vek: 'mlady', k: 1.3, trp: .6, spr: 1.1,
    ahoj: [['Ahoj! Bez tohohle nemůžu nic natočit, chápeš to?', 'Hi! I cannot film anything without this, can you imagine?'], ['Čauky, za dvě hodiny jedu stream a tohle mi nejede.', 'Hey, I am streaming in two hours and this is dead.']],
    ano: ['Jasně, dej to na účet spolupráce. Ne, dělám si srandu, platím.', 'Sure, put it on my collab account. Kidding, I will pay.'], ne: ['Tak to ne, na to by mi nedali ani lajk.', 'No way, that would not get a single like.'],
    super: ['Boží! Hodím vás do storíčka.', 'Amazing! You are going in my story.'] }
};
const JMENA = { m: ['Petr', 'Tomáš', 'Jakub', 'Ondřej', 'Vojta', 'Karel', 'Marek', 'Filip', 'Josef', 'David', 'Radek', 'Milan'], z: ['Jana', 'Tereza', 'Lucie', 'Eliška', 'Věra', 'Barbora', 'Kateřina', 'Hana', 'Zdena', 'Monika', 'Adéla', 'Ivana'], p: ['Kolář', 'Beran', 'Zelenka', 'Holub', 'Kučera', 'Mráz', 'Sýkora', 'Vrba', 'Jelínek', 'Tichý', 'Bureš', 'Fiala'], pz: ['Kolářová', 'Beranová', 'Zelenková', 'Holubová', 'Kučerová', 'Mrázová', 'Sýkorová', 'Vrbová', 'Jelínková', 'Tichá', 'Burešová', 'Fialová'] };
const TYPY = { auto: ['Auto', 'Car'], pc: ['Stolní počítač', 'Desktop PC'], tel: ['Mobil', 'Phone'], ntb: ['Notebook', 'Laptop'], kon: ['Konzole', 'Console'], tisk: ['Tiskárna', 'Printer'], hod: ['Chytré hodinky', 'Smartwatch'], retro: ['Retro konzole', 'Retro console'], dron: ['Dron', 'Drone'], kava: ['Kávovar', 'Coffee machine'], vys: ['Robotický vysavač', 'Robot vacuum'], tv: ['Televize', 'TV'], kolo: ['Elektrokoloběžka', 'Electric scooter'] };
if (typeof module !== 'undefined') module.exports = { JAZYK, t, NASTROJE, NASTROJ, KAT, KVALITA, KVALITA_N, DILY, MODELY, CENY, model, VYLEPSENI, POVAHY, JMENA, TYPY };
