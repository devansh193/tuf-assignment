export type CalendarTodo = {
  id: string;
  text: string;
  done: boolean;
};

export const CALENDAR_TODOS_BY_DATE_KEY = "tuf-calendar-todos-by-date";

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isCalendarTodo(row: unknown): row is CalendarTodo {
  return (
    row !== null &&
    typeof row === "object" &&
    "id" in row &&
    typeof (row as CalendarTodo).id === "string" &&
    "text" in row &&
    typeof (row as CalendarTodo).text === "string" &&
    "done" in row &&
    typeof (row as CalendarTodo).done === "boolean"
  );
}

export type TodoCompletionRingTone = "red" | "yellow" | "orange" | "green";

export function getTodoCompletionRingTone(
  n: number,
  completed: number,
): TodoCompletionRingTone | null {
  if (n <= 0) return null;
  const done = Math.min(Math.max(completed, 0), n);
  if (done === n) return "green";
  if (done >= n / 2 && done < n) return "yellow";
  if (done >= n / 4 && done < n / 2) return "orange";
  return "red";
}

/** Safe parse for useLocalStorage deserializer */
export function parseCalendarTodosByDate(
  raw: unknown,
): Record<string, CalendarTodo[]> {
  if (raw === null || typeof raw !== "object") return {};
  const out: Record<string, CalendarTodo[]> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !Array.isArray(v)) continue;
    const todos = v.filter(isCalendarTodo).map((t) => ({
      id: t.id,
      text: t.text.slice(0, 500),
      done: t.done,
    }));
    out[k] = todos;
  }
  return out;
}
