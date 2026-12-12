// No imports, so node's test runner can load it as is.

/** A count that could not be read is null, never 0: some tables (pilgrimage
 *  registrations, check-in) are applied to the database only on the owner's
 *  say-so, and a missing table must read as "not set up", not "nobody signed
 *  up". Never throws: a rejected query also reads as null.
 *
 *  Careful: with `head: true` the request has no response body, and
 *  postgrest-js reports a 404 for a missing table as success (error null,
 *  count null, status 204). A real exact count is always a number, even 0, so
 *  a missing count means the read failed. */
export async function readCount(
  label: string,
  query: PromiseLike<{ count: number | null; error: { code?: string } | null; status?: number }>,
  log: (message: string, detail?: string) => void = (m, d) => console.error(m, d),
): Promise<number | null> {
  try {
    const { count, error, status } = await query;
    if (error) {
      log(`[admin-stats] ${label} failed:`, `${error.code ?? "no code"} (HTTP ${status ?? "?"})`);
      return null;
    }
    if (count === null) {
      log(`[admin-stats] ${label} returned no count:`, `HTTP ${status ?? "?"}`);
      return null;
    }
    return count;
  } catch {
    log(`[admin-stats] ${label} threw`);
    return null;
  }
}
