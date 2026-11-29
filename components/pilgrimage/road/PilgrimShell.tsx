// Usage: wrap a pilgrimage page's content (not the global Nav/footer) in
//   <PilgrimShell as="main" id="main">...</PilgrimShell>
// It renders the `.road` scope: paper ground, ink text, the display serif
// (Cormorant, reused from ../serif) and Source Serif 4 body, and road.css
// tokens. Every other road/* component expects to sit inside it.

import type { ElementType, ReactNode } from "react";
import { Source_Serif_4 } from "next/font/google";
import { pilSerif } from "../serif";
import "./road.css";

// Body face for the pilgrimage pages. Variable font, so no weight list;
// italic is loaded for captions and roles.
const roadBody = Source_Serif_4({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-road-body",
});

export function PilgrimShell({
  children,
  as: Tag = "div",
  className,
  id,
}: {
  children: ReactNode;
  as?: ElementType;
  className?: string;
  id?: string;
}) {
  const classes = ["road", pilSerif.variable, roadBody.variable, className].filter(Boolean).join(" ");
  return (
    <Tag id={id} className={classes}>
      {children}
    </Tag>
  );
}
