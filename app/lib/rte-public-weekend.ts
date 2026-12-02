/**
 * RTE public registration.
 *
 * RTE_SCHEDULE_LINK_ENABLED true = the course page, schedule, and checkout
 * stay open all day. The weekday window below applies only when that flag
 * is false.
 *
 * Eastern time (America/New_York), when the flag is false:
 * - Weekdays: open from 8:30 PM until 10:00 AM the next morning.
 * - Saturday and Sunday: open the entire day.
 */
/**
 * Direct schedule link: /courses/release-train-engineer/schedule
 * true = dates and checkout stay available outside the public hours.
 */
export const RTE_SCHEDULE_LINK_ENABLED = true;
const EASTERN = "America/New_York";
const OPEN_UNTIL_MINUTES = 10 * 60;
const OPEN_FROM_MINUTES = 20 * 60 + 30;

function easternClock(now: number): { weekend: boolean; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: EASTERN,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(now));
  const value = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const weekday = value("weekday");
  const hour = Number(value("hour")) % 24;
  const minute = Number(value("minute"));
  return {
    weekend: weekday === "Sat" || weekday === "Sun",
    minutes: hour * 60 + minute,
  };
}

export function isRtePublicEnrollmentOpen(now = Date.now()): boolean {
  if (RTE_SCHEDULE_LINK_ENABLED) return true;
  const { weekend, minutes } = easternClock(now);
  if (weekend) return true;
  return minutes < OPEN_UNTIL_MINUTES || minutes >= OPEN_FROM_MINUTES;
}
