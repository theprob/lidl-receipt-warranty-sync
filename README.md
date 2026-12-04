# Bespin Trigger.dev Tasks 🚀

Production Trigger.dev automatizációs feladatok, integrációk és szinkronizációk.

---

## 📦 Fő Funkciók és Feladatok

### 1. Lidl Plus Non-Food Nyugta Scraper & Notion Szinkronizáció
* **Task azonosító**: `lidl-receipts-sync`
* **Ütemezés**: `weekly-lidl-receipts-schedule` (Minden hétfőn 08:00 UTC / 09:00 vagy 10:00 CET)
* **Működési mechanizmus**:
  1. **Lidl Plus API lekérdezés**: Biztonságos OAuth refresh tokennel automatikusan lekéri a legfrissebb elektronikus nyugtákat a Lidl rendszeréből (`lidl.hu`).
  2. **Intelligens Termékszűrés és Feloldás**: 100%-os pontossággal kiszűri a nem-élelmiszer tartós cikkeket a 6–7 számjegyű **IAN cikkszám** és ÁFA adatok alapján (*Parkside, Silvercrest, Crivit, Ernesto, Livarno, Ultimate Speed, Tronic stb.*), és emberileg olvasható, magyar terméknévvé alakítja őket.
  3. **Garanciaszámítás**:
     * **5 év garancia**: *Parkside Performance* (fekete széria) és dedikált prémium gépek.
     * **3 év garancia**: Standard nem-élelmiszer tartós fogyasztási cikkek.
  4. **1:1 Headless Chromium PDF generálás**: A nyers bizonylati HTML-ből egy láthatatlan Chromium böngészőmotorral pixel-pontos, 80 mm-es hőpapír méretű, **Code 128 vonalkóddal** és **visszáru bizonylatokkal** ellátott PDF dokumentumot generál.
  5. **Közvetlen Notion Felhőtárhely Feltöltés**: A generált PDF-et közvetlenül a Notion natív AWS S3 tárhelyére menti el.
  6. **Valós idejű Formula 2.0 Státuszkövetés**: A Notion szerveroldali képletével dinamikusan számolja az aktív, lejárt és visszavitt állapotot, miközben teljes kézi felülbírálási lehetőséget biztosít.

---

## 🗂️ Notion Adatbázis Struktúra

A rendszer szigorúan oszlop-alapú tárolást valósít meg (az oldalak törzse tiszta marad), az alábbi mezőkkel:

| Mező neve | Típus | Leírás |
| :--- | :--- | :--- |
| **Termék neve** | `Title` | Feloldott, teljes magyar megnevezés |
| **Cikkszám / IAN** | `Rich Text` | Hivatalos 6–7 számjegyű termékkód |
| **Vásárlás dátuma** | `Date` (tartomány) | Vásárlás napja és a garancia lejárata (`start → end`) |
| **Vételár** | `Number` (Ft) | A termék bruttó egységára |
| **Nyugta végösszeg** | `Number` (Ft) | A teljes vásárlási bizonylat végösszege |
| **Üzlet** | `Select` | Formázott, egységes magyar Title Case boltnevek (pl. *Lidl - Biatorbágy Budaörsi út 4.*) |
| **Üzlet címe & Térkép** | `URL` | Közvetlen Google Maps keresési hivatkozás |
| **Nyugta azonosító** | `Rich Text` | Egyedi 23 jegyű hivatalos bizonylatszám |
| **Google Keresés** | `URL` | Közvetlen keresési link a termékre és cikkszámra |
| **Visszáru** | `Checkbox` | Automatikusan bepipálódik visszavitt/jóváírt termékeknél |
| **Garancia időtartama** | `Number` | Feltételezett garanciális időszak években (`3`, `5`) |
| **Garanciális ügyintézés** | `Select` | Kézi állapot (pl. *💰 Garanciában visszatérített*, *🔧 Garanciális csere*, *📦 Eladva*, *🗑️ Selejtezve*) |
| **Státusz** | `Formula` | Valós idejű dinamikus státusz a Notionben |
| **Eredeti Nyugta (PDF)** | `Files` | Közvetlen Notion felhőcsatolmány az 1:1 elektronikus nyugtamásolattal |

---

## 🛠️ Telepítés és Beállítás

### 1. Függőségek telepítése
```bash
npm install
```

### 2. Lidl Hitelesítés (Egyszeri művelet)
```bash
npm run auth
```
A parancs interaktívan bejelentkeztet a Lidl Plus fiókba és elmenti a le nem járó `LIDL_REFRESH_TOKEN`-t a `.env` fájlba.

### 3. Környezeti változók (`.env`)
```env
TRIGGER_SECRET_KEY=tr_dev_...
LIDL_REFRESH_TOKEN="8D4A3E..."
NOTION_API_KEY="ntn_..."
NOTION_DATABASE_ID="xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
```

---

## 🧑‍💻 Elérhető Parancsok

| Parancs | Leírás |
| :--- | :--- |
| `npm run sync` | A legutóbbi 10 nyugta manuális szinkronizálása a Notionbe. |
| `npm run backfill` | Teljes történeti ősfeltöltés (minden korábbi év és nyugta feldolgozása). |
| `npm run reset` | Adatbázis teljes archiválása és tiszta újraépítése. |
| `npm run auth` | Új Lidl Plus bejelentkezés és refresh token generálás. |
| `npm run dev` | Helyi Trigger.dev fejlesztői és tesztelési környezet futtatása (`dev` mód). |
| `npm run deploy` | Élesítés a **Trigger.dev Cloud** környezetbe (`production` deploy). |
| `npm run build` | TypeScript fordítás és típusellenőrzés. |
