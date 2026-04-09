/** Per-month hero image and accent; swap `imageSrc` when you add assets under `public/`. */
export type CalendarMonthTheme = {
  imageSrc: string;
  accentHex: string;
};

export const CALENDAR_MONTH_THEMES: Record<number, CalendarMonthTheme> = {
  0: { imageSrc: "/img.jpg", accentHex: "#1D93D2" },
  1: { imageSrc: "/img.jpg", accentHex: "#2563EB" },
  2: { imageSrc: "/img.jpg", accentHex: "#0891B2" },
  3: { imageSrc: "/img.jpg", accentHex: "#0D9488" },
  4: { imageSrc: "/img.jpg", accentHex: "#059669" },
  5: { imageSrc: "/img.jpg", accentHex: "#CA8A04" },
  6: { imageSrc: "/img.jpg", accentHex: "#EA580C" },
  7: { imageSrc: "/img.jpg", accentHex: "#DC2626" },
  8: { imageSrc: "/img.jpg", accentHex: "#C026D3" },
  9: { imageSrc: "/img.jpg", accentHex: "#9333EA" },
  10: { imageSrc: "/img.jpg", accentHex: "#4F46E5" },
  11: { imageSrc: "/img.jpg", accentHex: "#1D93D2" },
};

export function getCalendarMonthTheme(monthIndex: number): CalendarMonthTheme {
  const normalized = ((monthIndex % 12) + 12) % 12;
  return CALENDAR_MONTH_THEMES[normalized] ?? CALENDAR_MONTH_THEMES[0];
}
