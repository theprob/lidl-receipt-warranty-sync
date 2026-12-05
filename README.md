# Lidl Receipt & Warranty Sync 🛡️🧾

> Automated synchronization of **Lidl Plus non-food purchases** to **Notion** with intelligent warranty calculation, 1:1 pixel-perfect thermal POS PDF generation, Code 128 barcodes, and weekly background scheduling powered by **Trigger.dev v3**.

[![Trigger.dev v3](https://img.shields.io/badge/Trigger.dev-v3%20ready-purple?style=flat-square&logo=trigger.dev)](https://trigger.dev)
[![Notion API](https://img.shields.io/badge/Notion-API%20Integrated-black?style=flat-square&logo=notion)](https://developers.notion.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg?style=flat-square)](LICENSE)

🌐 **Languages:** **English** • [Magyar (Hungarian)](README.hu.md)

---

## 📑 Table of Contents

- [📸 Visual Overview](#-visual-overview)
- [💡 Why This Project?](#-why-this-project)
- [🗂️ Notion Database Structure](#-notion-database-structure)
  - [Notion Views](#notion-views)
  - [Real-Time Formula 2.0 Expression](#real-time-formula-20-expression)
- [🚀 Setup & Enrollment Guide](#-setup--enrollment-guide)
  - [Step 0: Duplicate the public Notion template](#step-0-recommended-duplicate-the-public-notion-template)
  - [Step 1: Clone Repository & Install Dependencies](#step-1-clone-repository--install-dependencies)
  - [Step 2: Lidl Plus Authentication](#step-2-lidl-plus-authentication-zero-touch-enrollment)
  - [Step 3: Notion Database & Integration Setup](#step-3-notion-database--integration-setup)
  - [Step 4: Configure Environment Variables](#step-4-configure-environment-variables)
  - [Step 5: Trigger.dev Setup & Deployment](#step-5-triggerdev-setup--deployment)
- [🛠️ CLI Commands & Utilities](#-cli-commands--utilities)
- [🔧 Advanced Configuration](#-advanced-configuration)
- [🛡️ Privacy & Security](#-privacy--security)
- [📄 License](#-license)

---

## 📸 Visual Overview

### 1. Notion Warranty & Receipts Database
Every non-food item is captured as a clean, structured database row featuring dynamic real-time status badges, brand tags, a single purchase date, and direct PDF receipts:

<img src="assets/notion-views/notion-minden_termek.jpeg" alt="Notion Database Preview — Minden termék view" width="100%" />

### 2. Authentic 1:1 Thermal POS PDF Receipts
A headless Chromium engine generates thermal 80 mm POS receipts matching authentic store register prints, complete with Code 128 barcodes and return receipts:

<p align="center">
  <img src="assets/receipt-pdf-preview.png" alt="Lidl 1:1 Thermal POS Receipt Preview" width="340" />
</p>

### 3. Architecture & Sync Workflow

<img src="assets/architecture-workflow.svg" alt="Architecture & Sync Workflow" width="100%" />

---

## 💡 Why This Project?

Lidl Plus stores electronic receipts for all your grocery and non-food purchases. However, when purchasing consumer goods with extended manufacturer warranties (*Parkside power tools, Livarno Home lighting, Silvercrest kitchen appliances, Crivit sports equipment*):
- 📄 **Thermal receipts fade away** or get misplaced over 3 to 5 years.
- 🔍 Searching for a 4-year-old receipt inside the Lidl Plus mobile app during a warranty service claim is slow and cumbersome.
- 📆 Tracking when a tool's 3-year or 5-year warranty expires requires manual spreadsheets.

**Lidl Receipt & Warranty Sync** solves this end-to-end:
1. **Intelligent Non-Food Filtering**: Automatically discards grocery items and isolates durable non-food goods using official 6–7 digit **IAN product codes** and VAT tax classifications.
2. **Product Name Resolution**: Normalizes cryptic cash register abbreviations into readable, branded product titles (*e.g., "PABSP 20-LI C3" → "PARKSIDE PERFORMANCE Akkus sarokcsiszoló"*).
3. **Smart Warranty Calculation**:
   - **5-Year Warranty**: Automatically assigned to *Parkside Performance* (black series) tools and premium machinery.
   - **3-Year Warranty**: Standard warranty assigned to consumer non-food items.
4. **1:1 Pixel-Perfect POS PDF Generation**: Uses headless Chromium to print authentic 80 mm thermal receipts featuring scannable **Code 128 barcodes** and return receipt slips.
5. **Direct Notion Native Cloud Upload**: Automatically uploads generated PDFs directly to Notion's AWS S3 storage via the official Notion File Upload API—no third-party cloud buckets required.
6. **Notion Formula 2.0 Live Status**: Computes dynamic warranty statuses in real-time (`🛡️ Aktív garancia`, `❌ Lejárt garancia`, `🔄 Visszáru`) while respecting manual management overrides (`🔧 Garanciális csere`, `💰 Garanciában visszatérített`, `📦 Eladva`, `🗑️ Selejtezve`).
7. **Zero Duplicate Guarantee**: Ensures receipts and items already present in your Notion database are skipped or updated without duplicates.

---

## 🗂️ Notion Database Structure

The integration operates strictly column-based (leaving page bodies clean):

| Property Name | Property Type | Description |
| :--- | :--- | :--- |
| **Termék neve** | `Title` | Resolved and formatted brand product name |
| **Márka** | `Select` | Private-label brand resolved from the product name (PARKSIDE, LIVARNO, SILVERCREST, …); filterable |
| **Státusz** | `Formula` | Dynamic real-time warranty status calculated via Formula 2.0 |
| **Cikkszám / IAN** | `Rich Text` | Official 6–7 digit Lidl IAN article number |
| **Garancia időtartama** | `Number` | Warranty length in years (`3` or `5`) |
| **Vásárlás dátuma** | `Date` | Single purchase date (warranty expiry is computed by the `Státusz` formula) |
| **Vételár** | `Number` (HUF) | Gross purchase price of the item |
| **Nyugta végösszeg** | `Number` (HUF) | Total gross receipt purchase amount |
| **Üzlet** | `Select` | Clean formatted store name (e.g. *Lidl - Biatorbágy, Budaörsi út 4.*) |
| **Üzlet címe & Térkép** | `URL` | Direct Google Maps search link to the store |
| **Eredeti Nyugta (PDF)** | `Files` | Direct Notion attachment containing the 1:1 thermal POS PDF |
| **Nyugta azonosító** | `Rich Text` | Unique 23-digit electronic Lidl receipt ID |
| **Nyugta sor** | `Rich Text` | Internal raw POS line used as dedupe key for same-IAN multi-line receipts (hidden in views) |
| **Google Keresés** | `URL` | Direct search link for user manuals and replacement parts |
| **Visszáru** | `Checkbox` | Automatically checked if item was returned/refunded |
| **Garanciális ügyintézés** | `Select` | Manual lifecycle tag (Replacement, Refunded, Sold, Scrapped) |

### Notion Views

**Minden termék (Table)** — default tab with every record (329 rows), sorted by purchase date (newest first). The colored `Márka` column identifies the private label; the quick filter chip filters by brand.

<img src="assets/notion-views/notion-minden_termek.jpeg" alt="Minden termék table view" width="100%" />

**Aktív garanciák** — filtered view (`Státusz` contains `Aktív`), showing only items whose warranty is still valid; expired units and returns are excluded.

<img src="assets/notion-views/notion-aktiv_garanciak.jpeg" alt="Aktív garanciák view" width="100%" />

**Naptár nézet** — purchases placed on a calendar by `Vásárlás dátuma`, useful for spotting which month a warranty item was bought in.

<img src="assets/notion-views/notion-naptar.jpeg" alt="Calendar view" width="100%" />

**Visszáruk** — filtered to rows where `Visszáru` is checked, i.e. returned or refunded items.

<img src="assets/notion-views/notion-visszaruk.jpeg" alt="Visszáruk view" width="100%" />

**Részletek (page)** — a single record's properties (`Nyugta sor` is the hidden dedupe key). The receipt number and the PDF filename are fully redacted in this screenshot for privacy.

<img src="assets/notion-views/notion-reszletek.jpeg" alt="Record details" width="100%" />

### Real-Time Formula 2.0 Expression
The `Státusz` column is automatically configured with this Notion Formula:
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

## 🚀 Setup & Enrollment Guide

Follow these three steps to enroll your Lidl Plus account, Notion database, and Trigger.dev scheduler.

### Step 0 (recommended): Duplicate the public Notion template

Start from the ready-made, empty template page — it contains **both language versions** with columns, select options, the Formula 2.0 status and all four views already configured:

**[Lidl bizonylat store (Template)](https://moored-crush-933.notion.site/Lidl-bizonylat-store-Template-42d121a49c27805f9c0ee4607dac5f80)**

- **EN — Lidl Non-Food Warranty & Receipts (Template)** — English property names and status labels.
- **HU — Lidl Non-Food Garanciák & Nyugták (Template)** — Hungarian property names and status labels.

1. Open the link and click the **Duplicate** icon in the top-right (Notion asks you to log in first, then copies the page into your workspace). Keep the database matching your language and delete the other one.
2. Create a Notion **internal integration** (notion.so/profile/integrations), copy its token, and enable Read/Insert/Update content.
3. On the kept database: `...` → **Connections** → add your integration.
4. Copy the 32-character database ID from the database URL and set it as `NOTION_DATABASE_ID` in `.env`, with the token as `NOTION_API_KEY`.

The first sync run verifies the schema; you do **not** need to create any columns, formulas or views by hand. The client auto-detects whether the database uses English or Hungarian property names; `NOTION_SCHEMA_LANG=en|hu` is only needed to force a language. If you skip the template, the code provisions the schema itself, but the view tabs must be created manually.

### Step 1: Clone Repository & Install Dependencies

```bash
git clone https://github.com/theprob/lidl-receipt-warranty-sync.git
cd lidl-receipt-warranty-sync
npm install
```

---

### Step 2: Lidl Plus Authentication (Zero-Touch Enrollment)

The authentication process utilizes the official Lidl Plus OAuth 2.0 PKCE flow to generate an evergreen `LIDL_REFRESH_TOKEN`.

1. Run the zero-touch authentication helper:
   ```bash
   npm run auth
   ```
2. **Zero-Touch Automated Browser**:
   - A clean Microsoft Edge or Google Chrome window opens automatically to the official Lidl Plus login page.
   - Simply sign in using your Lidl account (passwords, Google sign-in, etc. work seamlessly).
   - Upon successful login, the script automatically intercepts the OAuth callback redirect, extracts the authorization code, retrieves your refresh token, and saves it to `.env`.
   - The browser window closes automatically upon completion—**no DevTools, F12, or manual URL copying required!**
3. *(Optional) Headless / Manual Mode*:
   - If running on a headless Linux server without a GUI, run `npm run auth -- --manual`.
   - The CLI will print the URL for manual browser login and prompt you to paste the redirect URL.

> 💡 **Multi-country support:** By default, authentication connects to `HU` (`hu-HU`). **Note:** This project has only been tested with Hungarian Lidl Plus (`lidl.hu`). While other European countries may work by setting `LIDL_COUNTRY` and `LIDL_LANGUAGE` in `.env` before running `npm run auth`, code modifications (e.g., `baseUrl` in `src/lib/lidl-client.ts` and receipt/product parsing) may be required.

---

### Step 3: Notion Database & Integration Setup

1. **Create an Internal Notion Integration**:
   - Go to [Notion Integrations Portal](https://www.notion.so/profile/integrations).
   - Click **+ New integration**.
   - Name it `Lidl Warranty Sync`, select your workspace, and ensure **Read content**, **Update content**, and **Insert content** permissions are granted.
   - Copy the generated **Internal Integration Secret** (`ntn_...` or `secret_...`).
2. **Duplicate the Template (recommended) or Create a Database**:
   - **Recommended:** duplicate the public [Lidl bizonylat store (Template)](https://moored-crush-933.notion.site/Lidl-bizonylat-store-Template-42d121a49c27805f9c0ee4607dac5f80) as described in Step 0 — it already contains all columns, select options, the Formula 2.0 status and the four views.
   - If you prefer a blank database instead: create a new empty full-page database in your workspace and name it `Lidl Non-Food Garanciák & Nyugták`.
   - *Note:* Columns, select options and the Formula 2.0 status are provisioned automatically on the first sync run. The four view tabs are only included when you start from the template.
3. **Share the Database with your Integration**:
   - Open your Notion database in the browser or app.
   - Click the `...` menu in the top right corner.
   - Scroll down to **Connections** (or **Connect to**).
   - Search for and select your integration (`Lidl Warranty Sync`).
4. **Copy Database ID**:
   - Look at your database URL:
     ```text
     https://www.notion.so/myworkspace/a1b2c3d4e5f6789012345678abcdef01?v=123...
     ```
   - The 32-character string between the workspace name and the `?` query mark is your **Database ID** (`a1b2c3d4e5f6789012345678abcdef01`).

---

### Step 4: Configure Environment Variables

Create your `.env` file by copying `.env.example`:

```bash
cp .env.example .env
```

Populate the values in `.env`:

```env
# Trigger.dev Credentials
TRIGGER_SECRET_KEY="tr_dev_xxxxxxxxxxxxxxxxxxxxxx"
TRIGGER_PROJECT_REF="proj_your_project_id"

# Lidl Plus Authentication (Auto-populated by npm run auth)
LIDL_REFRESH_TOKEN="8D4A3E..."
LIDL_COUNTRY="HU"
LIDL_LANGUAGE="hu-HU"

# Notion Integration
NOTION_API_KEY="ntn_xxxxxxxxxxxxxxxxxxxxxxxxxx"
NOTION_DATABASE_ID="a1b2c3d4e5f6789012345678abcdef01"
# Schema language: "hu" (Hungarian template) or "en" (English template)
# Auto-detected from property names when omitted; set explicitly for a blank database.
NOTION_SCHEMA_LANG="hu"
```

---

### Step 5: Trigger.dev Setup & Deployment

1. **Create a Trigger.dev Account & Project**:
   - Sign up at [cloud.trigger.dev](https://cloud.trigger.dev).
   - Create a new project named `lidl-receipt-sync`.
   - Note your project ref (`proj_...`) from **Project Settings** → **General** / **API Keys**. *(You only need to copy `TRIGGER_SECRET_KEY` into your local `.env` if you plan to run `npm run dev` or `npm run deploy` from your machine — it is not required for cloud GitHub Integration builds.)*
2. *(Optional)* **Test Locally with Trigger.dev Dev Mode**:
   - Only needed if you want to test runs from your local machine before deploying:
   ```bash
   npm run dev
   ```
   - Open the local dashboard link displayed in your terminal and trigger `lidl-receipts-sync` manually with `{"maxPages": 1, "dryRun": true}`.
3. **Deploy to Trigger.dev Cloud** *(choose one)*:
   - **Option A — Automatic Git CI/CD (recommended)**:
     - In your Trigger.dev project **Settings**, click **Install GitHub app** and connect your repository.
     - Set `main` as your **Production** tracking branch (and optionally map a `development`/`staging` branch to **Staging**, or enable **Preview** deployments for Pull Requests). Every push or merge deploys automatically.
   - **Option B — Manual CLI Deploy**:
     ```bash
     npm run deploy
     ```
4. **Configure Cloud Environment Variables (Step-by-Step)**:
   - Open your project in the [Trigger.dev Cloud Dashboard](https://cloud.trigger.dev) and select **Environment Variables** from the left sidebar.
   - Click **New Environment Variable** (or **Import from .env**) and select the target environment (**Production**; also add them to **Staging** or **Preview** if you use branch/PR deployments).
   - Add each variable from your local `.env` file:
     - `TRIGGER_PROJECT_REF` — Your `proj_...` project ID from **Project Settings** → **General** / **API Keys** (required for cloud GitHub Integration builds because `trigger.config.ts` reads `process.env.TRIGGER_PROJECT_REF`).
     - `LIDL_REFRESH_TOKEN` — The refresh token generated by `npm run auth` in Step 2.
     - `NOTION_API_KEY` — Your Notion Internal Integration Secret (`ntn_...` or `secret_...`) from Step 3.
     - `NOTION_DATABASE_ID` — Your 32-character Notion database ID from Step 3.
     - `NOTION_SCHEMA_LANG` *(optional)* — Set to `"en"` or `"hu"` only if you want to force a schema language; otherwise it is auto-detected from your database.
   - Save the variables before triggering or deploying a cloud run.
5. **Scheduled Execution**:
   - The task `weekly-lidl-receipts-schedule` will now automatically run every Monday at 08:00 AM UTC (`cron: 0 8 * * 1`), keeping your Notion warranty records continuously synchronized!

---

## 🛠️ CLI Commands & Utilities

| Command | Description |
| :--- | :--- |
| `npm run auth` | Interactive OAuth PKCE login helper to obtain and save `LIDL_REFRESH_TOKEN`. |
| `npm run sync` | Manually synchronizes the latest receipts (top 2 pages) to Notion. |
| `npm run backfill` | Exhaustive historical sync: scans every page of your Lidl Plus history and imports all lifetime non-food purchases. |
| `npm run clean` | Scans Notion and archives duplicate rows based on receipt ID and IAN. |
| `npm run reset` | Archives all current rows in the Notion DB and performs a fresh sync of the last 10 receipts. |
| `npm run dev` | Runs the local Trigger.dev v3 development server and telemetry. |
| `npm run deploy` | Deploys tasks and the weekly cron schedule to Trigger.dev Cloud. |
| `npm run build` | Compiles TypeScript and validates types. |

---

## 🔧 Advanced Configuration

### Customizing Warranty Rules
Warranty logic is centralized in `src/lib/product-helper.ts`. By default:
- Products containing `PERFORMANCE`, `PERF`, `5 ÉV`, `5 ÉVES`, `5-YEAR`, or Parkside Performance product series codes (`PPK`, `PABSP`, `PSBAP`, `PPMA`, `PASSP`) receive a **5-year warranty**.
- All other non-food articles receive a **3-year warranty**.
- To adjust terms or add brand rules, edit `calculateWarranty()` in `src/lib/product-helper.ts`.

### Headless Chromium in Production
PDF rendering uses Puppeteer with `@trigger.dev/build/extensions/puppeteer` configured in `trigger.config.ts`. If running in Docker or restricted serverless environments, ensure:
```env
PUPPETEER_EXECUTABLE_PATH="/usr/bin/chromium"
```
is defined if custom browser binaries are required.

---

## 🛡️ Privacy & Security

- **Zero Hardcoded Secrets**: All authentication tokens, database IDs, and project refs are strictly loaded from environment variables.
- **Local Artifacts Ignored**: Raw HTML receipts and generated PDFs stored in `./receipts` are ignored by `.gitignore` to prevent committing personal purchase histories.
- **Direct S3 Upload**: Receipts are transferred directly from memory/local run to Notion's AWS S3 storage; no intermediate public hosting or unsecured buckets are used.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).
All brand names (*Lidl, Parkside, Livarno, Silvercrest, Crivit, Ernesto*) belong to their respective owners.
