# Na poslední šroubek

3D hra v prohlížeči. Vedeš servis počítačů, mobilů a další elektroniky: vyslechneš zákazníka, najdeš závadu, zařízení rozebereš, opravíš a zase složíš.

## Spuštění

Hraj rovnou v prohlížeči: https://mitosek.github.io/na-posledni-sroubek/

Nebo si repozitář stáhni. Otevři `web/index.html` v prohlížeči. Nic se neinstaluje, hra potřebuje jen zapnuté 3D (WebGL). Písma se načítají z internetu, bez něj se použijí náhradní.

## Větve

| Větev | Co v ní je |
|---|---|
| `main` | poslední ověřená verze |
| `verze-1` | základ hry |
| `verze-2` | nová prodejna, lidé a náměstí |
| `verze-3` | dřevěná dílna, příběhy, události, nová zařízení, závody, zařizování obchodu |
| `verze-4` | prodej zboží, příprodej, e-shop, vlastní značka, obtížnost, úprava nábytku a dílny |
| `verze-5` | pobočky, zaměstnanci s pohovory, mapa města, dodávka a výjezdy |
| `verze-6` | servisní příručka s videonávody, kávovar, vysavač, televize a koloběžka, rady k novinkám, ovládání na telefonu |
| `verze-7` | hratelný automat, soupeř FixPoint se souboji, mikroskop, vlastní vynálezy |
| `verze-8` | byt a večery s kamarády, kočka, fotorežim, tři uložené hry a přenos kódem |
| `verze-9` | štítky zakázek: čeká na díly, díly dorazily |
| `verze-10` | lepší grafika: čisté stíny a barvy, nová podložka a miska na šroubky, prach, praskliny, nohy zákazníků, obrázky vylepšení, ikony v menu |
| `verze-11` | anglické nápisy v obchodě, dílně, na náměstí i na zařízeních (`web/napisy.js`) |
| `verze-12` | auta v garáži, záchrana fotek, svátky, první den krok za krokem, dodávka a dny na cestách |
| `verze-13` | záhadné balíky, noční směna s výpadky světla, živá dražba |

Každá nová verze vzniká ve vlastní větvi `verze-N`. Když se něco pokazí, stačí se vrátit k předchozí.

## Co je kde

- `web/data.js` díly, modely, vylepšení a zákazníci
- `web/logika.js` pravidla oprav, závady, ceny a závody
- `web/pribehy.js` příběhy, události, úkoly a sbírka
- `web/prodej.js`, `web/zbozi3d.js` prodej zboží, e-shop, obtížnost a značka
- `web/firma.js`, `web/mapa.js`, `web/prostredi.js` pobočky, zaměstnanci, mapa a výhledy z výlohy
- `web/modely.js`, `web/nova.js`, `web/nova2.js`, `web/sbirka3d.js` 3D modely
- `web/kniha.js` obsah příručky, hledání a kroky videonávodů, `web/prirucka.js` její okno a 3D prohlížeč
- `web/automat.js` hra na automatu, `web/mikro.js` mikroskop
- `web/souper.js` FixPoint, `web/vynalezy.js` a `web/vynalezy3d.js` vynálezy a skládačka
- `web/byt.js` byt, kamarádi a pohoda, `web/kocka.js` kočka
- `web/rady.js` rady k novinkám, `web/mobil.css` rozložení pro telefon
- `web/obchod.js`, `web/zazemi.js`, `web/zarizeni.js`, `web/dilna.js` prodejna, náměstí a dílna
- `web/lide.js` zákazníci
- `web/pracoviste.js` práce na stole
- `web/hra.js` průběh hry a okna

## Testy

`npm install`, potom `npm test` pro pravidla a `npm run test:web` pro hru v prohlížeči.
