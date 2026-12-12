// CSV for admin exports. No imports, so node's test runner can load it as is.

// A cell starting with = + - @ (or a tab / CR) is read by Excel and Sheets as a
// formula, so a subscriber who types =HYPERLINK(...) as their name could run it
// on whoever opens the export. A leading apostrophe makes it plain text.
// This includes phone numbers that begin with "+": Excel reads "+1-212-555-0100"
// as the sum 1-212-555-0100, so the apostrophe is the safe, correct output.
const FORMULA_START = /^[=+\-@\t\r]/;

export function csvCell(value: unknown): string {
  let s = value === null || value === undefined ? "" : String(value);
  if (FORMULA_START.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Header plus rows, CRLF line ends, UTF-8 byte-order mark so Excel reads
 *  accented names correctly. */
export function toCsv(header: readonly string[], rows: readonly (readonly unknown[])[]): string {
  const lines = [header, ...rows].map((row) => row.map(csvCell).join(","));
  return `﻿${lines.join("\r\n")}\r\n`;
}
