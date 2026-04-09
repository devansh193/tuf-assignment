"use client";

import { useLocalStorage } from "usehooks-ts";

import {
  type CalendarTodo,
  CALENDAR_TODOS_BY_DATE_KEY,
  parseCalendarTodosByDate,
} from "@/modules/calendar-todos/lib/calendar-todo-storage";

const deserializer = (stored: string) => {
  try {
    return parseCalendarTodosByDate(JSON.parse(stored));
  } catch {
    return {};
  }
};

export function useCalendarTodosStorage() {
  return useLocalStorage<Record<string, CalendarTodo[]>>(
    CALENDAR_TODOS_BY_DATE_KEY,
    () => ({}),
    {
      initializeWithValue: false,
      deserializer,
    },
  );
}
