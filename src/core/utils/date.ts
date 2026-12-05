export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayDateString(): string {
  return formatLocalDate(new Date());
}

export function getPastDateString(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return formatLocalDate(date);
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export function isValidCalendarDate(dateStr: string): boolean {
  if (!ISO_DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isNotFutureDate(dateStr: string): boolean {
  return dateStr <= getTodayDateString();
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

const WEEKDAY_SHORT_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

const DAY_INITIALS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'] as const;

export function formatDisplayDate(date: Date = new Date()): string {
  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
}

export function getDayInitial(dateStr: string): string {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const parsed = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  return DAY_INITIALS[parsed.getDay()];
}

export function parseLocalDate(dateStr: string): Date {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  return new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
}

export function formatSlashDate(dateStr: string): string {
  if (!isValidCalendarDate(dateStr)) {
    return dateStr;
  }
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  return `${dayStr} / ${monthStr} / ${yearStr}`;
}

export function formatDisplayDateFromStr(dateStr: string): string {
  if (!isValidCalendarDate(dateStr)) {
    return dateStr;
  }
  return formatDisplayDate(parseLocalDate(dateStr));
}

export function formatShortMonthDate(dateStr: string): string {
  if (!isValidCalendarDate(dateStr)) {
    return dateStr;
  }
  const date = parseLocalDate(dateStr);
  return `${date.getDate()} ${SHORT_MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatWeekdayShortDate(dateStr: string): string {
  if (!isValidCalendarDate(dateStr)) {
    return dateStr;
  }
  const date = parseLocalDate(dateStr);
  const weekday = WEEKDAY_SHORT_NAMES[date.getDay()];
  return `${weekday}, ${date.getDate()} ${SHORT_MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

export function formatWeekdayShort(dateStr: string): string {
  if (!isValidCalendarDate(dateStr)) {
    return dateStr;
  }
  return WEEKDAY_SHORT_NAMES[parseLocalDate(dateStr).getDay()];
}

export function formatShortDayMonth(dateStr: string): string {
  if (!isValidCalendarDate(dateStr)) {
    return dateStr;
  }
  const date = parseLocalDate(dateStr);
  return `${date.getDate()} ${SHORT_MONTH_NAMES[date.getMonth()]}`;
}

export function shiftDateString(dateStr: string, deltaDays: number): string {
  const date = parseLocalDate(dateStr);
  date.setDate(date.getDate() + deltaDays);
  return formatLocalDate(date);
}
