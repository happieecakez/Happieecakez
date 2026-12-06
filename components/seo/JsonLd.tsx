import React from "react";
import { serializeJsonLd } from "@/lib/seo/helpers";

interface JsonLdProps {
  schema: unknown;
}

export function JsonLd({ schema }: JsonLdProps) {
  const json = serializeJsonLd(schema);
  if (!json) return null;

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

export default JsonLd;
