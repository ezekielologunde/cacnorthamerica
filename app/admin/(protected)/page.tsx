import { requireAdmin } from "@/lib/supabase/require-admin";
import { getAdminStats } from "@/lib/adminStats";
import { resolveCheckinYear } from "@/lib/checkinSearch";
import { conventionYears } from "@/lib/conventions";
import DashboardCards from "@/components/admin/DashboardCards";

export default async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { supabase } = await requireAdmin();
  const params = await searchParams;
  const year = resolveCheckinYear(params.year);
  const stats = await getAdminStats(supabase, year);

  return (
    <div style={{ maxWidth: 960 }}>
      <div style={{ marginBottom: 32, display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, color: "var(--ink)", margin: "0 0 6px", letterSpacing: "-0.025em" }}>
            Dashboard
          </h1>
          <p style={{ color: "var(--ink-soft)", fontSize: 14.5, margin: 0 }}>
            What needs you today, and where the ministry stands.
          </p>
        </div>
        {/* A plain GET form: works without JavaScript and keeps the year in the URL. */}
        <form method="get" style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label htmlFor="dash-year" style={{ fontSize: 13, fontWeight: 600, color: "var(--ink-soft)" }}>
            Convention year
          </label>
          <select
            id="dash-year"
            name="year"
            defaultValue={String(year)}
            style={{ minHeight: 44, padding: "0 12px", borderRadius: 10, border: "1.5px solid var(--line)", background: "var(--paper)", color: "var(--ink)", fontSize: 14, fontFamily: "inherit" }}
          >
            {conventionYears.map((cy) => (
              <option key={cy.year} value={cy.year}>{cy.year}</option>
            ))}
          </select>
          <button
            type="submit"
            style={{ minHeight: 44, padding: "0 16px", borderRadius: 10, border: "none", background: "var(--red)", color: "white", fontSize: 14, fontWeight: 700, fontFamily: "inherit", cursor: "pointer" }}
          >
            Show
          </button>
        </form>
      </div>
      <DashboardCards stats={stats} />
    </div>
  );
}
