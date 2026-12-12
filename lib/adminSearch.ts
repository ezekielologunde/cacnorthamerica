// No imports, so node's test runner can load it as is.

export const MAX_ADMIN_QUERY_LENGTH = 60;

/** Trimmed and capped; "" for anything that is not a string. */
export function cleanAdminQuery(raw: unknown): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  return typeof value === "string" ? value.trim().slice(0, MAX_ADMIN_QUERY_LENGTH).trim() : "";
}

/** A PostgREST `.or()` filter matching `query` against the given text columns,
 *  or null for an empty query. `,` `(` `)` `"` and backslash are structural in
 *  an or-filter and are dropped; `*` `%` `_` are LIKE wildcards and are
 *  dropped or escaped so input always matches literally. */
export function orIlike(columns: readonly string[], query: string): string | null {
  const q = query.replace(/[,()"\\*]/g, "").trim();
  if (!q) return null;
  const escaped = q.replace(/[%_]/g, (ch) => `\\${ch}`);
  return columns.map((c) => `${c}.ilike.%${escaped}%`).join(",");
}
