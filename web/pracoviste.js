// Práce na stole: co hráč drží, na co míří, co se tím stane a jak to vypadá.
function vytvorPracoviste(D, H) {
  const POZ = { pc: [-2.4, .03, .35], tel: [-.55, .03, 0], ntb: [-1.2, .03, .05], kon: [-1.3, .03, .1], tab: [-1.05, .03, 0] }, MERIT = { pc: 1, tel: .24, ntb: .55, kon: .6 };
  const PODL = { pc: { r: [1.35, -2.75, 8.4, 3.35], s: [1.45, -4.35, .3, 23, .34], m: .16 }, tel: { r: [.02, -.84, 2.1, .9], s: [.08, -1.04, .085, 23, .09], m: .05 }, tab: { r: [-.2, -1.2, 3, 1.25], s: [-.15, -1.42, .1, 23, .12], m: .06 }, kon: { r: [.35, -1.66, 5, 1.9], s: [.45, -2.05, .18, 22, .18], m: .09 }, ntb: { r: [.72, -1.66, 5, 1.8], s: [.8, -2.02, .17, 22, .17], m: .09 } };
  const OPREN = { pc: { bok: [5.2, 2.2, -5.25, 1.38, 0] }, ntb: { kryt: [-1.2, 1.15, -2.55, 1.2, 0], displej: [2.7, 1.2, -2.75, 1.2, 0] }, tel: {}, tab: {}, kon: { kryt: [-1.3, 1.45, -2.75, 1.2, 0] } };
  const konf = () => z.typ === 'tel' && model(z.model).tablet ? 'tab' : z.typ;
  Object.assign(D.POHLED, { testtab: { cil: [-1.0, 0, 0], od: [-.8, 4.9, 3.2], sv: D.POHLED.tel.sv }, testkon: { cil: [-2.0, 1.5, -2.6], od: [-1.2, 6.4, 9.6], sv: D.POHLED.kon.sv }, testpc: { cil: [-2.3, 1.75, -2.6], od: [-1.5, 7.2, 11.2], sv: D.POHLED.pc.sv }, testtel: { cil: [-.52, 0, -.02], od: [-.42, 3.3, 2.1], sv: D.POHLED.tel.sv }, testntb: { cil: [-1.2, 1.15, -.5], od: [-.7, 4.2, 7.2], sv: D.POHLED.ntb.sv } });
  const stul = new T3.Group(), duchove = new T3.Group(), castice = [], pohyby = []; D.scena.add(stul); let tacek = null, sada = null, z = null, zk = null, koren = null;
  const W = { nastroj: 'ruka', naramek: false, teplo: 22, najet: null, test: null, varoval: null, get z() { return z; }, get zk() { return zk; }, get sada() { return sada; } };
  const paprsek = new T3.Raycaster(), mys = new T3.Vector2(), obsazeno = {}, box = new T3.Box3(), v3 = new T3.Vector3();
  const matZvyr = new T3.MeshBasicMaterial({ color: 0xffd23a, transparent: true, opacity: .22, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -10 }), matNap = new T3.MeshBasicMaterial({ color: 0x46e07a, transparent: true, opacity: .4, depthTest: false, depthWrite: false }), matBlok = new T3.MeshBasicMaterial({ color: 0xff4a3a, transparent: true, opacity: .45, depthTest: false, depthWrite: false });
  const obj = id => { const k = sada.kusy[id]; return k?.virt ? sada.kusy[k.virt].o : k?.o; }, N = id => prv(z, id).n;

  // ---------- Pohyb předmětů ----------
  function leti(o, poz, kv, T = .45, oblouk = .6, hotovo, pred) { const i = pohyby.findIndex(p => p.o === o); if (i >= 0) pohyby.splice(i, 1); pohyby.push({ o, a: o.position.clone(), b: poz.clone(), qa: o.quaternion.clone(), qb: kv.clone(), t: 0, T, oblouk, hotovo, pred }); }
  function mereno(o) { o.updateWorldMatrix(true, true); box.makeEmpty(); const b = new T3.Box3(); o.traverse(x => { if (x.isMesh && !x.userData.terc && x.visible) { b.setFromObject(x, true); box.union(b); } }); return box; }
  function misto(id) {
    const k = sada.kusy[id], c = PODL[konf()], p = prv(z, id), op = OPREN[konf()][id]; if (k.mat) return k.mat;
    if (op) return k.mat = { p: new T3.Vector3(op[0], op[1], op[2]), q: new T3.Quaternion().setFromEuler(new T3.Euler(op[3], op[4], 0)) };
    if (p.druh === 'sroub') { const i = SCHEMA[z.typ].filter(x => x.druh === 'sroub').indexOf(p), [x, zz, kr, n, rad] = c.s; return k.mat = { p: new T3.Vector3(x + (i % n) * kr, .085 * MERIT[z.typ] + .03, zz + Math.floor(i / n) * rad), q: new T3.Quaternion().setFromEuler(new T3.Euler(...(k.p0smer === '-x' ? [0, 0, -PI / 2] : k.p0smer === 'z' ? [-PI / 2, 0, 0] : [0, 0, 0]))) }; }
    const o = k.o, q = new T3.Quaternion().setFromEuler(new T3.Euler(...(k.lez || [0, 0, 0]))), par = o.parent, pp = o.position.clone(), qq = o.quaternion.clone(); stul.add(o); o.position.set(0, 0, 0); o.quaternion.copy(q); if (o.userData.pant) o.userData.pant.rotation.set(0, 0, 0); const b = mereno(o).clone(); par.add(o); o.position.copy(pp); o.quaternion.copy(qq);
    const w = b.max.x - b.min.x + c.m, d = b.max.z - b.min.z + c.m, [x0, z0, x1, z1] = c.r, kr = .1 * MERIT[z.typ]; let nej = null;
    hled: for (let x = x0; x + w <= x1; x += kr) for (let zz = z0; zz + d <= z1; zz += kr) if (!Object.values(obsazeno).some(r => x < r[2] && x + w > r[0] && zz < r[3] && zz + d > r[1])) { nej = [x, zz]; break hled; }
    if (!nej) nej = [x0 + Math.random() * Math.max(0, x1 - x0 - w), z0 + Math.random() * Math.max(0, z1 - z0 - d)]; obsazeno[id] = [nej[0], nej[1], nej[0] + w, nej[1] + d];
    return k.mat = { p: new T3.Vector3(nej[0] + c.m / 2 - b.min.x, .03 - b.min.y, nej[1] + c.m / 2 - b.min.z), q };
  }
  function umisti(id, hned) {
    const k = sada.kusy[id], p = prv(z, id), e = z.prvky[id], o = obj(id); if (!o) return; const T = hned ? 0 : 1;
    if (p.druh === 'kabel') { o.userData.dovnitr.visible = e.in; o.userData.ven.visible = !e.in && (!o.userData.drzi || je(z, o.userData.drzi)); if (z.typ === 'tel' && id === 'kDisp') o.visible = !je(z, 'zaves'); return; }
    if (p.druh === 'lepidlo') { o.visible = e.in; return; }
    if (p.druh === 'zapadka') { W.toc(o.userData.paka, 'x', e.in ? 0 : -1.75, T * .3); return; }
    if (p.druh === 'odklop') { const pant = o.userData.pant; W.toc(pant, 'z', e.in ? 0 : 1.95, T * .7); umisti('kDisp', hned); return; }
    o.visible = !(p.kat && !e.dil);
    if (e.in && prv(z, 'deska').nese.includes(id) && !je(z, 'deska')) { const d = sada.kusy.deska; d.o.add(o); o.position.copy(k.p0).sub(d.p0); o.quaternion.copy(k.q0); return; }
    if (p.nese) for (const x of p.nese) if (je(z, x)) { const r = sada.kusy[x]; o.add(r.o); r.o.position.copy(r.p0).sub(k.p0); r.o.quaternion.copy(r.q0); }
    if (e.in) { delete obsazeno[id]; k.mat = null; koren.attach(o); const pr = () => { if (id === 'displej' && z.typ === 'tel') W.toc(o.userData.pant, 'z', je(z, 'zaves') ? 0 : 1.95, T * .3); }; if (hned) { o.position.copy(k.p0); o.quaternion.copy(k.q0); pr(); p.nese?.forEach(x => je(z, x) && umisti(x, true)); } else leti(o, k.p0, k.q0, p.druh === 'sroub' ? .32 : .5, p.druh === 'sroub' ? .4 : 1.1, () => { pr(); prachPuf(o, .2); p.nese?.forEach(x => je(z, x) && umisti(x, true)); }); }
    else { if (id === 'displej' && z.typ === 'tel') W.toc(o.userData.pant, 'z', 0, T * .4); const m = misto(id); stul.attach(o); if (hned) { o.position.copy(m.p); o.quaternion.copy(m.q); } else leti(o, m.p, m.q, p.druh === 'sroub' ? .34 : .55, p.druh === 'sroub' ? .5 : 1.3); }
  }
  W.toc = (o, osa, uhel, T) => { if (!T) { o.rotation[osa] = uhel; return; } const i = pohyby.findIndex(p => p.o === o); if (i >= 0) pohyby.splice(i, 1); pohyby.push({ o, osa, a: o.rotation[osa], b: uhel, t: 0, T }); };

  // ---------- Položení a sklizení zařízení ----------
  W.poloz = (zakazka, zarizeni) => {
    W.uklid(); z = zarizeni; zk = zakazka; sada = POSTAV[z.typ](z); koren = sada.koren; koren.position.set(...POZ[konf()]); D.scena.add(koren); W.teplo = 22; W.naramek = W.naramek || !!H.S.vyl.esd; W.varoval = null;
    for (const [id, k] of Object.entries(sada.kusy)) if (k.o) { k.p0 = k.o.position.clone(); k.q0 = k.o.quaternion.clone(); if (prv(z, id).druh === 'sroub') k.p0smer = k.o.userData.osa; }
    const c = PODL[konf()].s, n = SCHEMA[z.typ].filter(x => x.druh === 'sroub').length, w = Math.min(n, c[3]) * c[2] + c[2] * .4, d = Math.ceil(n / c[3]) * c[4] + c[4] * .3; tacek = kvadr(D.scena, M.barva(0xe6eaec, .5, .1), w, .02, d, c[0] + w / 2 - c[2] * .7, .035, c[1] + d / 2 - c[4] * .65, .008);
    koren.add(duchove); for (const p of SCHEMA[z.typ]) umisti(p.id, true); obnovVzhled(); W.obnovDuchy(); W.vezmi(W.nastroj);
  };
  W.uklid = () => { W.vypni(true); W.drz = null; Object.keys(obsazeno).forEach(k => delete obsazeno[k]); pohyby.length = 0; if (koren) { duchove.removeFromParent(); koren.removeFromParent(); zlikviduj(koren); } zlikviduj(stul); stul.clear(); tacek?.removeFromParent(); zvyrazni(null); W.najet = null; sada = z = zk = koren = null; H.ukazatel(null); };
  function obnovVzhled() {
    sada.prachy.forEach(p => { p.visible = z.prach > .08 && (!p.userData.drzi || je(z, p.userData.drzi)); }); matPrach().opacity = Math.min(1, z.prach * 1.15);
    const kor = obj('deska')?.userData.koroze; if (kor) { kor.visible = z.koroze > .05; kor.material.opacity = Math.min(1, z.koroze); }
    const pa = (z.typ === 'pc' ? obj('cpu') : z.typ !== 'tel' ? obj('deska') : null)?.userData.pasta; if (pa) { const b = !je(z, 'chladic'); pa.s.visible = b && z.pasta === 'stara'; pa.s.material.opacity = W.stirani ?? 1; const m = W.davka ?? { dobra: .5, malo: .2, moc: .95 }[z.pasta] ?? 0; pa.n.visible = b && z.pasta !== 'stara' && z.pasta !== 'zadna' || W.davka > 0; const r = pa.w * (.1 + m * .5); pa.n.scale.set(r, r * .45, r); }
  }
  W.obnovVzhled = obnovVzhled;
  W.postavZnovu = id => { const k = sada.kusy[id], nes = prv(z, id).nese || []; nes.forEach(x => { const r = sada.kusy[x], s = r.o; koren.attach(s); if (z.prvky[x].stav === 'ok') { r.o = r.udelej(); s.removeFromParent(); koren.add(r.o); } }); const stary = k.o, par = stary.parent, novy = k.udelej(); k.p0 = novy.position.clone(); k.q0 = novy.quaternion.clone(); par.add(novy); novy.position.copy(stary.position); novy.quaternion.copy(stary.quaternion); stary.removeFromParent(); k.o = novy; k.mat = null; delete obsazeno[id]; umisti(id, true); if (id === 'displej' && z.typ === 'tel') sada.kusy.zaves.o = null; obnovVzhled(); prachPuf(novy, .3); };

  // ---------- Duchové: kam se dá něco vložit ----------
  const nastrojNa = id => { const p = prv(z, id); return p.druh === 'lepidlo' && !je(z, id) ? 'lepidlo' : p.nastroj; };
  const duch = (id, mat) => { const k = sada.kusy[id], g = new T3.Group(); k.o.updateWorldMatrix(true, true); const inv = k.o.matrixWorld.clone().invert(); k.o.traverse(x => { if (!x.isMesh || x.userData.obal) return; for (let q = x; q !== k.o; q = q.parent) if (q.userData.id) return; const c = x.isInstancedMesh ? Object.assign(new T3.InstancedMesh(x.geometry, mat, x.count), { instanceMatrix: x.instanceMatrix, raycast: () => {} }) : new T3.Mesh(x.geometry, x.userData.terc ? x.material : mat); c.matrixAutoUpdate = false; c.matrix.multiplyMatrices(inv, x.matrixWorld); g.add(c); }); g.userData = { id, misto: true }; g.position.copy(k.p0); g.quaternion.copy(k.q0); return g; };
  W.obnovDuchy = () => { duchove.clear(); if (!z || W.test) return; for (const p of SCHEMA[z.typ]) if (!je(z, p.id) && ['sroub', 'lepidlo', 'pajene'].includes(p.druh) && nastrojNa(p.id) === W.nastroj && z.prvky[p.id].stav !== 'mrtvy' && !chybiPod(z, p.id).length && !koliduje(z, p.id).length) duchove.add(duch(p.id, M.duch)); };
  let duchDil = null; const ukazDuch = id => { if (duchDil?.userData.id === id) return; duchDil?.removeFromParent(); duchDil = null; if (id && z && prv(z, id).druh === 'dil' && !je(z, id) && !chybiPod(z, id).length && !koliduje(z, id).length) { duchDil = duch(id, M.duch); koren.add(duchDil); duchDil.traverse(x => x.raycast = () => {}); } };

  // ---------- Zvýraznění ----------
  const obaly = {}; function obal(klic, ids, mat) { obaly[klic]?.forEach(o => o.removeFromParent()); obaly[klic] = []; for (const id of ids || []) { const o = obj(id); if (!o || !z) continue; o.traverse(x => { if (!x.isMesh || x.userData.terc || x.userData.obal || !x.visible || x.material === mat || x.material.transparent && x.material !== M.sklo) return; let v = true; for (let q = x; q && q !== o.parent; q = q.parent) if (!q.visible) v = false; if (!v) return; const c = x.isInstancedMesh ? Object.assign(new T3.InstancedMesh(x.geometry, mat, x.count), { instanceMatrix: x.instanceMatrix }) : new T3.Mesh(x.geometry, mat); c.userData.obal = true; c.raycast = () => {}; c.renderOrder = 5; obaly[klic].push(c); c.userData.kam = x; }); } obaly[klic].forEach(c => c.userData.kam.add(c)); }
  const zvyrazni = id => { if (W.zvyr === id) return; W.zvyr = id; obal('z', id ? [id] : [], matZvyr); };
  W.napoveda = id => { obal('n', id ? [id] : [], matNap); W.napCas = id ? 6 : 0; }; W.blok = ids => { obal('b', ids, matBlok); W.blokCas = 1.6; };

  // ---------- Částice ----------
  const tvarC = geo('cast', () => new T3.SphereGeometry(1, 6, 5)); function castic(p, n, barva, rych, vel, zivot, tihy = 1) { const mat = new T3.MeshBasicMaterial({ color: barva, transparent: true }); for (let i = 0; i < n; i++) { const o = new T3.Mesh(tvarC, mat); o.position.copy(p); o.scale.setScalar(vel * (.5 + Math.random())); D.scena.add(o); castice.push({ o, v: new T3.Vector3((Math.random() - .5) * rych, Math.random() * rych * .8, (Math.random() - .5) * rych), t: zivot * (.5 + Math.random() * .5), T: zivot, tihy, mat }); } }
  const prachPuf = (o, s) => { if (!z || z.prach < .3) return; o.getWorldPosition(v3); castic(v3, 6, 0x9d9486, 1.4 * MERIT[z.typ], .04 * MERIT[z.typ], .9, -.1); };
  const jiskry = id => { (obj(id) || koren).getWorldPosition(v3); castic(v3, 34, 0xffd75a, 7 * MERIT[z.typ], .05 * MERIT[z.typ], .6, 9 * MERIT[z.typ]); castic(v3, 12, 0x55595d, 1.6 * MERIT[z.typ], .16 * MERIT[z.typ], 1.6, -1.2); };

  // ---------- Nástroj v ruce ----------
  let vRuce = null; const RUCE = {};
  W.vezmi = id => { W.nastroj = id; vRuce?.removeFromParent(); vRuce = null; const m = id === 'multimetr' ? 'sondy' : id; if (NAR3D[m]) { RUCE[m] ||= (() => { const g = new T3.Group(), o = NAR3D[m](); g.add(o); o.traverse(x => { x.raycast = () => {}; x.receiveShadow = false; }); if (m === 'horko') { o.rotation.x = 0; } return g; })(); vRuce = RUCE[m]; vRuce.visible = false; D.scena.add(vRuce); } if (z) W.obnovDuchy(); H.nastroj(); };
  W.vhodny = id => { const p = prv(z, id); if (id === 'zaves' && je(z, 'zaves')) { if (['lepL', 'lepP', 'lepH', 'lepD'].some(x => je(z, x))) return W.teplo < 68 ? 'horko' : 'trsatko'; if (je(z, 'sP1') || je(z, 'sP2')) return 'p2'; } if (z.typ !== 'tel' && !je(z, 'chladic') && (id === 'cpu' || id === 'deska')) { if (z.pasta === 'stara') return 'hadrik'; if (z.pasta === 'zadna') return 'pasta'; } if (id === 'deska' && z.koroze > .1) return 'hadrik'; return id === 'port_ven' ? 'vzduch' : nastrojNa(id); };
  let toceni = 0;

  // ---------- Míření ----------
  function zamer(x, y) {
    if (!koren) return null; mys.set(x * 2 - 1, 1 - y * 2); paprsek.setFromCamera(mys, D.kamera); paprsek.near = .1; const h = paprsek.intersectObjects([koren, stul], true), vid = []; let prvni = null;
    for (const a of h) { let id = null, ok = true, mi = false; for (let o = a.object; o; o = o.parent) { if (!o.visible) { ok = false; break; } if (o.userData.port) id = 'port_ven'; if (o.userData.id && !id) { id = o.userData.id; mi = !!o.userData.misto; } } if (!ok) continue; prvni ??= a; if (id) vid.push({ id, bod: a.point, vzd: a.distance, misto: mi }); if (a.distance > prvni.distance + .7 * MERIT[z.typ] || vid.length > 5) break; }
    W.bod = prvni?.point || null; if (!vid.length || vid[0].vzd > prvni.distance + .3 * MERIT[z.typ]) return null; const sr = ['ph2', 'ph0', 'p2'].includes(W.nastroj) && vid.find(v => prv(z, v.id)?.druh === 'sroub' && v.vzd < vid[0].vzd + .22 * MERIT[z.typ]); const r = sr || vid[0];
    if (r.id === 'displej' && z.typ === 'tel' && je(z, 'zaves')) r.id = 'zaves'; return r;
  }
  W.pohyb = (x, y) => { W.mx = x; W.my = y; W.pohnul = true; };
  const DRZI = ['horko', 'vzduch', 'hadrik', 'pasta', 'pajka'];

  // ---------- Akce ----------
  const rekni = (p, typ, v) => H.hlaska(p, typ, v);
  function rozbij(id, proc) { const e = z.prvky[id]; e.stav = id === 'displej' ? 'praskly' : 'mrtvy'; z.zmen++; if (zk) zk.chyby = (zk.chyby || 0) + 1; jiskry(id); H.zapis([`Poškozeno: ${t(N(id))}`, `Damaged: ${N(id)[1]}`], 'spatne'); rekni(proc, 'spatne'); W.postavZnovu(id); H.zmena(); }
  function varuj(klic, text) { const ted = performance.now(); if (W.varoval?.klic === klic && ted - W.varoval.cas > 350 && ted - W.varoval.cas < 9000) { W.varoval = null; return false; } W.varoval = { klic, cas: ted }; Zvuk.hraj('ne'); H.hlaska([`${text[0]} Klikni znovu, pokud to opravdu chceš.`, `${text[1]} Click again if you really want to.`], 'pozor'); return true; }
  function nebezpecne(id, nas) {    // true = akce se nekoná
    const n = nebezpeci(z, id, nas, { esd: W.naramek || H.S.vyl.esd }); if (!n) return false; if (varuj(id + n.v[1], n.v)) return true;
    if (n.sance && R.n() > n.sance) { rekni(['Tentokrát to prošlo. Příště si nasaď náramek.', 'You got lucky this time. Wear the strap next time.'], 'pozor'); return false; }
    Zvuk.hraj(n.dil === 'displej' ? 'prask' : 'zkrat'); if (sit230(z) && n.dil === 'deska' && je(z, 'snura')) { z.prvky.snura.in = false; umisti('snura'); } if (n.dil === 'displej' && je(z, 'kDisp')) { vyjmi(z, 'kDisp'); umisti('kDisp'); } rozbij(n.dil, n.dil === 'displej' ? ['Prasklo to. Displej je zničený a novej zaplatíš ty.', 'It snapped. The display is ruined and the new one is on you.'] : n.sance ? ['Přeskočila jiskra a díl je po smrti. Nový platíš ty.', 'A static spark killed the part. The new one is on you.'] : ['Zkrat! Deska shořela a novou platíš ty.', 'Short circuit! The board is fried and the new one is on you.']); return true;
  }
  const jmena = ids => ids.slice(0, 3).map(i => t(N(i))).filter((x, i, a) => a.indexOf(x) === i).join(', ');
  W.udelej = (id, o = {}) => {
    if (!z) return; if (W.test) { if (id !== 'port_ven') rekni(['Nejdřív zařízení vypni.', 'Turn the device off first.'], 'pozor'); return; }
    if (id === 'port_ven') { rekni(['Nabíjecí konektor. Když nenabíjí, zkus ho nejdřív vyfoukat vzduchem.', 'Charging port. If it will not charge, try compressed air first.']); return; }
    const p = prv(z, id), e = z.prvky[id], ven = e.in, nas = W.nastroj, potr = nastrojNa(id), sroubky = p.druh === 'sroub';
    if (nas === 'multimetr') return zmer(id);
    if (ven && prv(z, 'deska').nese.includes(id) && !je(z, 'deska')) return rekni(['Nejdřív dej desku zpátky do zařízení, ve vzduchu se s tím pracovat nedá.', 'Put the board back into the device first.'], 'pozor');
    const blok = koliduje(z, id), utrh = id === 'displej' && z.typ === 'tel' && ven && blok.length === 1 && blok[0] === 'kDisp';
    if (blok.length && !utrh) { Zvuk.hraj('ne'); W.blok(blok); if (id === 'zaves' && blok.some(b => b.startsWith('lep'))) return rekni(W.teplo < 68 ? ['Displej drží lepidlo. Nahřej ho horkovzduchem na 70 až 95 °C.', 'The display is glued. Warm it to 70 to 95 °C with the heat gun.'] : ['Lepidlo je měkké. Projeď všechny čtyři hrany trsátkem.', 'The glue is soft. Run the pick along all four edges.'], 'pozor'); return rekni([`Tomuhle překáží: ${jmena(blok)}.`, `Blocked by: ${jmena(blok)}.`], 'pozor'); }
    const chybi = ven ? [] : chybiPod(z, id); if (chybi.length) { Zvuk.hraj('ne'); return rekni([`Nejdřív musí být na místě: ${jmena(chybi)}.`, `Fit this first: ${jmena(chybi)}.`], 'pozor'); }
    if (DRZI.includes(potr) && p.druh === 'pajene' && nas !== 'pajka') return rekni(['Tohle je připájené. Vezmi páječku a drž ji na součástce.', 'This is soldered on. Take the soldering iron and hold it on the part.'], 'pozor');
    if (nas !== potr) { if (id === 'baterie' && nas === 'pinzeta' && z.typ === 'tel') { nebezpecne(id, nas); return; } Zvuk.hraj('ne'); return rekni([`Na tohle potřebuješ: ${t(NASTROJ[potr].n)}. Mezerníkem ho vezmeš rovnou.`, `You need: ${NASTROJ[potr].n[1]}. Press space to grab it.`], 'pozor'); }
    if (p.druh === 'pajene') return;
    if (!ven && e.stav && e.stav !== 'ok' && !o.jiste && p.kat && varuj('vadny' + id, ['Vracíš zpátky vadný díl.', 'You are putting a faulty part back.'])) return;
    if (p.druh === 'lepidlo' && ven && W.teplo < 65) { if (varuj('lep', ['Lepidlo je tvrdé, sklo může prasknout.', 'The glue is hard, the glass may crack.'])) return; Zvuk.hraj('prask'); return rozbij('displej', ['Prasklo sklo. Příště ho nejdřív nahřej.', 'The glass cracked. Warm it up first next time.']); }
    if (nebezpecne(id, nas)) return;
    if (id === 'chladic' && !ven && z.typ !== 'tel' && z.pasta !== 'dobra' && z.pasta !== 'moc' && z.pasta !== 'malo' && varuj('pasta', z.pasta === 'stara' ? ['Na procesoru je zaschlá pasta. Setři ji lihem a dej novou.', 'There is dried paste on the CPU. Wipe it off and apply fresh paste.'] : ['Na procesoru není pasta, bude se přehřívat.', 'There is no paste on the CPU, it will overheat.'])) return;
    const skup = sroubky && H.S.vyl.aku ? SCHEMA[z.typ].filter(x => x.druh === 'sroub' && x.na[0] === p.na[0] && je(z, x.id) === ven && !koliduje(z, x.id).length) : [p];
    skup.forEach((x, i) => { ven ? vyjmi(z, x.id) : vloz(z, x.id); setTimeout(() => { if (z) umisti(x.id); }, i * 60); }); toceni = .5;
    Zvuk.hraj(sroubky ? ven ? 'sroub' : 'sroubZpet' : p.druh === 'kabel' ? 'konektor' : p.druh === 'lepidlo' ? 'lep' : ven ? 'poloz' : 'zacvak');
    if (ven && p.druh === 'dil') SCHEMA[z.typ].forEach(x => { if (x.druh === 'kabel') umisti(x.id); }); if (!ven && p.druh === 'dil') SCHEMA[z.typ].forEach(x => { if (x.druh === 'kabel') umisti(x.id); });
    ukazDuch(null); zvyrazni(null); W.napoveda(null); obnovVzhled(); W.obnovDuchy(); H.zmena(); popisStavu(id, ven);
  };
  function popisStavu(id, ven) { const s = z.prvky[id].stav; if (!ven || !s || s === 'ok') return; const T = { kond: ['Kondenzátor je vyboulený a vytekl.', 'The capacitor is bulging and leaking.'], baterie: s === 'nafoukly' ? ['Baterie je nafouklá. Rychle s ní pryč.', 'The battery is swollen. Get rid of it quickly.'] : null, hdmi: ['Konektor HDMI je vylomený ze spojů.', 'The HDMI port is ripped off its joints.'], klavesnice: ['Pod klávesami je zaschlá káva.', 'Dried coffee under the keys.'], pojistka: ['Pojistka je spálená na uhel.', 'The fuse is burnt to a crisp.'] }[id]; if (T) { H.zapis(T, 'spatne'); rekni(T); } }
  function zmer(id) { const m = napeti(z, id); if (!m) { D.mm && lcd('- - -'); return rekni(['Tady multimetr nic užitečného neukáže. Zkus konektory napájení, baterii nebo pojistku.', 'Nothing useful to measure here. Try power connectors, batteries or fuses.']); } Zvuk.hraj('meri'); lcd(t(m.t), m.ok); H.mereni(id, m); H.zapis([`${t(N(id))}: ${t(m.t)}${m.bez ? ' (bez proudu)' : ''}`, `${N(id)[1]}: ${t(m.t)}${m.bez ? ' (no power)' : ''}`], m.ok ? 'dobre' : 'spatne'); }
  const lcdP = M.platno(256, 116, () => {}), lcdT = new T3.CanvasTexture(lcdP); lcdT.colorSpace = T3.SRGBColorSpace; D.mm.userData.lcd.material.map = lcdT; function lcd(s) { const g = lcdP.getContext('2d'); g.fillStyle = '#a9bb92'; g.fillRect(0, 0, 256, 116); pismo(g, s, 240, 84, 70, '#17200f', 'right', 700); lcdT.needsUpdate = true; } lcd('0,00');

  // ---------- Držené nástroje ----------
  W.zacniDrzet = id => {
    if (W.test || !z) return false; const n = W.nastroj; if (!DRZI.includes(n)) return false; if (!id) return n !== 'vzduch' ? false : (W.drz = { n, id: null, t: 0 }, Zvuk.trva('vzduch', true), true);
    const p = id === 'port_ven' ? null : prv(z, id);
    if (n === 'horko') { if (z.typ !== 'tel' || !je(z, 'displej') || !je(z, 'zaves') && id !== 'displej') { rekni(['Horkovzduch je na lepidlo pod displejem mobilu.', 'The heat gun is for the glue under a phone display.'], 'pozor'); return true; } }
    if (n === 'pajka') { if (p?.druh !== 'pajene') { rekni(['Páječkou míň na součástku na desce, třeba kondenzátor nebo pojistku.', 'Aim the iron at a component on the board, such as a capacitor or fuse.'], 'pozor'); return true; } if (koliduje(z, id).length || chybiPod(z, id).length) { W.udelej(id); return true; } if (nebezpecne(id, n)) return true; if (!je(z, id) && z.prvky[id].stav !== 'ok') { rekni(['Tahle součástka je spálená. Klikni na ni na podložce a vyměň ji.', 'This component is burnt. Click it on the mat and replace it.'], 'pozor'); return true; } }
    if (n === 'pasta' || n === 'hadrik') { const cil = z.typ === 'tel' ? 'deska' : z.typ === 'pc' ? 'cpu' : 'deska'; if (id !== cil) { rekni(n === 'pasta' ? ['Pasta patří na procesor pod chladičem.', 'Paste goes on the CPU, under the cooler.'] : ['Tady není co stírat. Hadřík je na starou pastu a korozi.', 'Nothing to wipe here. The wipe is for old paste and corrosion.'], 'pozor'); return true; } if (z.typ !== 'tel' && je(z, 'chladic')) { rekni(['Nejdřív sundej chladič.', 'Take the cooler off first.'], 'pozor'); return true; }
      if (n === 'pasta' && z.typ === 'tel') { rekni(['Mobil pastu nepotřebuje.', 'Phones do not need paste.']); return true; } if (n === 'pasta' && z.pasta === 'stara') { rekni(['Nejdřív setři starou pastu hadříkem s lihem.', 'Wipe the old paste off with alcohol first.'], 'pozor'); return true; } if (n === 'pasta' && z.pasta !== 'zadna') { rekni(['Pasta už tam je. Když ti nesedí, setři ji a zkus to znovu.', 'There is paste already. Wipe it off to try again.']); return true; } if (n === 'pasta' && !(H.S.volna || H.S.sklad.pasta > 0)) { rekni(['Došla ti pasta. Objednej novou v obchodě.', 'You are out of paste. Order more in the shop.'], 'spatne'); return true; }
      if (n === 'hadrik' && (z.typ === 'tel' ? z.koroze < .05 : z.pasta === 'zadna')) { rekni(['Už je to čisté.', 'Already clean.']); return true; } }
    W.drz = { n, id, t: 0 }; Zvuk.trva({ horko: 'horko', vzduch: 'vzduch', pajka: 'pajka' }[n] || 'teren', true); return true;
  };
  W.pustDrzeni = () => {
    const d = W.drz; if (!d) return; W.drz = null; Object.keys({ horko: 1, vzduch: 1, pajka: 1, teren: 1 }).forEach(x => Zvuk.trva(x, false)); H.ukazatel(null);
    if (d.n === 'pasta') { const m = d.t / 1.5; W.davka = undefined; z.pasta = m < .33 ? 'malo' : m <= .72 ? 'dobra' : 'moc'; if (!H.S.volna) H.S.sklad.pasta--; z.zmen++; rekni({ malo: ['Málo pasty. Procesor bude topit, radši ji setři a zkus to znovu.', 'Too little paste. The CPU will run hot, wipe it and try again.'], dobra: ['Přesně akorát, kapka jako hrášek.', 'Just right, a pea-sized blob.'], moc: ['Trochu moc, přeteče to kolem. Fungovat to bude, ale není to hezké.', 'A bit much, it will ooze out. It works, but it is not pretty.'] }[z.pasta], z.pasta === 'dobra' ? 'dobre' : 'pozor'); obnovVzhled(); H.zmena(); }
    if (d.n === 'pajka') { const [a, b] = W.zonaPajky(), m = d.t / 1.9; if (m < a) rekni(['Cín se ještě neroztavil. Podrž páječku déle.', 'The solder has not melted yet. Hold a bit longer.'], 'pozor'); else if (m <= b) { const ven = je(z, d.id); ven ? vyjmi(z, d.id) : vloz(z, d.id); umisti(d.id); Zvuk.hraj('zacvak'); rekni(ven ? ['Součástka je venku.', 'The component is off.'] : ['Hezký lesklý spoj.', 'A nice shiny joint.'], 'dobre'); if (ven) popisStavu(d.id, true); obnovVzhled(); W.obnovDuchy(); H.zmena(); } }
    if (d.n === 'hadrik') { W.stirani = undefined; obnovVzhled(); }
  };
  W.zonaPajky = () => H.S.vyl.stanice ? [.42, .84] : [.55, .8];
  function drzim(dt) {
    const d = W.drz, k = MERIT[z.typ]; if (d.hotovo) return; const nad = W.najet?.id; d.t += dt; if (W.bod) v3.copy(W.bod);
    if (d.n === 'horko') { const max = H.S.vyl.podlozka ? 85 : 140; W.teplo = Math.min(max, W.teplo + dt * (H.S.vyl.podlozka ? 24 : 15)); if (Math.random() < .3) castic(v3, 1, 0xffb27a, .8 * k, .03 * k, .5, -2); if (W.teplo > 100 && !d.v) { d.v = 1; rekni(['Pozor, moc horké! Nad 120 °C displej shoří.', 'Careful, too hot! Above 120 °C the display burns.'], 'pozor'); Zvuk.hraj('ne'); } if (W.teplo > 120) { d.hotovo = 1; W.pustDrzeni(); W.teplo = 90; Zvuk.hraj('prask'); rozbij('displej', ['Displej se spálil. Horkovzduch nikdy nedrž na místě moc dlouho.', 'The display got burnt. Never hold the heat gun in place too long.']); } }
    if (d.n === 'vzduch') { if (Math.random() < .7) castic(v3, 1, z.prach > .1 ? 0xa39a8a : 0xe8eef2, 3.2 * k, .05 * k, .5, -.4); if (z.typ === 'tel' && z.spina && (nad === 'port_ven' || W.bod?.z > .45 && je(z, 'zaves'))) { d.p = (d.p || 0) + dt / 1.4; H.ukazatel({ n: ['Čištění konektoru', 'Cleaning the port'], h: d.p }); if (d.p >= 1) { z.spina = false; z.zmen++; d.hotovo = 1; H.zapis(['Z konektoru vypadl chuchvalec z kapsy', 'A ball of pocket lint fell out of the port'], 'dobre'); rekni(['Vypadl z toho chuchvalec. Zkus, jestli už nabíjí.', 'A ball of lint fell out. See if it charges now.'], 'dobre'); Zvuk.hraj('uspech'); H.zmena(); } }
      else if (z.typ !== 'tel' && z.prach > 0) { if (je(z, z.typ === 'pc' ? 'bok' : 'kryt')) { if (!d.v) { d.v = 1; rekni(['Přes kryt prach nevyfoukáš, nejdřív ho sundej.', 'You cannot blow dust through the cover, take it off first.'], 'pozor'); } } else { const pred = z.prach; z.prach = Math.max(0, z.prach - dt * .42); H.ukazatel({ n: ['Prach', 'Dust'], h: 1 - z.prach }); obnovVzhled(); if (pred > 0 && z.prach === 0) { z.zmen++; H.zapis(['Prach vyfoukaný', 'Dust blown out'], 'dobre'); rekni(['Čisto. Chlazení zase dýchá.', 'Clean. The cooling can breathe again.'], 'dobre'); Zvuk.hraj('uspech'); H.zmena(); } } } }
    if (d.n === 'hadrik') { const u = z.typ === 'tel' && H.S.vyl.ultrazvuk ? .5 : z.typ === 'tel' ? 3 : 1.3; H.ukazatel({ n: z.typ === 'tel' ? ['Čištění koroze', 'Cleaning corrosion'] : ['Stírání pasty', 'Wiping paste'], h: d.t / u }); if (z.typ === 'tel') z.koroze = Math.max(.06, 1 - d.t / u); else W.stirani = 1 - d.t / u; if (d.t >= u) { d.hotovo = 1; if (z.typ === 'tel') { z.koroze = 0; H.zapis(['Koroze vyčištěná lihem', 'Corrosion cleaned with alcohol'], 'dobre'); } else z.pasta = 'zadna'; z.zmen++; W.pustDrzeni(); rekni(z.typ === 'tel' ? ['Deska je zase čistá.', 'The board is clean again.'] : ['Procesor se leskne. Teď novou pastu.', 'The CPU is shiny. Now fresh paste.'], 'dobre'); Zvuk.hraj('kapka'); H.zmena(); W.obnovDuchy(); } obnovVzhled(); }
    if (d.n === 'pasta') { W.davka = d.t / 1.5; H.ukazatel({ n: ['Množství pasty', 'Amount of paste'], h: Math.min(1, W.davka), zona: [.33, .72] }); obnovVzhled(); if (W.davka >= 1.05) W.pustDrzeni(); }
    if (d.n === 'pajka') { const m = d.t / 1.9; H.ukazatel({ n: ['Teplota spoje, pusť v zeleném', 'Joint heat, release in green'], h: Math.min(1, m), zona: W.zonaPajky() }); if (Math.random() < .25) castic(v3, 1, 0xc9d0d4, .5 * k, .05 * k, 1, -1.4); if (m > 1.04) { d.hotovo = 1; W.pustDrzeni(); Zvuk.hraj('zkrat'); if (varovaniPajky) rozbij(d.id, ['Přehřáté. Součástka je spálená, vyměň ji.', 'Overheated. The component is burnt, replace it.']); else { varovaniPajky = true; rekni(['Příliš dlouho! Tentokrát to deska přežila, příště pusť páječku v zeleném.', 'Too long! The board survived this time, release in the green zone.'], 'pozor'); } } }
  }
  let varovaniPajky = false;

  // ---------- Zkouška ----------
  const obrP = M.platno(1280, 720, () => {}), obrT = new T3.CanvasTexture(obrP); obrT.colorSpace = T3.SRGBColorSpace; const mobP = M.platno(560, 1220, () => {}), mobT = new T3.CanvasTexture(mobP); mobT.colorSpace = T3.SRGBColorSpace; D.ekran.material.map = obrT; const zhasni = () => { const g = obrP.getContext('2d'); g.fillStyle = '#07090a'; g.fillRect(0, 0, 1280, 720); obrT.needsUpdate = true; }; zhasni();
  W.zapni = () => {
    if (!z || W.test) return; const r = zapni(z); W.test = { r, cas: 0, zap: true, hlaseno: {} }; z.zkouseno = z.zmen; W.obnovDuchy(); zvyrazni(null); ukazDuch(null); if (vRuce) vRuce.visible = false; Zvuk.hraj('klik'); D.pohled('test' + konf());
    if (z.typ === 'ntb') { W.toc(koren, 'z', PI, .8); pohyby.push({ o: koren, osaP: 'y', a: koren.position.y, b: .34, t: 0, T: .8 }); if (je(z, 'displej')) W.toc(obj('displej').userData.pant, 'x', 1.92, 1.3); if (je(z, 'displej')) { const e = obj('displej').userData.ekran; e.material.map = obrT; e.material.needsUpdate = true; e.visible = true; } }
    if (z.typ === 'tel' && je(z, 'displej')) { const e = obj('displej').userData.ekran; e.material.map = mobT; e.material.needsUpdate = true; e.visible = true; }
    if (r.toci) Zvuk.trva(r.hluk ? 'hluk' : 'vent', true); if (r.pip) setTimeout(() => W.test && Zvuk.pip(r.pip), 700); H.zkouska(W.test);
  };
  W.vypni = tise => { if (!W.test) return; const T = tise ? 0 : 1; W.test = null; Zvuk.trva('hluk', false); Zvuk.trva('vent', false); zhasni(); if (z.typ === 'ntb') { W.toc(koren, 'z', 0, T * .7); koren.position.y = POZ.ntb[1]; if (je(z, 'displej')) { W.toc(obj('displej').userData.pant, 'x', 0, T * .5); obj('displej').userData.ekran.visible = false; } } if (z.typ === 'tel' && obj('displej')) obj('displej').userData.ekran.visible = false; if (!tise) { Zvuk.hraj('klik'); D.pohled(konf()); } W.obnovDuchy(); H.zkouska(null); };
  function bezi(dt) {
    const T = W.test, r = T.r; T.cas += dt; const kdy = r.zhasne ? r.zhasne + (r.dosel >= 3 ? 3.4 : r.obraz === 'bios' ? 1.6 : 0) : 0;
    if (T.zap && kdy && T.cas > kdy) { T.zap = false; T.zhaslo = true; Zvuk.trva('hluk', false); Zvuk.trva('vent', false); Zvuk.hraj('klik'); H.zkouska(T); }
    const jede = T.zap && T.cas > .4; T.kr = (T.kr || 0) - dt;
    if (T.kr <= 0) { T.kr = .07; const pr = { ...r }; if (z.typ === 'tel') { const g = mobP.getContext('2d'); jede ? kresliMobil(g, 560, 1220, r, T.cas - .4, z) : g.clearRect(0, 0, 560, 1220); mobT.needsUpdate = true; } else { const g = obrP.getContext('2d'); jede ? kresliPocitac(g, 1280, 720, r, T.cas - .4, z) : kresliPocitac(g, 1280, 720, { ...r, dosel: 0, toci: z.typ !== 'ntb' ? false : undefined }, T.cas, z); obrT.needsUpdate = true; } }
    if (jede && r.toci) for (const id of ['chladic', 'ventZ', 'ventP', 'gpu', 'ventilator']) { const o = sada.kusy[id]?.o; if (!o?.userData.rotory || !je(z, id)) continue; const s = z.prvky[id].stav; let w = 17; if (s === 'mrtvy' || id === 'chladic' && !je(z, 'kChlad') || id === 'ventilator' && !je(z, 'kVent') || id === 'gpu' && !je(z, 'kGpu')) w = 0; else if (s === 'slaby') w = Math.sin(T.cas * 9) > 0 ? 8 : 1; for (const q of o.userData.rotory) q.rotation[o.userData.osaY ? 'y' : 'z'] += w * dt; }
    const popis = popisZkousky(z, r); popis.forEach(([kd, tx, dobre], i) => { if (!T.hlaseno[i] && (kd < 0 ? T.zhaslo : T.cas > kd)) { T.hlaseno[i] = true; H.zapis(tx, dobre ? 'dobre' : 'spatne'); H.zkouska(T); } });
  }

  // ---------- Snímek ----------
  W.snimek = dt => {
    for (let i = pohyby.length - 1; i >= 0; i--) { const p = pohyby[i]; p.t += dt / p.T; const u = Math.min(1, p.t), s = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; if (p.osa) p.o.rotation[p.osa] = p.a + (p.b - p.a) * s; else if (p.osaP) p.o.position[p.osaP] = p.a + (p.b - p.a) * s; else { p.o.position.lerpVectors(p.a, p.b, s); p.o.position.y += Math.sin(u * PI) * p.oblouk * (z ? MERIT[z.typ] : 1); p.o.quaternion.slerpQuaternions(p.qa, p.qb, s); } if (u >= 1) { pohyby.splice(pohyby.indexOf(p), 1); p.hotovo?.(); } }
    for (let i = castice.length - 1; i >= 0; i--) { const c = castice[i]; c.t -= dt; c.v.y -= c.tihy * dt; c.o.position.addScaledVector(c.v, dt); c.o.scale.multiplyScalar(1 + dt * (c.tihy < 0 ? .9 : -1)); c.mat.opacity = Math.min(1, c.t * 2); if (c.t <= 0) { c.o.removeFromParent(); castice.splice(i, 1); } }
    if (!z) return; if (W.napCas > 0 && (W.napCas -= dt) <= 0) W.napoveda(null); if (W.blokCas > 0 && (W.blokCas -= dt) <= 0) W.blok(null); matNap.opacity = .28 + .22 * Math.sin(performance.now() / 160); matBlok.opacity = .5;
    if (W.test) { bezi(dt); return; } if (!W.drz || W.drz.n !== 'horko') W.teplo = Math.max(22, W.teplo - dt * 1.6);
    if (z.typ === 'tel' && (W.drz?.n === 'horko' || W.teplo > 45) && !W.drz?.p) H.ukazatel({ n: [`Displej ${Math.round(W.teplo)} °C`, `Display ${Math.round(W.teplo)} °C`], h: Math.min(1, (W.teplo - 22) / 103), zona: [(68 - 22) / 103, (97 - 22) / 103] }); else if (z.typ === 'tel' && !W.drz) H.ukazatel(null);
    if (W.pohnul && W.mx !== undefined) { W.pohnul = false; const n = W.tahne ? W.najet : zamer(W.mx, W.my); if (n?.id !== W.najet?.id || n?.misto !== W.najet?.misto) { W.najet = n; const jeP = n && n.id !== 'port_ven'; zvyrazni(jeP && !n.misto ? n.id : null); ukazDuch(jeP && !je(z, n.id) ? n.id : null); H.popisek(n); if (W.maluje && n && jeP) { const p = prv(z, n.id); if ((p.druh === 'sroub' || p.druh === 'lepidlo') && je(z, n.id) === W.maluje.ven && !koliduje(z, n.id).length && !chybiPod(z, n.id).length) W.udelej(n.id); } } else if (n) W.najet = n; }
    if (W.drz) drzim(dt); toceni = Math.max(0, toceni - dt);
    if (vRuce) { const b = W.bod; vRuce.visible = !!b && !W.tahne && W.uvnitr !== false; if (b) { const s = { pc: 1, tel: .33, ntb: .62 }[z.typ]; vRuce.position.copy(b); vRuce.scale.setScalar(s); const m = W.nastroj, sk = m === 'hadrik' ? 0 : m === 'vzduch' ? -.9 : m === 'horko' ? .5 : .55; vRuce.rotation.set(m === 'vzduch' ? .5 : sk * .7, toceni > 0 ? toceni * 26 : m === 'vzduch' ? .6 : 0, m === 'hadrik' ? 0 : -sk * .8, 'YXZ'); if (m === 'horko' || m === 'vzduch') vRuce.position.y += (m === 'horko' ? .5 : .15) * s; if (m === 'vzduch') vRuce.children[0].position.set(0, -1.76, 1.2); if (W.drz && m === 'hadrik') vRuce.position.x += Math.sin(performance.now() / 70) * .08 * s; } }
  };
  W.umisti = umisti; W.konf = () => z ? konf() : 'stul'; W.jiskry = jiskry; return W;
}
// Co je při zkoušce vidět a slyšet: [kdy, text, v pořádku?]; kdy < 0 = až zhasne
function popisZkousky(z, r) {
  const a = [], P = (k, cs, en, ok) => a.push([k, [cs, en], ok]);
  if (r.dosel === 0) { P(1.5, 'Po zapnutí se nestane vůbec nic', 'Nothing happens at all when switched on'); return a; }
  if (z.typ === 'tel') { if (r.dosel === 1) P(1.5, 'Zavibruje, ale displej zůstane černý', 'It vibrates but the display stays black'); if (r.praskly) P(1.2, 'Displej je prasklý', 'The display is cracked'); if (r.obraz === 'logo') P(4, 'Zasekne se na úvodním logu', 'Stuck on the boot logo'); if (r.obraz === 'domu') { P(2.6, 'Systém naběhne', 'The system starts', true); if (!nabiji(z)) P(3.4, 'S kabelem nenabíjí', 'It does not charge with the cable in'); if (r.zhasne) P(-1, 'Vypnul se, i když měl ještě 30 %', 'It switched off with 30 % left'); else if (nabiji(z)) P(3.4, 'S kabelem nabíjí', 'It charges with the cable in', true); } return a; }
  if (r.dosel === 1 && r.zhasne) { P(-1, 'Cukne a za vteřinu zhasne', 'It twitches and dies after a second'); return a; }
  if (r.pip) P(1.4, r.pip === '---' ? 'Pípá: dlouze, pořád dokola (paměti)' : 'Pípne: jednou dlouze, třikrát krátce (grafika)', r.pip === '---' ? 'Beeps: long, repeating (memory)' : 'Beeps: one long, three short (graphics)'); else if (r.dosel === 1) P(1.8, 'Ventilátory se točí, ale obraz není', 'The fans spin but there is no picture');
  if (r.praskly) P(1.5, 'Displej je prasklý', 'The display is cracked'); if (r.artefakty) P(3, 'Přes obraz skáčou barevné čtverečky', 'Coloured squares jump across the picture'); if (r.cmos) P(3, 'BIOS hlásí špatné datum, rok 2009', 'The BIOS reports a wrong date, year 2009');
  if (r.obraz === 'bezdisku') P(4.2, 'Nenašel se disk se systémem', 'No boot drive found'); if (r.obraz === 'bezsystemu') P(4.2, 'Disk je vidět, ale chybí systém', 'The drive is there but the system is missing'); if (r.obraz === 'modra') P(6, 'Modrá obrazovka, chyba paměti', 'Blue screen, memory error'); if (r.obraz === 'virus') P(4.8, 'Systém naběhne a vyskakují okna s výhrou', 'The system starts and pop-ups appear');
  if (r.hluk) P(1, 'Ventilátory jsou nezvykle hlučné', 'The fans are unusually loud'); if (r.prehrati) P(-1, `Vypnul se kvůli teplotě (${r.teplota} °C)`, `Shut down because of heat (${r.teplota} °C)`); else if (r.zhasne && r.dosel >= 3) P(-1, `V zátěži zhasl, teplota je přitom ${r.teplota} °C`, `Died under load although it is only ${r.teplota} °C`);
  if (r.obraz === 'plocha' && !r.zhasne && !r.artefakty) P(5, `Systém naběhne, v zátěži ${r.teplota} °C`, `The system starts, ${r.teplota} °C under load`, r.teplota < 88); return a;
}
