import React from "react";
import { sanitizeJsonLd } from "@/lib/seo/helpers";

interface JsonLdProps {
  schema: unknown;
}

export function JsonLd({ schema }: JsonLdProps) {
  if (!schema) return null;
  const sanitized = sanitizeJsonLd(schema);
  if (!sanitized) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(sanitized) }}
    />
  );
}

export default JsonLd;
