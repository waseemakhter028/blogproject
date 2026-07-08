import db from "@/lib/db";
import type { RowDataPacket } from "mysql2";
import { notFound } from "next/navigation";
import ViewCodeClient from "./ViewCodeClient";

function decodeHtml(html: string): string {
  return html
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&apos;", "'")
    .replaceAll("&#039;", "'")
    .replaceAll("&nbsp;", "\u00a0")
    .replace(/&#(\d+);/g, (_, c: string) => String.fromCodePoint(Number(c)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, h: string) =>
      String.fromCodePoint(Number.parseInt(h, 16)),
    );
}

export default async function ViewCodePage({
  params,
}: Readonly<{ params: Promise<{ id: string }> }>) {
  const { id } = await params;
  const numId = Number(id);
  if (!Number.isFinite(numId) || numId <= 0) notFound();

  const [[row]] = await db.execute<RowDataPacket[]>(
    `SELECT co.id, co.title, co.description, co.language,
            sc.name AS sc_name, c.name AS cat_name
     FROM codes co
     LEFT JOIN sub_categories sc ON sc.id = co.sub_category_id
     LEFT JOIN categories c ON c.id = sc.category_id
     WHERE co.id = ? AND co.status = 1`,
    [numId],
  );

  if (!row) notFound();

  return (
    <ViewCodeClient
      id={numId}
      title={decodeHtml(row.title as string)}
      description={decodeHtml(row.description as string)}
      language={row.language as string}
      categoryName={row.cat_name as string}
      subCategoryName={row.sc_name as string}
    />
  );
}
