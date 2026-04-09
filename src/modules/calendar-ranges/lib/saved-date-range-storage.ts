export type SavedDateRange = {
  id: string;
  start: string;
  end: string;
};

export const CALENDAR_SAVED_RANGES_KEY = "tuf-calendar-saved-date-ranges";

function isSavedDateRange(row: unknown): row is SavedDateRange {
  return (
    row !== null &&
    typeof row === "object" &&
    "id" in row &&
    typeof (row as SavedDateRange).id === "string" &&
    "start" in row &&
    typeof (row as SavedDateRange).start === "string" &&
    "end" in row &&
    typeof (row as SavedDateRange).end === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test((row as SavedDateRange).start) &&
    /^\d{4}-\d{2}-\d{2}$/.test((row as SavedDateRange).end)
  );
}

export function parseSavedDateRanges(raw: unknown): SavedDateRange[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(isSavedDateRange);
}

export function newSavedRangeId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
