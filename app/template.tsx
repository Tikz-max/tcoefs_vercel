"use client";

import { useEffect, useState, type ReactNode } from "react";

let visited = false;

/**
 * A short fade when moving between pages. The first page is sent fully
 * visible: a fade there would hide it until the scripts have loaded.
 */
export default function Template({ children }: { children: ReactNode }) {
  const [fade] = useState(() => visited);
  useEffect(() => {
    visited = true;
  }, []);
  return <div className={fade ? "page-fade" : undefined}>{children}</div>;
}
