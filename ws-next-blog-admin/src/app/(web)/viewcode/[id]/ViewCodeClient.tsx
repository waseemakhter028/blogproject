"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import nightOwl from "react-syntax-highlighter/dist/cjs/styles/prism/night-owl";

interface Props {
  id: number;
  title: string;
  description: string;
  language: string;
  categoryName: string;
  subCategoryName: string;
}

export default function ViewCodeClient({
  id,
  title,
  description,
  language,
  categoryName,
  subCategoryName,
}: Readonly<Props>) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(description);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div
      className="max-w-4xl mx-auto py-10"
      style={{ paddingLeft: 32, paddingRight: 32 }}
    >
      {/* Back button */}
      <button
        onClick={() => router.back()}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
          background: "#e94560",
          color: "#fff",
          border: "none",
          padding: "8px 20px",
          borderRadius: 6,
          cursor: "pointer",
          fontWeight: 600,
          marginBottom: 28,
          fontSize: 14,
        }}
      >
        ← Back
      </button>

      {/* Image — centred */}
      <div style={{ marginBottom: 28, textAlign: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/api/image/${id}`}
          alt={title}
          style={{
            display: "block",
            margin: "0 auto",
            maxWidth: "100%",
            maxHeight: 420,
            borderRadius: 10,
            objectFit: "cover",
          }}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.display = "none";
          }}
        />
      </div>

      {/* Breadcrumb */}
      <p
        style={{
          color: "#888",
          fontSize: 13,
          marginBottom: 8,
          textAlign: "center",
        }}
      >
        {categoryName} &rsaquo; {subCategoryName}
      </p>

      {/* Title */}
      <h1
        style={{
          color: "#e94560",
          fontSize: 28,
          fontWeight: 700,
          marginBottom: 24,
          lineHeight: 1.3,
          textAlign: "center",
        }}
      >
        {title}
      </h1>

      {/* Language badge */}
      <span
        style={{
          display: "inline-block",
          background: "#0f3460",
          color: "#a78bfa",
          padding: "3px 12px",
          borderRadius: 20,
          fontSize: 12,
          fontWeight: 600,
          marginBottom: 20,
          textTransform: "uppercase",
          letterSpacing: 1,
        }}
      >
        {language}
      </span>

      {/* Code block with copy button */}
      <div style={{ position: "relative" }}>
        <button
          onClick={handleCopy}
          style={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 2,
            background: copied ? "#16a34a" : "#1e293b",
            color: "#fff",
            border: "1px solid #334155",
            padding: "5px 14px",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 13,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 6,
          }}
        >
          {copied ? "✓ Copied" : "⎘ Copy"}
        </button>

        <SyntaxHighlighter
          language={language.toLowerCase()}
          style={nightOwl}
          customStyle={{
            borderRadius: 10,
            fontSize: 18,
            fontWeight: 600,
            fontFamily:
              "'Cascadia Code', 'Cascadia Mono', 'Consolas', monospace",
            paddingTop: 44,
          }}
          wrapLongLines
          wrapLines
        >
          {description}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
