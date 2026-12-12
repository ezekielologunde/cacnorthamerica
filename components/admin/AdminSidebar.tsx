"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { motion } from "framer-motion";

const NAV = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  },
  {
    href: "/admin/blog",
    label: "Blog Posts",
    icon: "M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z",
  },
  {
    href: "/admin/events",
    label: "Events",
    icon: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  },
  {
    href: "/admin/contact",
    label: "Contact Inbox",
    icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  },
  {
    href: "/admin/check-in",
    label: "Check-in",
    icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    href: "/admin/pilgrimage",
    label: "Pilgrimage",
    icon: "M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    href: "/admin/gallery",
    label: "Gallery",
    icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z",
  },
  {
    href: "/admin/cac-world-news",
    label: "CAC World News",
    icon: "M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9M12 3a9 9 0 019 9M12 3c-2 3-3 6-3 9s1 6 3 9m0-18c2 3 3 6 3 9s-1 6-3 9m-9-9h18",
  },
  {
    href: "/admin/social",
    label: "Social Video",
    icon: "M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z",
  },
  {
    href: "/admin/announcements",
    label: "Announcements",
    icon: "M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z",
  },
  {
    href: "/admin/newsletter",
    label: "Newsletter",
    icon: "M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207",
  },
  {
    href: "/admin/operations",
    label: "Operations",
    icon: "M9 7h6m0 10v-3m-3 3v-6m-3 6v-9m12 9V4a2 2 0 00-2-2H5a2 2 0 00-2 2v16a2 2 0 002 2h14a2 2 0 002-2z",
  },
  {
    href: "/admin/forms",
    label: "Forms",
    icon: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4",
  },
  {
    href: "/admin/admins",
    label: "Manage Admins",
    icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
  },
];

// Grouped by what the person at the desk is doing, so a long list becomes four
// short ones. Every NAV entry must appear in exactly one section.
const SECTIONS: { title: string | null; hrefs: string[] }[] = [
  { title: null, hrefs: ["/admin"] },
  { title: "Content", hrefs: ["/admin/blog", "/admin/events", "/admin/announcements", "/admin/gallery", "/admin/cac-world-news"] },
  { title: "People & outreach", hrefs: ["/admin/check-in", "/admin/pilgrimage", "/admin/contact", "/admin/newsletter", "/admin/social", "/admin/forms"] },
  { title: "Site", hrefs: ["/admin/operations", "/admin/admins"] },
];

// A NAV entry nobody put in a section still shows, under "More", so a new page
// can never silently vanish from the menu.
const PLACED = new Set(SECTIONS.flatMap((s) => s.hrefs));
const ALL_SECTIONS = NAV.some((n) => !PLACED.has(n.href))
  ? [...SECTIONS, { title: "More", hrefs: NAV.filter((n) => !PLACED.has(n.href)).map((n) => n.href) }]
  : SECTIONS;

export default function AdminSidebar({ email }: { email: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
  }

  return (
    <aside style={{
      width: 248,
      minHeight: "100vh",
      background: "var(--gradient-band)",
      display: "flex",
      flexDirection: "column",
      flexShrink: 0,
      borderRight: "1px solid rgba(255,255,255,0.05)",
      position: "relative",
    }}>
      {/* Brand */}
      <div style={{ padding: "28px 20px 22px", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 2 }}>
          <div style={{
            width: 38,
            height: 38,
            borderRadius: 8,
            background: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            overflow: "hidden",
            boxShadow: "0 2px 8px rgba(0,0,0,0.25)",
          }}>
            <img
              src="/images/logo.png"
              alt="CACNA"
              style={{ width: 34, height: 34, objectFit: "contain" }}
            />
          </div>
          <div>
            <p style={{ fontSize: 13, fontWeight: 700, color: "rgba(255,255,255,0.9)", margin: 0, letterSpacing: "-0.01em" }}>
              CACNA
            </p>
            <p style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", margin: "1px 0 0", letterSpacing: "0.06em", textTransform: "uppercase" }}>
              Admin Panel
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "12px 10px" }}>
        {ALL_SECTIONS.map(({ title, hrefs }) => (
          <div key={title ?? "top"} role={title ? "group" : undefined} aria-labelledby={title ? `nav-${title.replace(/\W+/g, "-")}` : undefined} style={{ marginBottom: 14 }}>
            {title && (
              <p id={`nav-${title.replace(/\W+/g, "-")}`} style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.09em", textTransform: "uppercase", color: "rgba(255,255,255,0.55)", margin: "0 0 6px", padding: "0 12px" }}>
                {title}
              </p>
            )}
            {hrefs.flatMap((h) => NAV.filter((n) => n.href === h)).map(({ href, label, icon }) => {
          const exact = href === "/admin";
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "9px 12px",
                borderRadius: 9,
                marginBottom: 2,
                background: active ? "rgba(185,28,28,0.18)" : "transparent",
                color: active ? "white" : "rgba(255,255,255,0.5)",
                textDecoration: "none",
                fontSize: 13.5,
                fontWeight: active ? 600 : 400,
                position: "relative",
                transition: "background 0.15s, color 0.15s",
              }}
              onMouseEnter={(e) => {
                if (!active) {
                  e.currentTarget.style.background = "rgba(255,255,255,0.05)";
                  e.currentTarget.style.color = "rgba(255,255,255,0.8)";
                }
              }}
              onMouseLeave={(e) => {
                if (!active) {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = "rgba(255,255,255,0.5)";
                }
              }}
            >
              {active && (
                <motion.div
                  layoutId="activeNavPill"
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: 3,
                    borderRadius: "0 3px 3px 0",
                    background: "var(--red)",
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d={icon} />
              </svg>
              {label}
            </Link>
          );
            })}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div style={{ padding: "14px 10px 20px", borderTop: "1px solid rgba(255,255,255,0.06)" }}>
        <div style={{
          padding: "10px 12px",
          borderRadius: 9,
          background: "rgba(255,255,255,0.04)",
          marginBottom: 8,
        }}>
          <p style={{ fontSize: 11, color: "rgba(255,255,255,0.6)", margin: "0 0 2px", letterSpacing: "0.05em", textTransform: "uppercase" }}>Signed in as</p>
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.6)", margin: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{email}</p>
        </div>
        <button
          onClick={handleSignOut}
          style={{
            width: "100%",
            padding: "9px 12px",
            background: "transparent",
            border: "none",
            color: "rgba(255,255,255,0.6)",
            fontSize: 13,
            cursor: "pointer",
            textAlign: "left",
            borderRadius: 9,
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontFamily: "inherit",
            transition: "background 0.15s, color 0.15s",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = "rgba(220,38,38,0.1)";
            e.currentTarget.style.color = "#f87171";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = "transparent";
            e.currentTarget.style.color = "rgba(255,255,255,0.6)";
          }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
