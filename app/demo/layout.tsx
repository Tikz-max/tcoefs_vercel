import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/space-grotesk/wght.css";
import "@fontsource-variable/dm-sans/wght.css";
import { DemoSwitcher } from "./kit";

export const metadata: Metadata = {
  title: "Design demos",
  robots: { index: false, follow: false },
};

export default function DemoLayout({ children }: { children: ReactNode }) {
  return (
    <div className="demo-root" style={{ fontFamily: '"DM Sans Variable", "DM Sans", system-ui, sans-serif' }}>
      {children}
      <DemoSwitcher />
    </div>
  );
}
