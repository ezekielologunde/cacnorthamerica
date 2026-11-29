import { Cormorant_Garamond } from "next/font/google";

// Display serif for the Holy Land Pilgrimage pages only. Exposed as the CSS
// variable --font-pil-serif; put `pilSerif.variable` on the page's root.
export const pilSerif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["600"],
  display: "swap",
  variable: "--font-pil-serif",
});
