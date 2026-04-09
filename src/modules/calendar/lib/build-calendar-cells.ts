export type CalendarCell = {
  date: Date;
  inCurrentMonth: boolean;
};

export function buildCalendarCells(
  year: number,
  month: number,
): CalendarCell[] {
  const first = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startWeekday = first.getDay();
  const padBefore = (startWeekday + 6) % 7;

  const cells: CalendarCell[] = [];
  const prevMonth = month === 0 ? 11 : month - 1;
  const prevYear = month === 0 ? year - 1 : year;
  const daysInPrevMonth = new Date(prevYear, prevMonth + 1, 0).getDate();

  for (let i = 0; i < padBefore; i++) {
    const day = daysInPrevMonth - padBefore + i + 1;
    cells.push({
      date: new Date(prevYear, prevMonth, day),
      inCurrentMonth: false,
    });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ date: new Date(year, month, d), inCurrentMonth: true });
  }
  const nextMonth = month === 11 ? 0 : month + 1;
  const nextYear = month === 11 ? year + 1 : year;
  let nextDay = 1;
  while (cells.length % 7 !== 0) {
    cells.push({
      date: new Date(nextYear, nextMonth, nextDay),
      inCurrentMonth: false,
    });
    nextDay++;
  }
  return cells;
}

export function isWeekend(date: Date): boolean {
  const d = date.getDay();
  return d === 0 || d === 6;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}
