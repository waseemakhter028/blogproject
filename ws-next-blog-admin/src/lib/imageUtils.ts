import sharp from "sharp";

/**
 * Accepts a base64 DataURL or raw base64 string from the browser,
 * resizes to max 400px wide and recompresses as JPEG at 70% quality.
 * Returns a pure base64 string (no data: prefix) for DB storage.
 */
export async function compressImage(dataOrBase64: string): Promise<string> {
  let inputBuffer: Buffer;

  if (dataOrBase64.startsWith("data:")) {
    const comma = dataOrBase64.indexOf(",");
    inputBuffer = Buffer.from(dataOrBase64.substring(comma + 1), "base64");
  } else {
    inputBuffer = Buffer.from(dataOrBase64, "base64");
  }

  const compressed = await sharp(inputBuffer)
    .resize({ width: 400, withoutEnlargement: true })
    .jpeg({ quality: 70 })
    .toBuffer();

  return compressed.toString("base64");
}
