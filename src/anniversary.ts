export type Elapsed = { years: number; months: number; days: number };
const wedding = { year: 2026, month: 10, day: 28 };
export function lagosDate(now: Date): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Lagos', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(now);
  const value = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: value('year'), month: value('month') - 1, day: value('day') };
}
export function elapsedMarriage(date: { year: number; month: number; day: number }): Elapsed {
  if (Date.UTC(date.year, date.month, date.day) < Date.UTC(wedding.year, wedding.month, wedding.day)) return { years: 0, months: 0, days: 0 };
  // Calendar addition clamps the 29th-31st to the final day of shorter months.
  const addMonths = (count: number) => {
    const first = new Date(Date.UTC(wedding.year, wedding.month + count, 1));
    const last = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0)).getUTCDate();
    return Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), Math.min(wedding.day, last));
  };
  const target = Date.UTC(date.year, date.month, date.day);
  let totalMonths = (date.year - wedding.year) * 12 + date.month - wedding.month;
  if (addMonths(totalMonths) > target) totalMonths--;
  return { years: Math.floor(totalMonths / 12), months: totalMonths % 12, days: Math.round((target - addMonths(totalMonths)) / 86400000) };
}
