import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import db from "@/lib/db";

// GET /api/image/[id]
// Reads the raw image from DB, compresses with sharp, and returns binary
// with a long-lived browser cache so subsequent loads are instant.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isFinite(numId) || numId <= 0) {
    return new NextResponse(null, { status: 404 });
  }

  const [[row]] = await db.execute<RowDataPacket[]>(
    "SELECT image, updated_at FROM codes WHERE id = ? AND status = 1 LIMIT 1",
    [numId],
  );

  if (!row?.image) return new NextResponse(null, { status: 404 });

  // Support both BLOB (Buffer) and MEDIUMTEXT (string) column types
  const raw: string =
    typeof row.image === "string"
      ? row.image
      : (row.image as Buffer).toString("utf-8");

  // ETag based on last update — return 304 if browser cache is still fresh
  const etag = `"${numId}-${new Date(row.updated_at as string).getTime()}"`;
  if (req.headers.get("if-none-match") === etag) {
    return new NextResponse(null, { status: 304 });
  }

  // Decode: accept DataURL (data:image/...;base64,...) or raw base64
  let mimeType = "image/jpeg";
  let inputBuffer: Buffer;
  if (raw.startsWith("data:")) {
    const semi = raw.indexOf(";");
    const comma = raw.indexOf(",");
    mimeType = raw.substring(5, semi) || "image/jpeg";
    inputBuffer = Buffer.from(raw.substring(comma + 1), "base64");
  } else {
    inputBuffer = Buffer.from(raw, "base64");
  }

  // Try sharp compression; fall back to raw bytes if the native binary
  // is unavailable in the deployment environment.
  let outBuffer: Buffer;
  let contentType: string;
  try {
    const sharp = (await import("sharp")).default;
    outBuffer = await sharp(inputBuffer)
      .resize({ width: 800, withoutEnlargement: true })
      .jpeg({ quality: 80 })
      .toBuffer();
    contentType = "image/jpeg";
  } catch {
    outBuffer = inputBuffer;
    contentType = mimeType;
  }

  return new NextResponse(new Uint8Array(outBuffer), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(outBuffer.byteLength),
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      ETag: etag,
    },
  });
}
