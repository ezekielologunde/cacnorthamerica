import Link from "next/link";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { cleanAdminQuery, orIlike } from "@/lib/adminSearch";

const LIMIT = 200;

const ROOM: Record<string, string> = { single: "Single", share: "Share", double: "Double", none: "No preference" };
const PASSPORT: Record<string, string> = { valid: "Valid", renew: "Needs renewal", new: "Needs new", unsure: "Unsure" };

type Row = {
  id: string;
  reference: string;
  full_name: string;
  email: string;
  phone: string;
  city_state: string;
  travelers: number;
  room_preference: string;
  passport_status: string;
  church_zone: string | null;
  edition: number;
  created_at: string;
};

export default async function PilgrimageAdminPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const q = cleanAdminQuery(params.q);
  const filter = orIlike(["full_name", "email", "reference", "city_state"], q);

  let query = supabase
    .from("pilgrimage_registrations")
    .select("id, reference, full_name, email, phone, city_state, travelers, room_preference, passport_status, church_zone, edition, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .limit(LIMIT);
  if (filter) query = query.or(filter);

  const { data, count, error } = await query;
  if (error) console.error("[admin/pilgrimage] load failed:", error.code);
  // PGRST205 / 42P01: the table does not exist (migration 0029 not applied yet).
  const missingTable = error?.code === "PGRST205" || error?.code === "42P01";
  const rows = (data ?? []) as Row[];
  const travelers = rows.reduce((sum, r) => sum + r.travelers, 0);

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, color: "var(--ink)", margin: "0 0 6px", letterSpacing: "-0.02em" }}>
            Pilgrimage sign-ups
          </h1>
          <p style={{ fontSize: 14, color: "var(--ink-soft)", margin: 0 }}>
            Payment is by Zelle outside the site. Match each payment to its reference code.
          </p>
        </div>
        {!error && (count ?? 0) > 0 && (
          // A file download from a route handler, not a page: a plain anchor is right.
          // eslint-disable-next-line @next/next/no-html-link-for-pages
          <a
            href="/admin/export/pilgrimage"
            style={{ minHeight: 44, display: "inline-flex", alignItems: "center", padding: "0 18px", borderRadius: 10, background: "var(--red)", color: "white", textDecoration: "none", fontSize: 14, fontWeight: 700 }}
          >
            Export CSV
          </a>
        )}
      </div>

      <form method="get" style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }} role="search">
        <label htmlFor="pq" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          Search sign-ups
        </label>
        <input
          id="pq"
          name="q"
          type="search"
          defaultValue={q}
          placeholder="Name, email, city or PIL- code"
          maxLength={60}
          style={{ flex: "1 1 260px", minHeight: 44, padding: "0 14px", borderRadius: 10, border: "1.5px solid var(--line)", background: "var(--paper)", color: "var(--ink)", fontSize: 15, fontFamily: "inherit" }}
        />
        <button type="submit" style={{ minHeight: 44, padding: "0 18px", borderRadius: 10, border: "none", background: "var(--ink)", color: "white", fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}>
          Search
        </button>
        {q && (
          <Link href="/admin/pilgrimage" style={{ minHeight: 44, display: "inline-flex", alignItems: "center", padding: "0 14px", color: "var(--ink-soft)", fontSize: 14, fontWeight: 600 }}>
            Clear
          </Link>
        )}
      </form>

      {error ? (
        <div style={{ background: "white", borderRadius: 12, padding: "40px 28px", color: "var(--ink-soft)", border: "1px solid var(--line)" }}>
          {missingTable ? (
            <>
              <p style={{ fontSize: 16, fontWeight: 700, color: "var(--ink)", margin: "0 0 6px" }}>Sign-ups are not set up yet.</p>
              <p style={{ fontSize: 14, margin: 0 }}>
                The registration table has not been added to the database, so nothing is being saved or shown here. The team notice and Google Sheet row still work.
              </p>
            </>
          ) : (
            <>
              <p style={{ fontSize: 16, fontWeight: 700, color: "var(--ink)", margin: "0 0 6px" }}>Could not load sign-ups right now.</p>
              <p style={{ fontSize: 14, margin: 0 }}>Nothing has been lost. Refresh the page in a moment.</p>
            </>
          )}
        </div>
      ) : rows.length === 0 ? (
        <div style={{ background: "white", borderRadius: 12, padding: "40px 28px", color: "var(--ink-soft)", border: "1px solid var(--line)" }}>
          <p style={{ fontSize: 16, margin: 0 }}>{q ? "No sign-ups match that search." : "No sign-ups yet."}</p>
        </div>
      ) : (
        <>
          <p style={{ fontSize: 13, color: "var(--ink-soft)", margin: "0 0 10px" }}>
            Showing {rows.length}{(count ?? 0) > rows.length ? ` of ${count}` : ""} sign-up{rows.length !== 1 ? "s" : ""}, {travelers} traveler{travelers !== 1 ? "s" : ""} on this page.
            {(count ?? 0) > rows.length ? " Narrow the search, or export the CSV for everyone." : ""}
          </p>
          <div style={{ background: "white", borderRadius: 12, overflow: "hidden", border: "1px solid var(--line)" }}>
            <div style={{ overflowX: "auto" }} tabIndex={0} role="region" aria-label="Pilgrimage sign-ups table">
              <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
                <thead>
                  <tr style={{ background: "var(--cream)", borderBottom: "1px solid var(--line)" }}>
                    {["Code", "Name", "Contact", "City", "Travelers", "Room", "Passport", "Signed up"].map((h) => (
                      <th key={h} scope="col" style={{ padding: "12px 16px", textAlign: "left", fontSize: 12, fontWeight: 700, color: "var(--ink-soft)", letterSpacing: "0.05em", textTransform: "uppercase" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} style={{ borderBottom: "1px solid var(--line)" }}>
                      <td style={{ padding: "13px 16px", fontSize: 13, fontWeight: 700, fontFamily: "ui-monospace, monospace", color: "var(--ink)", whiteSpace: "nowrap" }}>{r.reference}</td>
                      <td style={{ padding: "13px 16px", fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>
                        {r.full_name}
                        {r.church_zone && <span style={{ display: "block", fontSize: 12, fontWeight: 400, color: "var(--ink-soft)" }}>{r.church_zone}</span>}
                      </td>
                      <td style={{ padding: "13px 16px", fontSize: 13 }}>
                        <a href={`mailto:${r.email}`} style={{ color: "var(--red)", textDecoration: "none", fontWeight: 600 }}>{r.email}</a>
                        <span style={{ display: "block", color: "var(--ink-soft)" }}>{r.phone}</span>
                      </td>
                      <td style={{ padding: "13px 16px", fontSize: 13, color: "var(--ink-soft)" }}>{r.city_state}</td>
                      <td style={{ padding: "13px 16px", fontSize: 14, fontVariantNumeric: "tabular-nums" }}>{r.travelers}</td>
                      <td style={{ padding: "13px 16px", fontSize: 13, color: "var(--ink-soft)" }}>{ROOM[r.room_preference] ?? r.room_preference}</td>
                      <td style={{ padding: "13px 16px", fontSize: 13, color: "var(--ink-soft)" }}>{PASSPORT[r.passport_status] ?? r.passport_status}</td>
                      <td style={{ padding: "13px 16px", fontSize: 13, color: "var(--ink-soft)", whiteSpace: "nowrap" }}>
                        {new Date(r.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "America/Chicago" })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
