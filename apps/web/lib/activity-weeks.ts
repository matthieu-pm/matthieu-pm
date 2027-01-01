export const ACTIVITY_WEEKS = 52

const DAY_MS = 86_400_000

/** Returns the Sunday that starts the week containing a YYYY-MM-DD day. */
export function weekStart(day: string): string {
  const ms = Date.parse(`${day}T00:00:00Z`)
  return new Date(ms - new Date(ms).getUTCDay() * DAY_MS)
    .toISOString()
    .slice(0, 10)
}

/** Returns the start of each of the last 52 weeks, ending with the one containing `asOf`. */
export function recentWeekStarts(asOf: string): string[] {
  const current = Date.parse(`${weekStart(asOf)}T00:00:00Z`)
  return Array.from({ length: ACTIVITY_WEEKS }, (_, index) =>
    new Date(current - (ACTIVITY_WEEKS - 1 - index) * 7 * DAY_MS)
      .toISOString()
      .slice(0, 10)
  )
}
