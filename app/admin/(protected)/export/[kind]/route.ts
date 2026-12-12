import { requireAdmin } from "@/lib/supabase/require-admin";
import { toCsv } from "@/lib/csv";

// Supabase caps one response at 1000 rows by default, so read in pages.
const PAGE = 1000;
const MAX_ROWS = 20000;

type Admin = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { code?: string } | null }>,
): Promise<T[] | null> {
  const all: T[] = [];
  for (let from = 0; from < MAX_ROWS; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) {
      console.error("[admin/export] page failed:", error.code);
      return null;
    }
    all.push(...(data ?? []));
    if ((data?.length ?? 0) < PAGE) return all;
  }
  // Never hand over a silently cut-off list.
  console.error("[admin/export] more than", MAX_ROWS, "rows; refusing to truncate");
  return null;
}

async function newsletter(service: Admin) {
  const rows = await fetchAll((a, b) =>
    service
      .from("newsletter_subscribers")
      .select("email, name, source, subscribed_at")
      .eq("active", true)
      .order("subscribed_at", { ascending: false })
      .order("id") // tie-breaker: offset paging needs a total order
      .range(a, b),
  );
  if (!rows) return null;
  return toCsv(["Email", "Name", "Source", "Subscribed"], rows.map((r) => [r.email, r.name, r.source, r.subscribed_at]));
}

// companions is jsonb [{name, relationship}] for travelers 2..n.
function companionsText(value: unknown): string {
  if (!Array.isArray(value)) return "";
  return value
    .map((c) => (c && typeof c === "object" ? `${(c as { name?: unknown }).name ?? ""} (${(c as { relationship?: unknown }).relationship ?? ""})` : ""))
    .filter(Boolean)
    .join("; ");
}

async function pilgrimage(service: Admin) {
  const rows = await fetchAll((a, b) =>
    service
      .from("pilgrimage_registrations")
      .select("reference, full_name, email, phone, city_state, travelers, room_preference, share_with, companions, passport_status, citizenship, church_zone, emergency_name, emergency_phone, needs_note, edition, created_at")
      .order("created_at", { ascending: false })
      .order("id") // tie-breaker: offset paging needs a total order
      .range(a, b),
  );
  if (!rows) return null;
  return toCsv(
    ["Reference", "Name", "Email", "Phone", "City", "Travelers", "Room", "Share with", "Companions", "Passport", "Citizenship", "Church zone", "Emergency contact", "Emergency phone", "Needs", "Edition", "Signed up"],
    rows.map((r) => [r.reference, r.full_name, r.email, r.phone, r.city_state, r.travelers, r.room_preference, r.share_with, companionsText(r.companions), r.passport_status, r.citizenship, r.church_zone, r.emergency_name, r.emergency_phone, r.needs_note, r.edition, r.created_at]),
  );
}

const EXPORTS = { newsletter, pilgrimage } as const;

export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
  // Route handlers are not wrapped by the admin layout: check here.
  const { supabase } = await requireAdmin();
  const { kind } = await params;
  if (!Object.hasOwn(EXPORTS, kind)) return new Response("Not found", { status: 404 });

  const csv = await EXPORTS[kind as keyof typeof EXPORTS](supabase);
  if (csv === null) return new Response("Could not build the export. Try again.", { status: 500 });

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="cacna-${kind}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
