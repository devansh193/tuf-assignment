"use client";

import { useCallback, useId, useRef, useState } from "react";

import {
  type CalendarTodo,
  toDateKey,
} from "@/modules/calendar-todos/lib/calendar-todo-storage";
import { useCalendarTodosStorage } from "@/modules/calendar-todos/lib/use-calendar-todos-storage";

export type CalendarTodosPanelProps = {
  selectedDate: Date;
};

const LINE_HEIGHT = "1.35rem";

function newTodoId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function NotesDraftRow({ onCommit }: { onCommit: (text: string) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [draft, setDraft] = useState("");

  const commit = useCallback(() => {
    const text = draft.trim();
    if (!text) return;
    onCommit(text);
    setDraft("");
    inputRef.current?.focus();
  }, [draft, onCommit]);

  return (
    <div className="bg-[#EEE]">
      <div className="flex h-[1.35rem] items-center gap-1 px-0.5 border-b border-neutral-700">
        <input
          ref={inputRef}
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            }
          }}
          placeholder="Write here…"
          maxLength={500}
          className="font-mono box-border h-full min-h-0 w-0 grow appearance-none border-0 bg-transparent px-0 py-0 text-[9px] leading-[1.35rem] text-neutral-700 shadow-none placeholder:text-neutral-400/80 placeholder:italic focus:ring-0 focus:outline-none sm:text-[10px]"
          aria-label="New note line"
        />
        <button
          type="button"
          onClick={commit}
          className="flex h-full shrink-0 items-center px-0.5 text-[8px] font-semibold leading-none tracking-wide text-neutral-600 uppercase underline-offset-4 hover:underline sm:text-[9px]"
        >
          Add
        </button>
      </div>
    </div>
  );
}

export function CalendarTodosPanel({ selectedDate }: CalendarTodosPanelProps) {
  const listId = useId();

  const [value, setValue, removeValue] = useCalendarTodosStorage();

  const dateKey = toDateKey(selectedDate);
  const todos = value[dateKey] ?? [];

  const setTodosForDay = useCallback(
    (updater: (prev: CalendarTodo[]) => CalendarTodo[]) => {
      setValue((prev) => {
        const current = prev[dateKey] ?? [];
        return { ...prev, [dateKey]: updater(current) };
      });
    },
    [dateKey, setValue],
  );

  const addTodoLine = useCallback(
    (text: string) => {
      setTodosForDay((prev) => [
        ...prev,
        { id: newTodoId(), text, done: false },
      ]);
    },
    [setTodosForDay],
  );

  const toggleTodo = useCallback(
    (id: string) => {
      setTodosForDay((prev) =>
        prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
      );
    },
    [setTodosForDay],
  );

  const removeTodo = useCallback(
    (id: string) => {
      setTodosForDay((prev) => prev.filter((t) => t.id !== id));
    },
    [setTodosForDay],
  );

  const ruledBackground = {
    backgroundImage: `repeating-linear-gradient(
      transparent 0,
      transparent calc(${LINE_HEIGHT} - 1px),
      #d4d4d4 calc(${LINE_HEIGHT} - 1px),
      #d4d4d4 ${LINE_HEIGHT}
    )`,
  } as const;

  const dayLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(selectedDate);

  void removeValue;

  return (
    <section
      className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden"
      aria-label="Notes and tasks for the selected day"
    >
      <h2 className="text-[10px] font-bold tracking-tight text-[#404040] sm:text-[11px]">
        Notes
      </h2>
      <p className="mt-0.5 truncate text-[8px] font-medium tracking-tight text-neutral-500 sm:text-[9px]">
        {dayLabel}
      </p>

      <div
        className="mt-2 flex grow flex-col overflow-hidden"
        style={ruledBackground}
      >
        <ul
          id={listId}
          className="font-mono basis-0 grow space-y-0 overflow-y-auto py-0.5 pr-0.5 pl-0.5 text-[9px] leading-[1.35rem] tracking-[-0.01em] sm:text-[10px]"
        >
          {todos.length === 0 ? (
            <li className="flex min-h-[1.35rem] items-center text-neutral-400/80 italic">
              Empty
            </li>
          ) : (
            todos.map((todo) => (
              <li
                key={todo.id}
                className="group flex min-h-[1.35rem] items-center gap-1.5"
              >
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={todo.done}
                  aria-label={
                    todo.done
                      ? `Unmark: ${todo.text}`
                      : `Mark done: ${todo.text}`
                  }
                  onClick={() => toggleTodo(todo.id)}
                  className="flex size-2.5 shrink-0 items-center justify-center rounded-[1px] border border-neutral-400/50 bg-transparent p-0 leading-none transition-colors hover:border-neutral-500"
                >
                  {todo.done ? (
                    <span className="text-[6px] font-bold leading-none text-neutral-600">
                      ✓
                    </span>
                  ) : null}
                </button>
                <span
                  className={
                    todo.done
                      ? "w-0 grow wrap-break-word py-0 leading-[1.35rem] text-neutral-400 line-through decoration-neutral-300"
                      : "w-0 grow wrap-break-word py-0 leading-[1.35rem] text-neutral-700"
                  }
                >
                  {todo.text}
                </span>
                <button
                  type="button"
                  onClick={() => removeTodo(todo.id)}
                  className="flex h-[1.35rem] w-4 shrink-0 items-center justify-center p-0 text-[12px] leading-none text-neutral-400/50 transition-colors hover:text-neutral-500 sm:opacity-0 sm:group-hover:opacity-100"
                  aria-label={`Remove ${todo.text}`}
                >
                  ×
                </button>
              </li>
            ))
          )}
        </ul>

        <NotesDraftRow key={dateKey} onCommit={addTodoLine} />
      </div>
    </section>
  );
}
