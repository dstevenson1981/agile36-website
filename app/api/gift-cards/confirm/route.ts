import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { issueGiftCard } from "@/app/lib/gift-cards";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const paymentIntentId = String(body.paymentIntentId || "").trim();
    if (!paymentIntentId) {
      return NextResponse.json({ error: "Missing payment." }, { status: 400 });
    }
    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) return NextResponse.json({ error: "Payments are not configured." }, { status: 500 });
    const stripe = new Stripe(secret);
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (paymentIntent.status !== "succeeded") {
      return NextResponse.json({ error: "Payment is not complete." }, { status: 400 });
    }
    if (paymentIntent.metadata?.kind !== "gift-card") {
      return NextResponse.json({ error: "That payment is not a gift card." }, { status: 400 });
    }
    const issued = await issueGiftCard({
      paymentIntentId,
      amount: Number(paymentIntent.metadata.amount || paymentIntent.amount / 100),
      buyerEmail: paymentIntent.metadata.buyerEmail || paymentIntent.receipt_email || "",
      buyerName: paymentIntent.metadata.buyerName || "",
      recipientEmail: paymentIntent.metadata.recipientEmail || paymentIntent.metadata.buyerEmail || "",
      recipientName: paymentIntent.metadata.recipientName || paymentIntent.metadata.buyerName || "",
      message: paymentIntent.metadata.message || "",
    });
    if ("error" in issued) return NextResponse.json({ error: issued.error }, { status: 500 });
    return NextResponse.json({ ok: true, code: issued.code, amount: issued.amount });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not create the gift card.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
