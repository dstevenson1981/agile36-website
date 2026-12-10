import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { GIFT_CARD_MAX, GIFT_CARD_MIN } from "@/app/lib/gift-cards";
import { roundMoney } from "@/app/lib/course-promo-caps";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const amount = roundMoney(Number(body.amount));
    const buyerEmail = String(body.buyerEmail || "").trim();
    const buyerName = String(body.buyerName || "").trim();
    const recipientEmail = String(body.recipientEmail || buyerEmail).trim();
    const recipientName = String(body.recipientName || buyerName).trim();
    const note = String(body.message || "").trim().slice(0, 200);
    if (!buyerEmail || !buyerName) {
      return NextResponse.json({ error: "Name and email are required." }, { status: 400 });
    }
    if (amount < GIFT_CARD_MIN || amount > GIFT_CARD_MAX) {
      return NextResponse.json({ error: "Choose an amount between $25 and $2,000." }, { status: 400 });
    }
    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) return NextResponse.json({ error: "Payments are not configured." }, { status: 500 });
    const stripe = new Stripe(secret);
    const customer = await stripe.customers.create({
      email: buyerEmail,
      name: buyerName,
      metadata: { source: "gift-card" },
    });
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency: "usd",
      customer: customer.id,
      receipt_email: buyerEmail,
      statement_descriptor: "Agile36 Gift Card",
      description: `Agile36 Gift Card — ${amount.toFixed(2)} USD`,
      payment_method_types: ["card"],
      metadata: {
        kind: "gift-card",
        amount: amount.toFixed(2),
        buyerEmail,
        buyerName,
        recipientEmail,
        recipientName,
        message: note,
      },
    });
    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      amount,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start payment.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
