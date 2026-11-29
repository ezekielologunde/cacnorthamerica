import { allEditionYears } from "@/lib/pilgrimages";

// Edition pages (/pilgrimage/2027 and its itinerary, register and travel-tips
// pages): one per year in lib/pilgrimages.ts. Any other year 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return allEditionYears().map((year) => ({ year: String(year) }));
}

export default function PilgrimageEditionLayout({ children }: { children: React.ReactNode }) {
  return children;
}
