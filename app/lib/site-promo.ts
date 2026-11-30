/** Black Friday banner — subscribe to reveal 150OFF. Ends at midnight EST at the end of Nov 30, 2026. */

export const BANNER_COUPON_CODE = "150OFF";

/** Set when the banner subscribe flow reveals the code. The course price listens for this. */
export const PROMO_UNLOCK_KEY = "agile36-promo-unlocked";
export const PROMO_UNLOCK_EVENT = "agile36-promo-unlocked";

/** Dollar amount shown in the banner, course price, and checkout clip UI. */
export const BANNER_DISCOUNT_AMOUNT = 150;

/** Midnight Eastern at the end of Monday, November 30, 2026 (12:00 AM Tuesday). */
export const PROMO_ENDS_AT_ISO = "2026-12-01T00:00:00-05:00";
export const PROMO_ENDS_AT_MS = Date.parse(PROMO_ENDS_AT_ISO);

/** Shown next to the offer. Checkout enforces the same end on 150OFF. */
export const PROMO_CODE_EXPIRES_IN = "Monday, November 30 at midnight EST";

/** Banner headline shown in PromoBanner. */
export const PROMO_BANNER_TITLE = "Black Friday";

/** Visible CTA on the promo strip. */
export const PROMO_BANNER_CTA = "Claim Coupon";

export type PromoCountdown = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalMs: number;
};

function remainingMs(nowMs: number): number {
  return Math.max(0, PROMO_ENDS_AT_MS - nowMs);
}

/**
 * Time left until midnight EST at the end of November 30, 2026.
 * After that instant the clock is 0 and the banner hides.
 */
export function getPromoCountdown(nowMs: number = Date.now()): PromoCountdown {
  const totalMs = remainingMs(nowMs);
  const totalSecs = Math.floor(totalMs / 1000);
  return {
    days: Math.floor(totalSecs / 86400),
    hours: Math.floor((totalSecs % 86400) / 3600),
    minutes: Math.floor((totalSecs % 3600) / 60),
    seconds: totalSecs % 60,
    totalMs,
  };
}

/** ISO of the Black Friday end. */
export function getPromoEndsAtIso(): string {
  return PROMO_ENDS_AT_ISO;
}

/** Banner stays visible until midnight EST at the end of November 30. */
export function isSitePromoActive(nowMs: number = Date.now()): boolean {
  return nowMs < PROMO_ENDS_AT_MS;
}
