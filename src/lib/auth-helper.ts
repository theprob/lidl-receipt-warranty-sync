import crypto from "crypto";

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  scope?: string;
}

export class LidlAuthHelper {
  private static CLIENT_ID = "LidlPlusNativeClient";
  private static CLIENT_SECRET = "secret";
  private static REDIRECT_URI = "com.lidlplus.app://callback";
  private static TOKEN_ENDPOINT = "https://accounts.lidl.com/connect/token";
  private static AUTH_ENDPOINT = "https://accounts.lidl.com/connect/authorize";

  private static getBasicAuthHeader(): string {
    const credentials = Buffer.from(
      `${this.CLIENT_ID}:${this.CLIENT_SECRET}`
    ).toString("base64");
    return `Basic ${credentials}`;
  }

  /**
   * Generates PKCE code_verifier and code_challenge (S256)
   */
  static generatePkce() {
    const codeVerifier = crypto
      .randomBytes(32)
      .toString("base64url");

    const codeChallenge = crypto
      .createHash("sha256")
      .update(codeVerifier)
      .digest("base64url");

    return { codeVerifier, codeChallenge };
  }

  /**
   * Builds the official Lidl OAuth login URL for the browser
   */
  static getLoginUrl(
    codeChallenge: string,
    country = "HU",
    language = "hu-HU"
  ): string {
    const params = new URLSearchParams({
      client_id: this.CLIENT_ID,
      response_type: "code",
      scope: "openid profile offline_access lpprofile lpapis",
      redirect_uri: this.REDIRECT_URI,
      code_challenge: codeChallenge,
      code_challenge_method: "S256",
      Country: country.toUpperCase(),
      language: language,
    });

    return `${this.AUTH_ENDPOINT}?${params.toString()}`;
  }

  /**
   * Exchanges an authorization code from callback URL for access and refresh tokens
   */
  static async exchangeCodeForTokens(
    code: string,
    codeVerifier: string
  ): Promise<TokenResponse> {
    const body = new URLSearchParams({
      grant_type: "authorization_code",
      code: code.trim(),
      redirect_uri: this.REDIRECT_URI,
      code_verifier: codeVerifier,
    });

    const res = await fetch(this.TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: this.getBasicAuthHeader(),
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      body: body.toString(),
    });

    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(`Token exchange failed (Status ${res.status}): ${err}`);
    }

    return (await res.json()) as TokenResponse;
  }

  /**
   * Uses a refresh_token to obtain a brand new access_token and rotated refresh_token
   */
  static async refreshTokens(refreshToken: string): Promise<TokenResponse> {
    const body = new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken.trim(),
    });

    const res = await fetch(this.TOKEN_ENDPOINT, {
      method: "POST",
      headers: {
        Authorization: this.getBasicAuthHeader(),
        "Content-Type": "application/x-www-form-urlencoded",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      },
      body: body.toString(),
    });

    if (!res.ok) {
      const err = await res.text().catch(() => "");
      throw new Error(`Token refresh failed (Status ${res.status}): ${err}`);
    }

    return (await res.json()) as TokenResponse;
  }
}
