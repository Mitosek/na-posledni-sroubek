# novafoto.sh jméno závada "js" čekání
cd "$(dirname "$0")"
S=$(node -p "require('./scen.js').zacni"); echo "$1|(()=>{$S S.volna=false;S.bezNavodu=true;S.zakazky.push(hra.novaZakazka(S,{zavada:'$2'}));hra.vyberZakazku(S.zakazky.at(-1));hra.jdi('stul');hra.D.pohled(hra.W.z.typ,1);$3})()|${4:-1200}"
