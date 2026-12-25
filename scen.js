// Scény na snímky
module.exports = {
  zacni: `const S=hra.novaHra();S.xp=400;S.penize=23450;S.vyl={esd:1};hra.zacni(S);`,
  dej: id => `S.zakazky.push(hra.novaZakazka(S,{zavada:"${id}"}));hra.vyberZakazku(S.zakazky.at(-1));hra.jdi("stul");hra.D.pohled(hra.W.z.typ,1);`,
  rozeber: n => `for(let i=0,k;i<${n}&&(k=dalsiKrok(hra.W.z));i++){if(k.akce!=="ven")break;vyjmi(hra.W.z,k.id);hra.W.umisti(k.id,true)};SCHEMA[hra.W.z.typ].forEach(x=>x.druh==="kabel"&&hra.W.umisti(x.id,true));hra.W.obnovVzhled();hra.W.obnovDuchy();hra.D.pohled(hra.W.z.typ,1);`
};
