import { COLORS } from "./format.js";

/** Recharts needs one row per x value, with one column per line. */
export function toLines(items, xKey, lineKey) {
  const rows = new Map();
  for (const item of items) {
    const row = rows.get(item[xKey]) ?? { x: item[xKey] };
    row[item[lineKey]] = item.average;
    rows.set(item[xKey], row);
  }
  return [...rows.values()].sort((a, b) => a.x - b.x);
}

export const toBars = (items, key) => items.map((item) => ({ x: item[key], y: item.average }));

export const linesFor = (items, key) => [...new Set(items.map((item) => item[key]))]
  .map((name) => ({ key: String(name), color: COLORS[name] }));
