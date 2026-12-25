// Nápisy kreslené přímo do 3D scény: česky → anglicky. Textura, ve které takový nápis je, se při změně jazyka překreslí (M.preloz).
const NAPISY = {
  // Obchod a výloha
  'ZAVŘENO': 'CLOSED', 'OTEVŘENO': 'OPEN', 'NA POSLEDNÍ ŠROUBEK': 'THE LAST SCREW', 'opravy počítačů, mobilů a konzolí': 'PC, phone and console repairs', 'SEM S PACIENTEM': 'PATIENTS GO HERE', 'Dobrý den': 'Hello', 'GARÁŽ': 'GARAGE', 'opravíme u vás doma': 'repairs at your home', 'POZOR': 'WARNING', 'PRO SERVIS': 'TO THE SHOP', 'KOPE SE': 'ROADWORKS', 'klíče na háček': 'keys on the hook', 'ŽIHADLO 1.2': 'STINGER 1.2',
  'PŘILOŽTE': 'TAP YOUR', 'KARTU': 'CARD', 'VÍTEJTE': 'WELCOME', 'OPRAVIT': 'FIX IT', 'JE LEPŠÍ NEŽ VYHODIT': 'DO NOT BIN IT', 'LIMONÁDA': 'LEMONADE', 'DRON KURÝR': 'DRONE COURIER', 'VLOŽ MINCI': 'INSERT COIN',
  // Dílna
  'SERVIS': 'SERVICE', 'CHRÁNĚNÁ PLOCHA': 'PROTECTED AREA', 'SBÍRKA': 'COLLECTION', 'OPRAVNA': 'REPAIRS', 'MĚSTSKÝ TURNAJ': 'CITY TOURNAMENT', 'ZLATÁ': 'GOLD', 'EDICE 1989': '1989 EDITION', 'CERTIFIKÁT': 'CERTIFICATE', 'bezpečný servis': 'safe repair shop',
  // Náměstí a pobočky
  'KVĚTINY': 'FLOWERS', 'PEKÁRNA U KOLÁČE': 'THE PIE BAKERY', 'KNIHKUPECTVÍ': 'BOOKSHOP', 'POTRAVINY': 'GROCERIES', 'KAVÁRNA': 'CAFÉ', 'HRAČKY': 'TOYS', 'HODINÁŘ': 'WATCHMAKER',
  'TRDELNÍK · PUNČ': 'CHIMNEY CAKE · PUNCH', 'JARNÍ KVĚTINY': 'SPRING FLOWERS', 'ZMRZLINA · LIMONÁDA': 'ICE CREAM · LEMONADE', 'DÝNĚ · MOŠT': 'PUMPKINS · CIDER',
  'NÁDRAŽÍ': 'STATION', 'ODJEZDY': 'DEPARTURES', 'Praha hl. n.': 'Prague', 'UNIVERZITA': 'UNIVERSITY', 'MÓDA': 'FASHION', 'KNIHY': 'BOOKS', 'BOTY': 'SHOES', 'ZDRAVÁ KÁVA': 'HEALTHY COFFEE', 'PARFÉMY': 'PERFUMES', 'ZMRZLINA': 'ICE CREAM', 'GYMPL': 'SCHOOL',
  // Nálepky a potisk zařízení
  'NEOTVÍRAT': 'DO NOT OPEN', 'LI-ION, NEOTVÍRAT': 'LI-ION, DO NOT OPEN', 'Nepropichovat, neohýbat, nepálit': 'Do not pierce, bend or burn', 'Vstup 19 V = 4,7 A': 'Input 19 V = 4.7 A', 'Vyrobeno za devatero horami': 'Made in a land far, far away', 'POZOR, 230 V': 'DANGER, 230 V',
  'KURÝR': 'COURIER', 'DRON': 'DRONE', 'SUPER DRON': 'SUPER DRONE', 'PŘIPRAVENO': 'READY', '⚠ POZOR, HORKÉ': '⚠ CAUTION, HOT', 'TONER ČERNÝ': 'TONER BLACK', '2 400 stran': '2,400 pages', 'POZOR, LASER TŘÍDY 1': 'CAUTION, CLASS 1 LASER',
  'LETOVÝ POČÍTAČ': 'FLIGHT CONTROLLER', 'HLAVNÍ DESKA': 'MAIN BOARD', 'TISK 2.1': 'PRINT 2.1', 'KAFE 3.0': 'COFFEE 3.0', 'ZDROJ 12 V / 48 V': 'POWER 12 V / 48 V', 'ŠROUB': 'SCREW',
  '; + ě š č ř ž ý á í é = ´ ⌫': '` 1 2 3 4 5 6 7 8 9 0 - = ⌫', '⇥ Q W E R T Z U I O P ú ) ¨': '⇥ Q W E R T Y U I O P [ ] \\', '⇪ A S D F G H J K L ů § ↵ ↵': "⇪ A S D F G H J K L ; ' ↵ ↵", '⇧ Y X C V B N M , . - ⇧ ↑ END': '⇧ Z X C V B N M , . / ⇧ ↑ END',
};
let jazykovy = false;   // právě kreslená textura obsahuje text závislý na jazyku
const napis = s => { const en = NAPISY[s] ?? (typeof s === 'string' ? s.replace(/(\d),(\d)/g, '$1.$2') : s); if (en !== s) jazykovy = true; return JAZYK.j === 'cs' ? s : en; };
