import { Globe } from "lucide-react";

/**
 * Link to a member church's own website. Renders nothing unless the URL is a
 * well-formed https URL, so a bad entry in lib/churches.ts can never become
 * a javascript:/http: link.
 */
export function ChurchWebsiteLink({
  name,
  website,
  color,
  fontSize = 14,
}: {
  name: string;
  website?: string;
  color: string;
  fontSize?: number;
}) {
  if (!website || !website.startsWith("https://")) return null;
  return (
    <a
      className="ap-contact-link"
      href={website}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Visit ${name} website (opens in a new tab)`}
      style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize, fontWeight: 700, color, textDecoration: "none", width: "fit-content" }}
    >
      <Globe size={fontSize - 1} strokeWidth={2} aria-hidden /> Visit website
    </a>
  );
}
