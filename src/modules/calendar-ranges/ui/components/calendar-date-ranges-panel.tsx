"use client";

import { formatSavedRangeLine } from "@/modules/calendar-ranges/lib/date-range-utils";
import type { SavedDateRange } from "@/modules/calendar-ranges/lib/saved-date-range-storage";

export type CalendarDateRangesPanelProps = {
  savedRanges: SavedDateRange[];
  onRemoveRange: (id: string) => void;
};

export function CalendarDateRangesPanel({
  savedRanges,
  onRemoveRange,
}: CalendarDateRangesPanelProps) {
  if (savedRanges.length === 0) return null;

  return (
    <ul className="max-h-22 shrink-0 space-y-0.5 overflow-y-auto border-t border-neutral-300/80 pt-2 text-[9px] leading-tight text-neutral-600 sm:max-h-26 sm:text-[10px]">
      {savedRanges.map((r) => {
        const label = formatSavedRangeLine(r.start, r.end);
        return (
          <li key={r.id} className="flex items-start gap-1">
            <button
              type="button"
              onClick={() => onRemoveRange(r.id)}
              className="flex size-3.5 shrink-0 items-center justify-center rounded-sm leading-none text-neutral-400 transition-colors hover:bg-neutral-200/90 hover:text-neutral-600"
              aria-label={`Remove ${label}`}
            >
              ×
            </button>
            <span className="min-w-0 flex-1 font-mono leading-tight">
              {label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
