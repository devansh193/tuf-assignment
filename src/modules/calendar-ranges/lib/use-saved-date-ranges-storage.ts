"use client";

import { useLocalStorage } from "usehooks-ts";

import {
  CALENDAR_SAVED_RANGES_KEY,
  type SavedDateRange,
  parseSavedDateRanges,
} from "@/modules/calendar-ranges/lib/saved-date-range-storage";

const deserializer = (stored: string) => {
  try {
    return parseSavedDateRanges(JSON.parse(stored));
  } catch {
    return [];
  }
};

export function useSavedDateRangesStorage() {
  return useLocalStorage<SavedDateRange[]>(CALENDAR_SAVED_RANGES_KEY, () => [], {
    initializeWithValue: false,
    deserializer,
  });
}
