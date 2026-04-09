import {
  endOfDay,
  format,
  isWithinInterval,
  max,
  min,
  parse,
  startOfDay,
} from "date-fns";

import type { SavedDateRange } from "@/modules/calendar-ranges/lib/saved-date-range-storage";

export function normalizeRangeEndpoints(
  a: Date,
  b: Date,
): { start: Date; end: Date } {
  const d0 = startOfDay(a);
  const d1 = startOfDay(b);
  const lo = min([d0, d1]);
  const hi = max([d0, d1]);
  return { start: lo, end: endOfDay(hi) };
}

export function isDateInInclusiveRange(
  day: Date,
  rangeStart: Date,
  rangeEnd: Date,
): boolean {
  const { start, end } = normalizeRangeEndpoints(rangeStart, rangeEnd);
  return isWithinInterval(startOfDay(day), { start, end });
}

export function parseLocalDateKey(key: string): Date {
  return parse(key, "yyyy-MM-dd", new Date());
}

export function formatSavedRangeLine(startKey: string, endKey: string): string {
  const s = parseLocalDateKey(startKey);
  const e = parseLocalDateKey(endKey);
  const m = (d: Date) => format(d, "MMM d").toLowerCase();
  if (startKey === endKey) {
    return m(s);
  }
  if (s.getFullYear() !== e.getFullYear()) {
    return `${m(s)}, ${s.getFullYear()} - ${m(e)}, ${e.getFullYear()}`;
  }
  return `${m(s)} - ${m(e)}`;
}

export function isDayInAnySavedRange(
  day: Date,
  ranges: SavedDateRange[],
): boolean {
  return ranges.some((r) =>
    isDateInInclusiveRange(
      day,
      parseLocalDateKey(r.start),
      parseLocalDateKey(r.end),
    ),
  );
}
