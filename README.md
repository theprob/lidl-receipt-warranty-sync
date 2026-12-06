# Lidl Nyugta & Garancia Szinkronizáció 🛡️🧾

> Automatikus háttérszinkronizáció a **Lidl Plus nem-élelmiszer vásárlásaiból** a **Notion** rendszerébe intelligens garanciaszámítással, pixel-pontos 1:1 hőpapír POS PDF generálással, Code 128 vonalkódokkal és heti automatikus ütemezéssel a **Trigger.dev v3** motorján.

[![Trigger.dev v3](https://img.shields.io/badge/Trigger.dev-v3%20felkészített-purple?style=flat-square&logo=trigger.dev)](https://trigger.dev)
[![Notion API](https://img.shields.io/badge/Notion-API%20Integráció-black?style=flat-square&logo=notion)](https://developers.notion.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

🌐 **Elérhető nyelvek:** **Magyar** • [English](README.en.md)

---

## 📑 Tartalomjegyzék

- [📸 Vizuális Bemutató](#-vizuális-bemutató)
- [💡 Miért Készült Ez a Projekt?](#-miért-készült-ez-a-projekt)
- [🗂️ Notion Adatbázis Struktúra](#-notion-adatbázis-struktúra)
  - [Notion Nézetek](#notion-nézetek)
  - [Formula 2.0 Dinamikus Státusz Képlete](#formula-20-dinamikus-státusz-képlete)
- [🚀 Beállítás és Üzembe Helyezés](#-beállítás-és-üzembe-helyezés-enrollment)
  - [0. Lépés: Publikus Notion sablon duplikálása](#0-lépés-ajánlott-publikus-notion-sablon-duplikálása)
  - [1. Lépés: Repository letöltése és függőségek telepítése](#1-lépés-repository-letöltése-és-függőségek-telepítése)
  - [2. Lépés: Lidl Plus Hitelesítés](#2-lépés-lidl-plus-hitelesítés-zero-touch-egyszeri-bejelentkezés)
  - [3. Lépés: Notion Adatbázis & Integráció Előkészítése](#3-lépés-notion-adatbázis--integráció-előkészítése)
  - [4. Lépés: Környezeti Változók Beállítása (`.env`)](#4-lépés-környezeti-változók-beállítása-env)
  - [5. Lépés: Trigger.dev Beállítás és Élesítés](#5-lépés-triggerdev-beállítás-és-élesítés)
- [🛠️ Parancsok és Segédeszközök](#-parancsok-és-segédeszközök)
- [🔧 Haladó Beállítások](#-haladó-beállítások)
- [🛡️ Adatvédelem és Biztonság](#-adatvédelem-és-biztonság)
- [📄 Licenc](#-licenc)

---

## 📸 Vizuális Bemutató

### 1. Notion Garancia & Nyugtanyilvántartó Adatbázis
Minden nem-élelmiszer tartós fogyasztási cikk tiszta, strukturált adatbázis-sorként kerül mentésre valós idejű dinamikus státuszjelvényekkel, márkacímkékkel, egyetlen vásárlási dátummal és közvetlenül csatolt elektronikus nyugtamásolattal:

<img src="assets/notion-views/notion-minden_termek.jpeg" alt="Notion Adatbázis Előnézet — Minden termék nézet" width="100%" />

### 2. Eredeti 1:1 Hőpapír POS PDF Nyugták
A beépített láthatatlan Chromium böngészőmotor a nyers bizonylatból egy az egyben megegyező, 80 mm-es hőpapír méretű elektronikus PDF nyugtát állít elő, hivatalos Code 128 vonalkóddal és visszáru bizonylatokkal:

<p align="center">
  <img src="assets/receipt-pdf-preview.png" alt="Lidl 1:1 Hőpapír POS Nyugta Előnézet" width="340" />
</p>

### 3. Rendszerarchitektúra és Szinkronizációs Folyamat

<img src="assets/architecture-workflow.svg" alt="Rendszerarchitektúra és Szinkronizációs Folyamat" width="100%" />

---

## 💡 Miért Készült Ez a Projekt?

A Lidl Plus mobilalkalmazás tárolja a digitális vásárlási nyugtákat. Amikor azonban tartós nem-élelmiszer cikkeket vásárolunk kiterjesztett gyártói garanciával (*Parkside szerszámgépek, Livarno Home világítás, Silvercrest konyhai gépek, Crivit sportfelszerelések*):
- 📄 **A papírblokkok 3-5 év alatt elhalványulnak**, olvashatatlanná válnak vagy elvesznek.
- 🔍 Egy 4 évvel ezelőtti blokk visszakeresése a Lidl Plus alkalmazás görgetős felületén egy garanciális ügyintézés során rendkívül körülményes.
- 📆 Annak manuális nyilvántartása, hogy pontosan mikor jár le egy gép 3 vagy 5 éves jótállása, időigényes táblázatkezelést követelne meg.

A **Lidl Nyugta & Garancia Szinkronizáció** ezt a problémát teljesen automatizálja:
1. **Intelligens Termékszűrés**: 100%-os pontossággal kiszűri az élelmiszereket, és a hivatalos 6–7 számjegyű **IAN cikkszám** és 27%-os ÁFA kulcs alapján kizárólag a tartós fogyasztási cikkeket menti el.
2. **Emberi Terméknév Feloldás**: A pénztári rövidítéseket és kódokat (*pl. "PABSP 20-LI C3"*) magyar, emberileg olvasható márkanévvé alakítja (*"PARKSIDE PERFORMANCE Akkus sarokcsiszoló"*).
3. **Automatikus Garanciaszámítás**:
   - **5 év garancia**: *Parkside Performance* (fekete prémium széria) gépeknél automatikusan beállításra kerül.
   - **3 év garancia**: Standard nem-élelmiszer tartós fogyasztási cikkeknél.
4. **1:1 Headless Chromium PDF generálás**: A nyers bizonylati HTML-ből pixel-pontos, 80 mm-es hőpapír méretű, beolvasható **Code 128 vonalkóddal** ellátott PDF-et generál.
5. **Közvetlen Notion AWS S3 Feltöltés**: A generált PDF dokumentumot közvetlenül a Notion natív felhőtárhelyére tölti fel a hivatalos Notion File Upload API-n keresztül – nincs szükség külön külső tárhelyre vagy S3 előfizetésre.
6. **Notion Formula 2.0 Valós Idejű Státusz**: Dinamikus státuszt számol a Notion felületén (`🛡️ Aktív garancia`, `❌ Lejárt garancia`, `🔄 Visszáru`), miközben támogatja a kézi ügyintézési állapotokat is (`🔧 Garanciális csere`, `💰 Garanciában visszatérített`, `📦 Eladva`, `🗑️ Selejtezve`).
7. **Duplikációmentes Működés**: Biztosítja, hogy a korábban már rögzített nyugták és tételek ne duplázódjanak meg.

---

## 🗂️ Notion Adatbázis Struktúra

A rendszer szigorúan oszlop-alapú nyilvántartást valósít meg (az oldalak törzse tiszta marad):

| Oszlop neve | Típus | Leírás |
| :--- | :--- | :--- |
| **Termék neve** | `Title` | Feloldott, formázott teljes magyar terméknév |
| **Márka** | `Select` | A terméknévből feloldott sajátmárka (PARKSIDE, LIVARNO, SILVERCREST, …); szűrhető |
| **Státusz** | `Formula` | Valós idejű dinamikus státusz Formula 2.0 képlettel |
| **Cikkszám / IAN** | `Rich Text` | Hivatalos 6–7 számjegyű Lidl IAN termékkód |
| **Garancia időtartama** | `Number` | Garancia időtartama években (`3` vagy `5`) |
| **Vásárlás dátuma** | `Date` | Egyetlen vásárlási dátum (a garancia lejáratát a `Státusz` képlet számolja) |
| **Vételár** | `Number` (Ft) | A termék bruttó egységára |
| **Nyugta végösszeg** | `Number` (Ft) | A teljes vásárlási bizonylat végösszege |
| **Üzlet** | `Select` | Formázott bolt elnevezés (pl. *Lidl - Biatorbágy, Budaörsi út 4.*) |
| **Üzlet címe & Térkép** | `URL` | Közvetlen Google Maps keresési hivatkozás |
| **Eredeti Nyugta (PDF)** | `Files` | Közvetlen Notion csatolmány az 1:1 elektronikus nyugtamásolattal |
| **Nyugta azonosító** | `Rich Text` | Egyedi 23 jegyű hivatalos elektronikus bizonylatszám |
| **Nyugta sor** | `Rich Text` | Belső, nyers POS-sor az azonos IAN-ű több soros nyugták dedupe kulcsához (nézetekben rejtve) |
| **Google Keresés** | `URL` | Közvetlen link használati útmutatók és pótalkatrészek kereséséhez |
| **Visszáru** | `Checkbox` | Automatikusan bepipálódik, ha a terméket visszavitték/jóváírták |
| **Garanciális ügyintézés** | `Select` | Kézi ügyintézési állapot (Csere, Visszatérítve, Eladva, Selejtezve) |

### Notion Nézetek

**Minden termék (Table)** — alapértelmezett fül az összes rekorddal (329 sor), vásárlás dátuma szerint csökkenő sorrendben. A színes `Márka` oszlop mutatja a sajátmárkát; a gyorsszűrő chippel márkára szűrhető.

<img src="assets/notion-views/notion-minden_termek.jpeg" alt="Minden termék táblanézet" width="100%" />

**Aktív garanciák** — szűrt nézet (`Státusz` tartalmazza: `Aktív`), csak az érvényes garanciájú tételekkel; a lejárt és visszáruzott sorok kimaradnak.

<img src="assets/notion-views/notion-aktiv_garanciak.jpeg" alt="Aktív garanciák nézet" width="100%" />

**Naptár nézet** — a vásárlások a `Vásárlás dátuma` szerinti naptárban, hónap szerinti áttekintéshez.

<img src="assets/notion-views/notion-naptar.jpeg" alt="Naptár nézet" width="100%" />

**Visszáruk** — csak a bejelölt `Visszáru` sorok, azaz a visszavitt/jóváírt tételek.

<img src="assets/notion-views/notion-visszaruk.jpeg" alt="Visszáruk nézet" width="100%" />

**Részletek (oldal)** — egy rekord property-panelje (`Nyugta sor` a rejtett dedupe kulcs). A nyugtaszám és a PDF fájlnév ezen a képen adatvédelem miatt teljesen ki van takarva.

<img src="assets/notion-views/notion-reszletek.jpeg" alt="Rekord részletei" width="100%" />

### Formula 2.0 Dinamikus Státusz Képlete
A rendszer automatikusan beállítja a `Státusz` mezőben az alábbi hivatalos Notion képletet:
```javascript
if(
  !empty(prop("Garanciális ügyintézés")),
  prop("Garanciális ügyintézés"),
  if(
    prop("Visszáru"),
    "🔄 Visszáru",
    if(
      now() > dateEnd(prop("Vásárlás dátuma")),
      "❌ Lejárt garancia",
      "🛡️ Aktív garancia"
    )
  )
)
```

---

## 🚀 Beállítás és Üzembe Helyezés (Enrollment)

Az alábbi lépések végrehajtásával csatlakoztathatod a Lidl Plus fiókodat, a Notion felületedet és a Trigger.dev ütemezőt.

### 0. Lépés (ajánlott): Publikus Notion sablon duplikálása

Kezdd a kész, üres sablon oldallal — **mindkét nyelvi verziót** tartalmazza, az oszlopok, select-opciók, a Formula 2.0 státusz és mind a négy nézet már be van állítva:

**[Lidl bizonylat store (Template)](https://moored-crush-933.notion.site/Lidl-bizonylat-store-Template-42d121a49c27805f9c0ee4607dac5f80)**

- **EN — Lidl Non-Food Warranty & Receipts (Template)** — angol property-nevek és státusz-szövegek.
- **HU — Lidl Non-Food Garanciák & Nyugták (Template)** — magyar property-nevek és státusz-szövegek.

1. Nyisd meg a linket, és kattints a jobb felső **Duplicate** ikonra (a Notion előbb bejelentkezést kér, majd a saját workspace-edbe másolja az oldalt). Tartsd meg a nyelvednek megfelelő adatbázist, a másikat törölheted.
2. Hozz létre egy Notion **internal integration**-t (notion.so/profile/integrations), másold ki a tokent, és engedélyezd a Read/Insert/Update content jogokat.
3. A megtartott adatbázison: `...` → **Connections** → integráció hozzáadása.
4. Másold ki a 32 karakteres adatbázis-ID-t az URL-ből, és írd be `.env`-be `NOTION_DATABASE_ID` néven; a tokent `NOTION_API_KEY` néven.

Az első szinkron ellenőrzi a sémát; oszlopot, formulát vagy nézetet **nem** kell kézzel létrehoznod. A kliens a property-nevekből automatikusan felismeri az angol vagy magyar sémát; `NOTION_SCHEMA_LANG=en|hu` csak kényszerítéshez kell. Sablon nélkül a kód ugyan létrehozza a sémát, de a nézet-füleket kézzel kell beállítani.

### 1. Lépés: Repository letöltése és függőségek telepítése

```bash
git clone https://github.com/theprob/lidl-receipt-warranty-sync.git
cd lidl-receipt-warranty-sync
npm install
```

---

### 2. Lépés: Lidl Plus Hitelesítés (Zero-Touch Egyszeri Bejelentkezés)

A lekérdező a hivatalos Lidl Plus OAuth 2.0 PKCE hitelesítési folyamatot használja, amely egy le nem járó `LIDL_REFRESH_TOKEN`-t biztosít.

1. Indítsd el az automatikus bejelentkező parancsot:
   ```bash
   npm run auth
   ```
2. **Automatikus böngészős bejelentkezés (Zero-Touch)**:
   - Automatikusan megnyílik egy tiszta Microsoft Edge vagy Google Chrome ablak a hivatalos Lidl Plus belépési oldallal.
   - Jelentkezz be a Lidl fiókodba (jelszóval vagy Google belépéssel).
   - A sikeres belépést követően a script **automatikusan elkapja a visszairányítási kódot**, beváltja azt a refresh tokenre, elmenti a `.env` fájlba, és magától bezárja a böngészőablakot.
   - **Nem szükséges sem az F12 DevTools használata, sem URL-ek manuális másolgatása!**
3. *(Opcionális) Manuális mód terminálban*:
   - Fej nélküli Linux szervereken vagy ha manuálisan szeretnél belépni: `npm run auth -- --manual`.
   - A terminál kiírja a belépési linket, és bekéri a visszairányítási URL-t.

> 💡 **Többországos támogatás:** Alapértelmezetten Magyarország (`HU` / `hu-HU`) van beállítva. **Fontos:** A projekt eddig kizárólag a magyar Lidl Plus-szal (`lidl.hu`) volt tesztelve. Más európai országokkal is működhet a `LIDL_COUNTRY` és `LIDL_LANGUAGE` értékek `.env`-beli beállításával az `auth` előtt, de potenciálisan módosítani kell hozzá a kódot (pl. a `baseUrl`-t a `src/lib/lidl-client.ts`-ben és a nyugta-/terméknév-feldolgozást).

---

### 3. Lépés: Notion Adatbázis & Integráció Előkészítése

1. **Notion Belső Integráció létrehozása**:
   - Nyisd meg a [Notion Integrációs Portált](https://www.notion.so/profile/integrations).
   - Kattints a **+ New integration** gombra.
   - Adj neki egy tetszőleges nevet (pl. `Lidl Warranty Sync`), válaszd ki a munkaterületet, és ellenőrizd, hogy a **Read content**, **Update content**, és **Insert content** jogok aktívak-e.
   - Másold ki a kapott **Internal Integration Secret** kulcsot (`ntn_...` vagy `secret_...`).
2. **Sablon duplikálása (ajánlott) vagy adatbázis létrehozása**:
   - **Ajánlott:** duplikáld a publikus [Lidl bizonylat store (Template)](https://moored-crush-933.notion.site/Lidl-bizonylat-store-Template-42d121a49c27805f9c0ee4607dac5f80) oldalt a 0. lépés szerint — ebben már minden oszlop, select-opció, a Formula 2.0 státusz és a négy nézet benne van.
   - Ha mégis üres adatbázist szeretnél: hozz létre egy új üres teljes oldalas adatbázist, és nevezd el `Lidl Non-Food Garanciák & Nyugták` néven.
   - *Megjegyzés:* Az oszlopokat, select-opciókat és a Formula 2.0 státuszt az első szinkron automatikusan létrehozza. A négy nézet-fül csak akkor jön létre, ha sablonból indulsz.
3. **Adatbázis megosztása az Integrációval**:
   - Nyisd meg az imént létrehozott adatbázis oldalát a böngészőben vagy a Notion alkalmazásban.
   - Kattints a jobb felső sarokban található `...` (három pont) menüre.
   - Görgess le a **Connections** (Kapcsolatok) vagy **Connect to** opcióhoz.
   - Keresd meg és válaszd ki a létrehozott integrációdat (`Lidl Warranty Sync`).
4. **Database ID kimásolása**:
   - Nézd meg az adatbázis URL-jét a böngésző címsorában:
     ```text
     https://www.notion.so/munkaterulet/a1b2c3d4e5f6789012345678abcdef01?v=123...
     ```
   - A munkaterület neve utáni és a `?` előtti 32 karakteres azonosító a te **Database ID**-d (`a1b2c3d4e5f6789012345678abcdef01`).

---

### 4. Lépés: Környezeti Változók Beállítása (`.env`)

Másold le a mellékelt `.env.example` mintát:

```bash
cp .env.example .env
```

Töltsd ki a hiányzó értékeket:

```env
# Trigger.dev Hitelesítő adatok
TRIGGER_SECRET_KEY="tr_dev_xxxxxxxxxxxxxxxxxxxxxx"
TRIGGER_PROJECT_REF="proj_your_project_id"

# Lidl Plus Hitelesítés (Az npm run auth automatikusan feltölti)
LIDL_REFRESH_TOKEN="8D4A3E..."
LIDL_COUNTRY="HU"
LIDL_LANGUAGE="hu-HU"

# Notion Integráció
NOTION_API_KEY="ntn_xxxxxxxxxxxxxxxxxxxxxxxxxx"
NOTION_DATABASE_ID="a1b2c3d4e5f6789012345678abcdef01"
# Séma nyelve: "hu" (magyar sablon) vagy "en" (angol sablon)
# Kihagyva a property-nevekből automatikusan felismeri; üres adatbázisnál add meg.
NOTION_SCHEMA_LANG="hu"
```

---

### 5. Lépés: Trigger.dev Beállítás és Élesítés

1. **Trigger.dev fiók és projekt létrehozása**:
   - Regisztrálj a [cloud.trigger.dev](https://cloud.trigger.dev) oldalon.
   - Hozz létre egy új projektet (pl. `lidl-receipt-sync`).
   - Jegyezd fel a projekt azonosítódat (`proj_...`) a **Project Settings** → **General** / **API Keys** oldalról. *(A `TRIGGER_SECRET_KEY`-t csak akkor kell a helyi `.env` fájlba bemásolnod, ha a saját gépedről szeretnél `npm run dev`-et vagy `npm run deploy`-t futtatni — felhős GitHub Integration buildhez nem szükséges.)*
2. *(Opcionális)* **Helyi tesztelés fejlesztői módban**:
   - Csak akkor szükséges, ha élesítés előtt a saját gépedről szeretnél tesztfuttatást indítani:
   ```bash
   npm run dev
   ```
   - Nyisd meg a terminálban kapott helyi műszerfal linket, és indítsd el a `lidl-receipts-sync` feladatot teszt payloaddal (`{"maxPages": 1, "dryRun": true}`).
3. **Élesítés a Trigger.dev Cloud környezetbe** *(válassz egyet)*:
   - **A opció — Automatikus Git CI/CD (ajánlott)**:
     - A Trigger.dev projekted **Settings** oldalán kattints az **Install GitHub app** gombra, és kösd be a repository-t.
     - Állítsd be a `main` ágat **Production** követett ágnak (opcionálisan a `development`/`staging` ágat **Staging**-nek, vagy kapcsold be a **Preview** deployt a Pull Requestekhez). Innentől minden push/merge automatikusan deployol.
   - **B opció — Manuális CLI deploy**:
     ```bash
     npm run deploy
     ```
4. **Felhős Környezeti Változók beállítása (lépésről lépésre)**:
   - Nyisd meg a projektedet a [Trigger.dev Cloud Dashboardon](https://cloud.trigger.dev), majd a bal oldali menüben válaszd az **Environment Variables** menüpontot.
   - Kattints a **New Environment Variable** (vagy **Import from .env**) gombra, és válaszd ki a célkörnyezetet (**Production**; ha használsz branch/PR alapú deployt, akkor a **Staging** / **Preview** környezetekhez is add hozzá).
   - Vedd fel az alábbi változókat a helyi `.env` fájlodból:
     - `TRIGGER_PROJECT_REF` — A `proj_...` projekt azonosítód a **Project Settings** → **General** / **API Keys** oldalról (felhős GitHub Integration buildhez szükséges, mert a `trigger.config.ts` a `process.env.TRIGGER_PROJECT_REF`-et olvassa).
     - `LIDL_REFRESH_TOKEN` — A 2. lépésben az `npm run auth` által generált refresh token.
     - `NOTION_API_KEY` — A 3. lépésben létrehozott Notion Internal Integration Secret (`ntn_...` vagy `secret_...`).
     - `NOTION_DATABASE_ID` — A 3. lépésben kimásolt 32 karakteres Notion adatbázis-ID.
     - `NOTION_SCHEMA_LANG` *(opcionális)* — Csak akkor add meg (`"en"` vagy `"hu"`), ha kézzel szeretnéd kényszeríteni a séma nyelvét; különben automatikusan felismeri az adatbázisból.
   - Mentsd el a változókat a felhős futtatás vagy deploy előtt.
5. **Automatikus ütemezés**:
   - A `weekly-lidl-receipts-schedule` nevű ütemezett feladat mostantól minden hétfőn reggel 08:00 UTC időpontban (`cron: 0 8 * * 1`) automatikusan lefut, folyamatosan naprakészen tartva a Notion garancianyilvántartásodat!

---

## 🛠️ Parancsok és Segédeszközök

| Parancs | Leírás |
| :--- | :--- |
| `npm run auth` | Interaktív Lidl Plus OAuth bejelentkezés és a le nem járó `LIDL_REFRESH_TOKEN` mentése. |
| `npm run sync` | A legutóbbi nyugták (2 oldal, ~20 nyugta) manuális szinkronizálása a Notionbe. |
| `npm run backfill` | Teljes történeti ősfeltöltés: a fiók összes korábbi nyugtájának átvizsgálása és feltöltése. |
| `npm run clean` | Átvizsgálja a Notion adatbázist és archiválja az azonos nyugta- és IAN-kóddal rendelkező duplikált sorokat. |
| `npm run reset` | Törli (archiválja) az összes jelenlegi sort a Notion adatbázisban és tisztán újraszinkronizálja az utolsó 10 nyugtát. |
| `npm run dev` | Helyi Trigger.dev v3 fejlesztői környezet indítása. |
| `npm run deploy` | Élesítés a Trigger.dev felhőbe az automatikus heti időzítéssel. |
| `npm run build` | TypeScript fordítás és típusellenőrzés. |

---

## 🔧 Haladó Beállítások

### Egyedi Garanciaszabályok Testreszabása
A garanciaszámítás logikája a `src/lib/product-helper.ts` fájlban található. Alapértelmezetten:
- A `PERFORMANCE`, `PERF`, `5 ÉV`, `5 ÉVES` szövegeket, vagy Parkside Performance termékkódokat (`PPK`, `PABSP`, `PSBAP`, `PPMA`, `PASSP`) tartalmazó termékek **5 év garanciát** kapnak.
- Minden más nem-élelmiszer tartós cikk automatikusan **3 év garanciát** kap.
- A szabályok finomításához szerkeszd a `calculateWarranty()` függvényt a `src/lib/product-helper.ts` fájlban.

### Headless Chromium a felhőben
A PDF renderelés Puppeteer-t használ, a `trigger.config.ts` fájlban beállított `@trigger.dev/build/extensions/puppeteer` kiegészítővel. Ha egyedi Docker konténerben futtatod, szükség esetén add meg:
```env
PUPPETEER_EXECUTABLE_PATH="/usr/bin/chromium"
```

---

## 🛡️ Adatvédelem és Biztonság

- **Nincsenek beégetett titkok**: Minden hitelesítési token, adatbázis-azonosító és kulcs szigorúan környezeti változókból töltődik be.
- **Gitignore védelem**: A letöltött bizonylati HTML fájlok és a helyben generált PDF-ek a `receipts/` mappában automatikusan figyelmen kívül vannak hagyva, így a személyes vásárlási adatok sosem kerülnek a nyilvános verziókövetésbe.
- **Közvetlen S3 feltöltés**: A PDF nyugták a futtató gép memóriájából közvetlenül a Notion hivatalos felhőtárhelyére töltődnek fel, köztes harmadik fél bevonása nélkül.

---

## 📄 Licenc

Ez a projekt a [MIT Licenc](LICENSE) feltételei szerint használható.
Minden márkanév (*Lidl, Parkside, Livarno, Silvercrest, Crivit, Ernesto*) a bejegyzett tulajdonosaik tulajdonát képezi.
