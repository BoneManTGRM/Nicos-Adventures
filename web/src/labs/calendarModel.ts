// Whole civil days use a UTC index to avoid daylight-saving offsets when a
// child counts dates. Only the initial choice of today follows the device zone.
const ms = 86400000;
export const dayIndex = (year: number, month: number, day: number) => Date.UTC(year, month, day) / ms;
export const dayDate = (index: number) => new Date(index * ms);
export const minDate = dayIndex(1900, 0, 1);
export const maxDate = dayIndex(2100, 11, 31);
export function today() {
  const now = new Date();
  return dayIndex(now.getFullYear(), now.getMonth(), now.getDate());
}
export function lengthOfMonth(year: number, month: number) {
  return dayIndex(year, month + 1, 1) - dayIndex(year, month, 1);
}
export function shiftMonth(index: number, count: number) {
  const current = dayDate(index);
  const year = current.getUTCFullYear(), month = current.getUTCMonth() + count;
  return dayIndex(year, month, Math.min(current.getUTCDate(), lengthOfMonth(year, month)));
}
export function monthGrid(year: number, month: number, monday: boolean) {
  const first = dayIndex(year, month, 1);
  const offset = (dayDate(first).getUTCDay() + (monday ? 6 : 0)) % 7;
  const size = Math.ceil((offset + lengthOfMonth(year, month)) / 7) * 7;
  return Array.from({ length: size }, (_, i) => first - offset + i);
}
