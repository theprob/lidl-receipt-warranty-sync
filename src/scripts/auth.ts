import readline from "node:readline/promises";
import fs from "fs";
import path from "path";
import { LidlAuthHelper } from "../lib/auth-helper.js";

async function main() {
  console.log("\n================================================");
  console.log("🔐 Lidl Plus OAuth Bejelentkezés / Login Helper");
  console.log("================================================\n");

  const country = process.env.LIDL_COUNTRY || "HU";
  const language = process.env.LIDL_LANGUAGE || "hu-HU";

  const { codeVerifier, codeChallenge } = LidlAuthHelper.generatePkce();
  const loginUrl = LidlAuthHelper.getLoginUrl(codeChallenge, country, language);

  console.log("1. Nyiss meg egy InPrivate / Incognito böngészőablakot (vagy nyomj F12-t -> Network -> 'Preserve log').");
  console.log("   Open an InPrivate / Incognito browser window (or press F12 -> Network -> 'Preserve log').\n");
  console.log("2. Nyisd meg az alábbi linket / Open the following URL:\n");
  console.log(loginUrl);
  console.log("\n3. Jelentkezz be a Lidl Plus fiókodba / Sign in to your Lidl Plus account.");
  console.log("4. A belépés után / After login:");
  console.log("   - Másold ki a böngésző címsorából a teljes 'com.lidlplus.app://callback?code=...' URL-t.");
  console.log("     Copy the full redirect URL from the address bar (e.g., com.lidlplus.app://callback?code=...).");
  console.log("   - VAGY az F12 Network fülön az 'authorize' hívás 'Location' fejlécéből másold ki a 'code=' értéket.");
  console.log("     OR from the DevTools Network tab, copy the 'code=' query parameter from the Location header.\n");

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

    if (inputStr.includes("response_type=code") && inputStr.includes("code_challenge=")) {
      console.error("\n⚠️ Figyelem: A kiindulási bejelentkezési linket másoltad be a belépés előttről!");
      console.error("👉 Jelentkezz be a böngészőben, és a belépés UTÁNI 'code=' paramétert vagy visszairányítási URL-t másold ide!\n");
      process.exit(1);
    }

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

    console.log("\n⏳ Tokenek lekérése a Lidl szerverétől / Exchanging code for tokens...");
    const tokens = await LidlAuthHelper.exchangeCodeForTokens(
      code,
      codeVerifier
    );

    console.log("\n✅ Sikeres bejelentkezés / Authentication successful!");
    console.log("🔑 Refresh Token:", tokens.refresh_token.slice(0, 30) + "...\n");

    const envPath = path.resolve(process.cwd(), ".env");
    let envContent = "";

    if (fs.existsSync(envPath)) {
      envContent = fs.readFileSync(envPath, "utf-8");
    }

    if (envContent.includes("LIDL_REFRESH_TOKEN=")) {
      envContent = envContent.replace(
        /LIDL_REFRESH_TOKEN=.*/g,
        `LIDL_REFRESH_TOKEN="${tokens.refresh_token}"`
      );
    } else {
      envContent += `\nLIDL_REFRESH_TOKEN="${tokens.refresh_token}"\n`;
    }

    fs.writeFileSync(envPath, envContent.trim() + "\n", "utf-8");
    console.log("💾 A LIDL_REFRESH_TOKEN sikeresen elmentve a .env fájlba!");
    console.log("   Saved LIDL_REFRESH_TOKEN to .env successfully!");
    console.log("🎉 Mostantól a Trigger.dev task és a parancsok automatikusan futtathatók!\n");
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("\n❌ Hiba történt a token beváltása során / Error exchanging token:", message);
    process.exit(1);
  }
}

main().catch(console.error);
