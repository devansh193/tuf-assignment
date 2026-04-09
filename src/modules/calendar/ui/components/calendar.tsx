"use client";

import { startOfDay } from "date-fns";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import {
  isDayInAnySavedRange,
  normalizeRangeEndpoints,
} from "@/modules/calendar-ranges/lib/date-range-utils";
import {
  newSavedRangeId,
  type SavedDateRange,
} from "@/modules/calendar-ranges/lib/saved-date-range-storage";
import { useSavedDateRangesStorage } from "@/modules/calendar-ranges/lib/use-saved-date-ranges-storage";
import { CalendarDateRangesPanel } from "@/modules/calendar-ranges/ui/components/calendar-date-ranges-panel";
import {
  buildCalendarCells,
  isSameDay,
  isWeekend,
} from "@/modules/calendar/lib/build-calendar-cells";
import {
  getTodoCompletionRingTone,
  toDateKey,
} from "@/modules/calendar-todos/lib/calendar-todo-storage";
import { useCalendarTodosStorage } from "@/modules/calendar-todos/lib/use-calendar-todos-storage";
import { CalendarTodosPanel } from "@/modules/calendar-todos/ui/components/calendar-todos-panel";
import { CalendarTodoCompletionRing } from "@/modules/calendar/ui/components/calendar-todo-completion-ring";
import { getCalendarMonthTheme } from "@/modules/calendar/ui/components/calendar-month-themes";
import { WEEKDAY_LABELS } from "../../constants";

const RANGE_COMPLETE_DELAY_MS = 300;

export type CalendarProps = {
  year?: number;
  month?: number;
};

function defaultSelectedDay(year: number, month: number): Date {
  const now = new Date();
  if (now.getFullYear() === year && now.getMonth() === month) {
    return new Date(year, month, now.getDate());
  }
  return new Date(year, month, 1);
}

function skeuomorphicTodayStyle(
  accentHex: string,
  selected: boolean,
): CSSProperties {
  const innerHighlight = "inset 0 1px 0 rgba(255,255,255,0.5)";
  const innerShade = "inset 0 -3px 8px rgba(0,0,0,0.28)";
  const drop = [
    "0 5px 12px rgba(0,0,0,0.22)",
    "0 2px 4px rgba(0,0,0,0.14)",
  ].join(", ");
  const selectionRing = selected
    ? ", 0 0 0 2px #EEE, 0 0 0 4px rgba(82,82,82,0.95)"
    : "";

  return {
    background: `linear-gradient(
      152deg,
      color-mix(in srgb, ${accentHex} 90%, white) 0%,
      ${accentHex} 42%,
      color-mix(in srgb, ${accentHex} 68%, black) 100%
    )`,
    color: "rgba(255,255,255,0.98)",
    textShadow: "0 1px 2px rgba(0,0,0,0.35)",
    border: `1px solid color-mix(in srgb, ${accentHex} 55%, black)`,
    boxShadow: `${innerHighlight}, ${innerShade}, ${drop}${selectionRing}`,
  };
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-[15px] opacity-95 sm:size-4"
      aria-hidden
    >
      {direction === "left" ? (
        <path d="M15 6L9 12l6 6" />
      ) : (
        <path d="M9 6l6 6-6 6" />
      )}
    </svg>
  );
}

export const Calendar = (props: CalendarProps = {}) => {
  const now = new Date();
  const initialYear = props.year ?? now.getFullYear();
  const initialMonth = props.month ?? now.getMonth();

  const [displayDate, setDisplayDate] = useState(
    () => new Date(initialYear, initialMonth, 1),
  );

  useEffect(() => {
    if (props.year === undefined && props.month === undefined) return;
    setDisplayDate((prev) => {
      const y = props.year !== undefined ? props.year : prev.getFullYear();
      const m = props.month !== undefined ? props.month : prev.getMonth();
      return new Date(y, m, 1);
    });
  }, [props.year, props.month]);

  const year = displayDate.getFullYear();
  const month = displayDate.getMonth();

  const [selectedDate, setSelectedDate] = useState(() =>
    defaultSelectedDay(year, month),
  );

  useEffect(() => {
    setSelectedDate(defaultSelectedDay(year, month));
  }, [year, month]);

  const shiftMonth = (offset: number) => {
    setDisplayDate(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + offset, 1),
    );
  };

  const [todosByDate] = useCalendarTodosStorage();
  const [savedRanges, setSavedRanges] = useSavedDateRangesStorage();

  const [rangeAnchor, setRangeAnchor] = useState<Date | null>(null);
  const rangeAnchorRef = useRef<Date | null>(null);
  const completeRangeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  useEffect(() => {
    rangeAnchorRef.current = rangeAnchor;
  }, [rangeAnchor]);

  const clearCompleteRangeTimer = useCallback(() => {
    if (completeRangeTimerRef.current) {
      clearTimeout(completeRangeTimerRef.current);
      completeRangeTimerRef.current = null;
    }
  }, []);

  useEffect(
    () => () => {
      if (completeRangeTimerRef.current) {
        clearTimeout(completeRangeTimerRef.current);
      }
    },
    [],
  );

  const appendSavedRange = useCallback(
    (row: SavedDateRange) => {
      setSavedRanges((prev) => [...prev, row]);
    },
    [setSavedRanges],
  );

  const removeSavedRange = useCallback(
    (id: string) => {
      setSavedRanges((prev) => prev.filter((r) => r.id !== id));
    },
    [setSavedRanges],
  );

  const theme = getCalendarMonthTheme(month);
  const cells = buildCalendarCells(year, month);
  const dayRowCount = cells.length / 7;
  const today = new Date();

  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long" }).format(
    new Date(year, month, 1),
  );

  const navTitle = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(new Date(year, month, 1));

  return (
    <div className="flex h-full w-full items-center justify-center rounded-2xl bg-[#EEE] p-3 sm:p-4">
      <div className="flex min-h-0 w-full min-w-0 max-w-[min(100%,450px)] flex-col overflow-hidden bg-transparent shadow-xl aspect-8/10">
        <div className="relative isolate z-10 min-h-0 flex-[13_1_0%] overflow-hidden">
          <nav
            className="absolute top-11 right-3 left-3 z-40 sm:top-6 sm:right-4 sm:left-4"
            aria-label="Month"
          >
            <div className="flex overflow-hidden rounded-[11px] border border-white/25 bg-black/35 shadow-[0_10px_28px_-6px_rgba(0,0,0,0.55),inset_0_1px_0_0_rgba(255,255,255,0.18),inset_0_-1px_0_0_rgba(0,0,0,0.22)] ring-1 ring-black/25 backdrop-blur-xl sm:rounded-xl">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                className="flex w-9 shrink-0 items-center justify-center border-r border-white/15 bg-linear-to-b from-white/12 to-white/4 py-2 text-white/95 transition-[color,transform,background-color] duration-150 hover:from-white/18 hover:to-white/8 active:scale-[0.97] active:bg-black/25 sm:w-10 sm:py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/55 focus-visible:ring-inset"
                aria-label="Previous month"
              >
                <ChevronIcon direction="left" />
              </button>
              <p className="flex min-w-0 flex-1 items-center justify-center bg-black/15 px-2 py-2 text-center text-[10px] font-medium tracking-[0.14em] text-white/95 uppercase tabular-nums shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] sm:px-3 sm:py-2.5 sm:text-[11px]">
                {navTitle}
              </p>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                className="flex w-9 shrink-0 items-center justify-center border-l border-white/15 bg-linear-to-b from-white/12 to-white/4 py-2 text-white/95 transition-[color,transform,background-color] duration-150 hover:from-white/18 hover:to-white/8 active:scale-[0.97] active:bg-black/25 sm:w-10 sm:py-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/55 focus-visible:ring-inset"
                aria-label="Next month"
              >
                <ChevronIcon direction="right" />
              </button>
            </div>
          </nav>
          <div className="pointer-events-none absolute top-0 right-0 left-0 z-30 flex w-full justify-center gap-1 bg-transparent p-2">
            {Array.from({ length: 38 }).map((_, idx) => (
              <div
                key={idx}
                className="size-1 md:size-2 bg-[#d4c8ca] shadow-calendar"
              />
            ))}
          </div>
          <Image
            src={theme.imageSrc}
            alt=""
            fill
            priority
            sizes="(max-width: 640px) min(100vw - 1.5rem, 450px), (max-width: 768px) min(100vw - 2rem, 450px), 450px"
            className="z-20 object-cover"
            style={{
              clipPath: "polygon(0% 0%, 100% 0%, 100% 50%, 30% 100%, 0% 65%)",
            }}
          />
          <div
            className="absolute inset-x-0 top-[48%] bottom-0 z-10 flex flex-col items-end justify-center gap-0.5 bg-linear-to-br from-black/45 to-black/70 px-3 py-2 text-white sm:px-4 sm:py-2.5"
            style={{
              clipPath: "polygon(0% 0%, 100% 0%, 100% 70%, 80% 100%, 0% 0%)",
            }}
          >
            <h1 className="flex flex-col items-end justify-end mt-2 md:mt-8">
              <span className="text-xs font-bold leading-none tracking-tight sm:text-sm">
                {year}
              </span>
              <span className="text-xl font-bold leading-none tracking-wide sm:text-2xl">
                {monthLabel.toUpperCase()}
              </span>
            </h1>
          </div>
        </div>

        <div className="relative z-0 flex min-h-0 flex-[9_1_0%] gap-2 p-2 sm:gap-3 sm:p-3">
          <div className="flex h-full min-h-0 w-[32%] shrink-0 flex-col gap-2 overflow-hidden">
            <CalendarTodosPanel
              key={`${year}-${month}`}
              selectedDate={selectedDate}
            />
            <CalendarDateRangesPanel
              savedRanges={savedRanges}
              onRemoveRange={removeSavedRange}
            />
          </div>

          <div
            className="grid min-h-0 min-w-0 flex-1 grid-cols-7 gap-2 text-[10px] leading-none sm:gap-4 sm:text-[11px]"
            style={{
              gridTemplateRows: `auto repeat(${dayRowCount}, minmax(0, 1fr))`,
            }}
          >
            {WEEKDAY_LABELS.map((label, i) => {
              const weekendCol = i >= 5;
              return (
                <div
                  key={label}
                  className="text-center font-bold tracking-tight"
                  style={{
                    color: weekendCol ? theme.accentHex : "#404040",
                  }}
                >
                  {label}
                </div>
              );
            })}
            {cells.map((cell, idx) => {
              const dayNum = cell.date.getDate();
              const muted = !cell.inCurrentMonth;
              const weekend = isWeekend(cell.date);
              const selected = isSameDay(cell.date, selectedDate);
              const isToday = isSameDay(cell.date, today);
              let color: string;
              if (isToday) {
                color = "rgba(255,255,255,0.98)";
              } else if (muted) {
                color = "#d4d4d4";
              } else if (weekend) {
                color = theme.accentHex;
              } else {
                color = "#262626";
              }

              const dateKey = toDateKey(cell.date);
              const dayTodos = todosByDate[dateKey] ?? [];
              const doneCount = dayTodos.filter((t) => t.done).length;
              const ringTone = getTodoCompletionRingTone(
                dayTodos.length,
                doneCount,
              );

              const showingRangeAnchor =
                rangeAnchor !== null && isSameDay(cell.date, rangeAnchor);
              const inSavedRange =
                !showingRangeAnchor &&
                isDayInAnySavedRange(cell.date, savedRanges);

              const baseCell =
                "relative flex h-full min-h-0 w-full min-w-0 cursor-pointer items-center justify-center overflow-visible tabular-nums transition-[filter,transform] duration-150 focus-visible:outline-none";

              let cellClass: string;
              let cellStyle: CSSProperties | undefined;

              if (isToday) {
                cellClass = `${baseCell} rounded-[5px] font-bold hover:brightness-[1.07] active:scale-[0.97] active:brightness-95 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#EEE]`;
                cellStyle = {
                  ...skeuomorphicTodayStyle(theme.accentHex, selected),
                  color,
                };
              } else if (selected) {
                cellClass = `${baseCell} rounded-sm font-semibold ring-2 ring-neutral-500 ring-offset-1 ring-offset-[#EEE] hover:bg-neutral-200/80 focus-visible:ring-2 focus-visible:ring-neutral-500 focus-visible:ring-offset-2`;
                cellStyle = { color };
              } else {
                cellClass = `${baseCell} rounded-sm font-semibold hover:bg-neutral-200 focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:ring-offset-2`;
                cellStyle = { color };
              }

              if (showingRangeAnchor) {
                cellClass = `${cellClass} shadow-[inset_0_0_0_2px_rgba(14,165,233,0.55)]`;
              } else if (inSavedRange) {
                cellClass = `${cellClass} shadow-[inset_0_0_0_2px_rgba(139,92,246,0.4)]`;
              }

              return (
                <button
                  key={`${cell.date.toISOString()}-${idx}`}
                  type="button"
                  onClick={() => {
                    setSelectedDate(cell.date);
                    if (rangeAnchorRef.current === null) return;
                    clearCompleteRangeTimer();
                    const endPick = cell.date;
                    completeRangeTimerRef.current = setTimeout(() => {
                      completeRangeTimerRef.current = null;
                      const anchor = rangeAnchorRef.current;
                      if (!anchor) return;
                      const { start, end } = normalizeRangeEndpoints(
                        anchor,
                        endPick,
                      );
                      appendSavedRange({
                        id: newSavedRangeId(),
                        start: toDateKey(start),
                        end: toDateKey(end),
                      });
                      setRangeAnchor(null);
                    }, RANGE_COMPLETE_DELAY_MS);
                  }}
                  onDoubleClick={(e) => {
                    e.preventDefault();
                    clearCompleteRangeTimer();
                    setSelectedDate(cell.date);
                    const d = startOfDay(cell.date);
                    setRangeAnchor(d);
                    rangeAnchorRef.current = d;
                  }}
                  aria-pressed={selected}
                  aria-current={isToday ? "date" : undefined}
                  aria-label={
                    isToday
                      ? `Today, ${dayNum}, ${cell.date.toLocaleDateString("en-US", { month: "long", year: "numeric" })}`
                      : `${dayNum}, ${cell.date.toLocaleDateString("en-US", { month: "long", year: "numeric" })}`
                  }
                  className={cellClass}
                  style={cellStyle}
                >
                  {ringTone ? (
                    <span
                      className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
                      aria-hidden
                    >
                      <CalendarTodoCompletionRing
                        tone={ringTone}
                        className="size-[145%] max-h-none max-w-none shrink-0 opacity-95"
                      />
                    </span>
                  ) : null}
                  <span className="relative z-10">{dayNum}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
