import type { SVGProps } from "react";

export type CalendarEllipseSvgProps = Omit<
  SVGProps<SVGSVGElement>,
  "className"
> & {
  className?: string;
};

export function Ellipse({ className, ...svgProps }: CalendarEllipseSvgProps) {
  return (
    <svg
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...svgProps}
    >
      <path
        className={className}
        d="M 50 0 C 43 24 43 76 50 100 C 57 76 57 24 50 0 Z"
        stroke="currentColor"
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
