const STORAGE_PREFIX = "tuf-calendar-note";

export function calendarNoteStorageKey(year: number, month: number): string {
  return `${STORAGE_PREFIX}:${year}:${month}`;
}

export function readCalendarNote(year: number, month: number): string {
  if (typeof window === "undefined") return "";
  try {
    return (
      window.localStorage.getItem(calendarNoteStorageKey(year, month)) ?? ""
    );
  } catch {
    return "";
  }
}

export function writeCalendarNote(
  year: number,
  month: number,
  text: string,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(calendarNoteStorageKey(year, month), text);
  } catch {
    // Quota or private mode — ignore
  }
}
