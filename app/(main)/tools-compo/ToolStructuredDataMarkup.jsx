"use client";

import { useRef } from "react";
import { useServerInsertedHTML } from "next/navigation";

export default function ToolStructuredDataMarkup({ json }) {
  const inserted = useRef(false);

  useServerInsertedHTML(() => {
    if (inserted.current) return null;
    inserted.current = true;
    return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
  });

  return null;
}
