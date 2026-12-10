import sgMail from "@sendgrid/mail";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { roundMoney } from "@/app/lib/course-promo-caps";
import { DATE_LATER_SCHEDULE_ID } from "@/app/lib/pay-later";
import { sendPrepaidPaidEmail } from "@/app/lib/send-prepaid-training-email";

export const GIFT_CARD_DESCRIPTION = "Gift card";
export const GIFT_CARD_AMOUNTS = [100, 250, 500, 1000];
export const GIFT_CARD_MIN = 25;
export const GIFT_CARD_MAX = 2000;

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function isGiftCardCode(code: string): boolean {
  return /^GIFT-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(code.trim().toUpperCase());
}

export function giftCardSupabase(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key);
}

export function newGiftCardCode(): string {
  const chunk = () =>
    Array.from({ length: 4 }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join("");
  return `GIFT-${chunk()}-${chunk()}`;
}

type GiftRow = {
  id: string;
  code: string;
  discount_value: number | string;
  description: string | null;
  active: boolean;
};

async function loadGiftCard(supabase: SupabaseClient, code: string): Promise<GiftRow | null> {
  const { data } = await supabase
    .from("promo_codes")
    .select("id, code, discount_value, description, active")
    .ilike("code", code.trim())
    .maybeSingle();
  if (!data || !isGiftCardCode(String(data.code || ""))) return null;
  if (!String(data.description || "").startsWith(GIFT_CARD_DESCRIPTION)) return null;
  return data as GiftRow;
}

/** Reduce the remaining balance once per payment. Safe to call again for the same payment. */
export async function redeemGiftCard(
  supabase: SupabaseClient,
  code: string,
  appliedDollars: number,
  paymentId: string,
): Promise<{ ok: true; remaining: number } | { ok: false; error: string }> {
  const applied = roundMoney(appliedDollars);
  if (!isGiftCardCode(code) || applied <= 0 || !paymentId) return { ok: true, remaining: applied };
  const row = await loadGiftCard(supabase, code);
  if (!row) return { ok: false, error: "Gift card not found." };
  const description = String(row.description || "");
  if (description.includes(paymentId)) {
    return { ok: true, remaining: roundMoney(Number(row.discount_value)) };
  }
  const balance = roundMoney(Number(row.discount_value));
  if (!row.active || balance <= 0) return { ok: false, error: "This gift card has no balance left." };
  const next = roundMoney(Math.max(0, balance - applied));
  const { data: updated, error } = await supabase
    .from("promo_codes")
    .update({
      discount_value: next,
      active: next >= 0.01,
      description: `${description} ${paymentId}`.trim(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", row.id)
    .eq("discount_value", row.discount_value)
    .select("discount_value")
    .maybeSingle();
  if (error || !updated) return { ok: false, error: "This gift card was just used. Refresh and try again." };
  return { ok: true, remaining: roundMoney(Number(updated.discount_value)) };
}

/** Class price is fully covered, or the leftover is under Stripe's $0.50 minimum. */
export async function coverCheckoutWithGiftCard(args: {
  code: string;
  appliedDollars: number;
  chargeDollars: number;
  order: {
    scheduleId: string;
    courseSlug: string;
    courseName: string;
    plan: string;
    quantity: number;
    originalAmount: number;
    customerEmail: string;
    customerName: string;
    customerPhone: string;
    alternativeContact: string;
    enrollingFor: string;
    scheduleDate: string;
    scheduleTime: string;
    duration: string;
    timezone: string;
  };
}): Promise<{ paymentIntentId: string } | { error: string } | null> {
  if (!isGiftCardCode(args.code)) return null;
  if (args.chargeDollars >= 0.5) return null;
  const supabase = giftCardSupabase();
  if (!supabase) return { error: "Server configuration error." };
  const row = await supabase
    .from("promo_codes")
    .select("discount_value")
    .ilike("code", args.code.trim())
    .maybeSingle();
  const balance = roundMoney(Number(row.data?.discount_value || 0));
  const applied = args.chargeDollars > 0 ? balance : roundMoney(args.appliedDollars);
  if (applied <= 0) return { error: "This gift card has no balance left." };
  const paymentIntentId = `giftcover_${crypto.randomUUID()}`;
  const { error: orderError } = await supabase.from("orders").insert({
    payment_intent_id: paymentIntentId,
    schedule_id: args.order.scheduleId,
    course_slug: args.order.courseSlug,
    course_name: args.order.courseName,
    plan: args.order.plan || "basic",
    quantity: Math.max(1, args.order.quantity || 1),
    amount: 0,
    currency: "usd",
    customer_email: args.order.customerEmail,
    customer_name: args.order.customerName,
    customer_phone: args.order.customerPhone,
    alternative_contact: args.order.alternativeContact,
    enrolling_for: args.order.enrollingFor || "myself",
    payment_status: "succeeded",
    promo_code: args.code.trim().toUpperCase(),
    schedule_date: args.order.scheduleDate,
    schedule_time: args.order.scheduleTime,
    duration: args.order.duration,
    timezone: args.order.timezone,
    created_at: new Date().toISOString(),
  });
  if (orderError) return { error: "Could not save this registration." };
  const redeemed = await redeemGiftCard(supabase, args.code, applied, paymentIntentId);
  if (!redeemed.ok) {
    await supabase.from("orders").delete().eq("payment_intent_id", paymentIntentId);
    return { error: redeemed.error };
  }
  if (args.order.scheduleId === DATE_LATER_SCHEDULE_ID && args.order.customerEmail) {
    await sendPrepaidPaidEmail(args.order.customerEmail, args.order.courseName || "your course");
  }
  return { paymentIntentId };
}

export async function issueGiftCard(args: {
  paymentIntentId: string;
  amount: number;
  buyerEmail: string;
  buyerName: string;
  recipientEmail: string;
  recipientName: string;
  message?: string;
}): Promise<{ code: string; amount: number } | { error: string }> {
  const supabase = giftCardSupabase();
  if (!supabase) return { error: "Server configuration error." };
  const amount = roundMoney(args.amount);
  if (amount < GIFT_CARD_MIN || amount > GIFT_CARD_MAX) return { error: "Choose an amount between $25 and $2,000." };

  const { data: existingOrder } = await supabase
    .from("orders")
    .select("promo_code, amount")
    .eq("payment_intent_id", args.paymentIntentId)
    .maybeSingle();
  if (existingOrder?.promo_code) {
    return { code: String(existingOrder.promo_code), amount: roundMoney(Number(existingOrder.amount)) };
  }

  let code = newGiftCardCode();
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const { error } = await supabase.from("promo_codes").insert({
      code,
      discount_type: "fixed",
      discount_value: amount,
      description: `${GIFT_CARD_DESCRIPTION} ${args.paymentIntentId}`,
      active: true,
      expires_at: null,
      usage_limit: null,
      usage_count: 0,
      course_slug: null,
    });
    if (!error) break;
    if (attempt === 4) return { error: "Could not create the gift card code." };
    code = newGiftCardCode();
  }

  const { error: orderError } = await supabase.from("orders").insert({
    payment_intent_id: args.paymentIntentId,
    schedule_id: "gift-card",
    course_slug: "gift-card",
    course_name: "Agile36 Gift Card",
    plan: "basic",
    quantity: 1,
    amount,
    currency: "usd",
    customer_email: args.buyerEmail,
    customer_name: args.buyerName,
    enrolling_for: "someoneElse",
    alternative_contact: args.recipientEmail,
    payment_status: "succeeded",
    promo_code: code,
    schedule_date: code,
    created_at: new Date().toISOString(),
  });
  if (orderError) {
    const { data: again } = await supabase
      .from("orders")
      .select("promo_code, amount")
      .eq("payment_intent_id", args.paymentIntentId)
      .maybeSingle();
    if (again?.promo_code) {
      return { code: String(again.promo_code), amount: roundMoney(Number(again.amount)) };
    }
    return { error: "Could not save the gift card." };
  }

  await sendGiftCardEmail({
    buyerEmail: args.buyerEmail,
    buyerName: args.buyerName,
    recipientEmail: args.recipientEmail,
    recipientName: args.recipientName,
    message: args.message || "",
    code,
    amount,
  });
  return { code, amount };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

async function sendGiftCardEmail(args: {
  buyerEmail: string;
  buyerName: string;
  recipientEmail: string;
  recipientName: string;
  message: string;
  code: string;
  amount: number;
}) {
  const apiKey = process.env.SENDGRID_API_KEY?.trim();
  if (!apiKey) return;
  sgMail.setApiKey(apiKey);
  const from = {
    email: process.env.SENDGRID_FROM_EMAIL?.trim() || "m.ball@agile36.com",
    name: process.env.SENDGRID_FROM_NAME?.trim() || "Agile36",
  };
  const money = `$${args.amount.toLocaleString("en-US")}`;
  const note = args.message.trim();
  const fromLine = args.buyerName.trim() ? `From ${args.buyerName.trim()}` : "";
  const text = [
    fromLine,
    note,
    fromLine || note ? "" : "",
    `Agile36 gift card: ${money}`,
    "",
    `Code: ${args.code}`,
    "",
    "At class checkout, enter this code in the gift card box. It pays that amount toward the class. Any balance left stays on the code.",
    "",
    "https://www.agile36.com/courses",
  ].filter((line) => line !== "").join("\n");
  const html = `
    ${fromLine ? `<p>${escapeHtml(fromLine)}</p>` : ""}
    ${note ? `<p>${escapeHtml(note)}</p>` : ""}
    <p>Agile36 gift card for <strong>${money}</strong>.</p>
    <p>Code: <strong>${args.code}</strong></p>
    <p>At class checkout, enter this code in the gift card box. It pays that amount toward the class. Any balance left stays on the code.</p>
    <p><a href="https://www.agile36.com/courses">Browse classes</a></p>
  `.trim();
  const recipients = [...new Set([args.buyerEmail, args.recipientEmail].map((email) => email.trim()).filter(Boolean))];
  for (const to of recipients) {
    try {
      await sgMail.send({
        to,
        from,
        subject: `Agile36 gift card ${args.code}`,
        text,
        html,
      });
    } catch (err) {
      console.error("[gift-card-email]", err instanceof Error ? err.message : "send_failed");
    }
  }
}
