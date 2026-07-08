import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import sharp from "sharp";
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
  let inputBuffer: Buffer;
  if (raw.startsWith("data:")) {
    const comma = raw.indexOf(",");
    inputBuffer = Buffer.from(raw.substring(comma + 1), "base64");
  } else {
    inputBuffer = Buffer.from(raw, "base64");
  }

  const outBuffer = await sharp(inputBuffer)
    .resize({ width: 800, withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();

  return new NextResponse(outBuffer, {
    status: 200,
    headers: {
      "Content-Type": "image/jpeg",
      "Content-Length": String(outBuffer.byteLength),
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      ETag: etag,
    },
  });
}
