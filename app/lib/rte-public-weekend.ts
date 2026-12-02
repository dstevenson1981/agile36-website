/**
 * RTE stays a private cohort except during recurring registration hours.
 *
 * Eastern time (America/New_York):
 * - Weekdays: open from 8:30 PM until 10:00 AM the next morning.
 * - Saturday and Sunday: open the entire day.
 *
 * /private/rte stays open outside those hours. Visiting it sets RTE_PRIVATE_COOKIE.
 */
/**
 * Direct schedule link: /courses/release-train-engineer/schedule
 * false = that page lists dates only during the public hours above.
 */
export const RTE_SCHEDULE_LINK_ENABLED = false;

/** Set on /private/rte so checkout still works while the public page is closed. */
export const RTE_PRIVATE_COOKIE = "rte_desk";
export const RTE_PRIVATE_COOKIE_VALUE = "1";

export function hasRtePrivateAccess(cookieValue: string | undefined | null): boolean {
  return cookieValue === RTE_PRIVATE_COOKIE_VALUE;
}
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
  const { weekend, minutes } = easternClock(now);
  if (weekend) return true;
  return minutes < OPEN_UNTIL_MINUTES || minutes >= OPEN_FROM_MINUTES;
}
