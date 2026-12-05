import readline from "node:readline/promises";
import fs from "fs";
import path from "path";
import puppeteer from "puppeteer";
import { LidlAuthHelper } from "../lib/auth-helper.js";

function getBrowserPath(): string | null {
  const candidates = [
    // Windows Edge & Chrome
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    // macOS
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    // Linux
    "/usr/bin/google-chrome",
    "/usr/bin/microsoft-edge",
    "/usr/bin/chromium-browser",
    "/usr/bin/chromium",
  ];

  for (const c of candidates) {
    if (fs.existsSync(c)) {
      return c;
    }
  }
  return null;
}

function saveRefreshTokenToEnv(refreshToken: string) {
  const envPath = path.resolve(process.cwd(), ".env");
  let envContent = "";

  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, "utf-8");
  }

  if (envContent.includes("LIDL_REFRESH_TOKEN=")) {
    envContent = envContent.replace(
      /LIDL_REFRESH_TOKEN=.*/g,
      `LIDL_REFRESH_TOKEN="${refreshToken}"`
    );
  } else {
    envContent += `\nLIDL_REFRESH_TOKEN="${refreshToken}"\n`;
  }

  fs.writeFileSync(envPath, envContent.trim() + "\n", "utf-8");
  console.log("💾 A LIDL_REFRESH_TOKEN sikeresen elmentve a .env fájlba!");
  console.log("   Saved LIDL_REFRESH_TOKEN to .env successfully!");
  console.log("🎉 Mostantól a Trigger.dev task és a parancsok automatikusan futtathatók!\n");
}

async function main() {
  console.log("\n=======================================================");
  console.log("🔐 Lidl Plus Automata Bejelentkezés / Zero-Touch Auth");
  console.log("=======================================================\n");

  const country = process.env.LIDL_COUNTRY || "HU";
  const language = process.env.LIDL_LANGUAGE || "hu-HU";

  const { codeVerifier, codeChallenge } = LidlAuthHelper.generatePkce();
  const loginUrl = LidlAuthHelper.getLoginUrl(codeChallenge, country, language);

  const browserPath = getBrowserPath();
  const forceManual = process.argv.includes("--manual");

  // Automated browser mode when a local browser is detected
  if (browserPath && !forceManual) {
    console.log("🚀 Megnyitjuk a bejelentkező böngészőablakot...");
    console.log("👉 Jelentkezz be a megnyíló ablakban (Google fiókkal, jelszóval stb.)!");
    console.log("✨ A sikeres belépés után a rendszer automatikusan elkapja a tokent és bezárja az ablakot!\n");

    try {
      const browser = await puppeteer.launch({
        executablePath: browserPath,
        headless: false,
        defaultViewport: null,
        args: ["--window-size=600,750", "--no-sandbox"],
      });

      const pages = await browser.pages();
      const page = pages.length > 0 ? pages[0] : await browser.newPage();

      let codeResolved = false;

      const handleUrl = async (urlStr: string) => {
        if (codeResolved) return;

        if (urlStr.includes("com.lidlplus.app://callback") || urlStr.includes("code=")) {
          const urlMatch = urlStr.match(/[?&]code=([^&]+)/);
          if (urlMatch) {
            codeResolved = true;
            const code = urlMatch[1];
            console.log("\n🎯 Belépés észlelve, authorization code automatikusan elkapva!");

            try {
              console.log("⏳ Tokenek lekérése a Lidl szerverétől...");
              const tokens = await LidlAuthHelper.exchangeCodeForTokens(
                code,
                codeVerifier
              );

              console.log("\n✅ Sikeres bejelentkezés / Authentication successful!");
              console.log("🔑 Refresh Token:", tokens.refresh_token.slice(0, 30) + "...\n");

              saveRefreshTokenToEnv(tokens.refresh_token);
            } catch (err: unknown) {
              const message = err instanceof Error ? err.message : String(err);
              console.error("❌ Hiba a token beváltásakor:", message);
            } finally {
              await browser.close().catch(() => {});
              process.exit(0);
            }
          }
        }
      };

      page.on("request", (req) => {
        handleUrl(req.url());
      });

      page.on("response", (res) => {
        const headers = res.headers();
        if (headers["location"]) {
          handleUrl(headers["location"]);
        }
      });

      page.on("framenavigated", (frame) => {
        if (frame === page.mainFrame()) {
          handleUrl(frame.url());
        }
      });

      await page.goto(loginUrl, { waitUntil: "domcontentloaded" }).catch(() => {});
      return;
    } catch (launchErr: unknown) {
      const message = launchErr instanceof Error ? launchErr.message : String(launchErr);
      console.warn("⚠️ Nem sikerült elindítani a böngészőt automatikusan:", message);
      console.log("👉 Átváltás manuális bejelentkezési módra...\n");
    }
  }

  // Fallback manual mode (for headless environments or when requested)
  console.log("1. Nyiss meg egy InPrivate / Incognito böngészőablakot.");
  console.log("2. Nyisd meg az alábbi linket:\n");
  console.log(loginUrl);
  console.log("\n3. Jelentkezz be a Lidl Plus fiókodba.");
  console.log("4. A belépés után másold be ide a visszairányítási URL-t vagy a code-ot:\n");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const answer = await rl.question(
    "👉 Illeszd be a visszairányítási URL-t vagy a code-ot / Paste redirect URL or code: "
  );
  rl.close();

  try {
    const inputStr = answer.trim();
    let code = inputStr;

    if (inputStr.includes("code=")) {
      const urlMatch = inputStr.match(/[?&]code=([^&]+)/);
      if (urlMatch) {
        code = urlMatch[1];
      }
    }

    if (!code) {
      console.error("❌ Nem található érvényes code / No valid authorization code found.");
      process.exit(1);
    }

    console.log("\n⏳ Tokenek lekérése a Lidl szerverétől...");
    const tokens = await LidlAuthHelper.exchangeCodeForTokens(
      code,
      codeVerifier
    );

    console.log("\n✅ Sikeres bejelentkezés!");
    console.log("🔑 Refresh Token:", tokens.refresh_token.slice(0, 30) + "...\n");

    saveRefreshTokenToEnv(tokens.refresh_token);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("\n❌ Hiba történt a token beváltása során:", message);
    process.exit(1);
  }
}

main().catch(console.error);
