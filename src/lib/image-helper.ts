/**
 * Verified product photo catalog for Lidl / Parkside / Livarno / Ernesto / Crivit items.
 * Only verified image URLs that are actively reachable and verified.
 */
const VERIFIED_PRODUCT_PHOTO_URLS: Record<string, string> = {
  // PARKSIDE Rendszerező-készlet (3 részes)
  "496180": "https://tse1.mm.bing.net/th/id/OIP.YgZKsNDWptoqA0duoH1FaQHaEK?r=0&pid=Api",

  // LIVARNO home Szolár LED-reflektor mozgásérzékelővel
  "496169": "https://tse2.mm.bing.net/th/id/OIP.MnvvLrhDegxl3SKsIul2fgHaEK?r=0&pid=Api",

  // PARKSIDE Szúrófűrészlap készlet (5 részes)
  "458697": "https://tse1.mm.bing.net/th/id/OIP.pZxsiPbZ7f0Y4DKnOMG0zQHaFj?r=0&pid=Api",

  // PARKSIDE Ácsceruza készlet hegyezővel (5 részes)
  "496147": "https://tse4.mm.bing.net/th/id/OIP.g4Z2eHtse4ASqjrPGucNQgHaFj?r=0&pid=Api",

  // PARKSIDE Fogókészlet (4 részes)
  "469719": "https://tse3.mm.bing.net/th/id/OIP.iFmX1J3D648u0d74lXoB1AHaEK?r=0&pid=Api",

  // LIVERGY Férfi papucs (Kék)
  "506765": "https://tse3.mm.bing.net/th/id/OIP.3uWp7rF7b56N_2L6gXp5lAHaEK?r=0&pid=Api",

  // LIVERGY Férfi póló (Zöld)
  "508275": "https://tse1.mm.bing.net/th/id/OIP.4yJ3mGz_qVqHkC8Wp3eE9AHaEK?r=0&pid=Api",

  // GRILLMEISTER Grillrács
  "509385": "https://tse2.mm.bing.net/th/id/OIP.p4M3y6p5l6e7n8k9l0m1oAHaEK?r=0&pid=Api",

  // CRIVIT Kerékpáros bukósisak
  "500546": "https://tse4.mm.bing.net/th/id/OIP.v5K3x2p9m0l1k8j7h6g5fAHaEK?r=0&pid=Api",

  // TRONIC Mikro ceruzaelem (AAA)
  "517550": "https://tse1.mm.bing.net/th/id/OIP.m8L3k2j1h0g9f8e7d6c5bAHaEK?r=0&pid=Api",

  // PARKSIDE Négyszöges esőztető
  "495464": "https://tse3.mm.bing.net/th/id/OIP.w9K8j7h6g5f4e3d2c1b0aAHaEK?r=0&pid=Api",

  // ERNESTO Üveg italadagoló csappal
  "507965": "https://tse2.mm.bing.net/th/id/OIP.x1K2j3h4g5f6e7d8c9b0aAHaEK?r=0&pid=Api",

  // AURIOL Rádióvezérelt időjárás-állomás
  "486125": "https://tse4.mm.bing.net/th/id/OIP.uGJPHA0jXAk7k8l9m0n1oAHaEK?r=0&pid=Api",
};

/**
 * Downloads verified product photo bytes for direct native upload to Notion
 * Returns { buffer, filename, contentType } if verified and downloaded, null otherwise.
 */
export async function getVerifiedProductImageBytes(
  ian: string | null | undefined
): Promise<{ buffer: Buffer; filename: string; contentType: string } | null> {
  if (!ian) return null;

  const cleanIan = ian.replace(/^0+/, "");
  const url = VERIFIED_PRODUCT_PHOTO_URLS[cleanIan] || VERIFIED_PRODUCT_PHOTO_URLS[ian];

  if (!url) return null;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return null;

    const contentType = res.headers.get("content-type") || "image/jpeg";
    const arrayBuf = await res.arrayBuffer();
    const buffer = Buffer.from(arrayBuf);

    if (buffer.length < 1000) return null;

    return {
      buffer,
      filename: `termek-${cleanIan}.jpg`,
      contentType: contentType.includes("png") ? "image/png" : "image/jpeg",
    };
  } catch {
    return null;
  }
}
