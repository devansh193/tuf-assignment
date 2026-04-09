"use client";

import { useId } from "react";

import type { TodoCompletionRingTone } from "@/modules/calendar-todos/lib/calendar-todo-storage";

const TONE_HEX: Record<TodoCompletionRingTone, string> = {
  red: "#dc2626",
  yellow: "#ca8a04",
  orange: "#ea580c",
  green: "#16a34a",
};

type CalendarTodoCompletionRingProps = {
  tone: TodoCompletionRingTone;
  className?: string;
};

export function CalendarTodoCompletionRing({
  tone,
  className,
}: CalendarTodoCompletionRingProps) {
  const stroke = TONE_HEX[tone];
  const id = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const roughFilterId = `todo-ring-rough-${id}`;

  const wobblyLoop =
    "M 74 15 " +
    "C 89 17 98 33 96 49 " +
    "C 94 64 85 78 71 86 " +
    "C 56 94 36 93 22 84 " +
    "C 8 74 2 56 8 38 " +
    "C 14 20 33 8 52 9 " +
    "C 64 10 72 13 76 18 " +
    "C 78 21 80 24 84 22 " +
    "C 87 20 88 18 86 23 " +
    "C 84 26 81 25 79 22";

  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      className={className}
    >
      <defs>
        <filter
          id={roughFilterId}
          x="-25%"
          y="-25%"
          width="150%"
          height="150%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.09"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale="1.35"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
      <path
        d={wobblyLoop}
        stroke={stroke}
        strokeOpacity={0.22}
        strokeWidth={5.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        transform="translate(0.35 -0.2)"
      />
      <path
        d={wobblyLoop}
        filter={`url(#${roughFilterId})`}
        stroke={stroke}
        strokeWidth={3.85}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
