"use client";

import { FormEvent, useState } from "react";
import { Elements, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const AMOUNTS = [100, 250, 500, 1000];
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function money(amount: number) {
  return `$${amount.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function GiftVisual({ amount }: { amount: number }) {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-[#111111] px-8 py-10 text-white sm:min-h-[420px] sm:px-10">
      <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[#F5B942]/30" />
      <div className="absolute -bottom-20 -left-10 h-48 w-48 rounded-full bg-[#B8860B]/20" />
      <div className="relative flex h-full flex-col justify-between gap-16">
        <p className="text-sm font-semibold tracking-[0.22em] text-[#F5B942]">AGILE36</p>
        <div>
          <p className="text-sm text-white/70">Gift of professional growth</p>
          <p className="mt-2 text-5xl font-semibold tracking-[-0.04em]">{money(amount)}</p>
        </div>
        <p className="max-w-xs text-sm leading-6 text-white/80">
          Toward any live SAFe or AI class. The balance stays on the code until it is used.
        </p>
      </div>
    </div>
  );
}

function CardForm({ paymentIntentId, amount }: { paymentIntentId: string; amount: number }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const pay = async (event: FormEvent) => {
    event.preventDefault();
    if (!stripe || !elements) return;
    setBusy(true);
    setError(null);
    const { error: submitError } = await elements.submit();
    if (submitError) {
      setError(submitError.message || "Check the card details.");
      setBusy(false);
      return;
    }
    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: "if_required",
      confirmParams: {
        return_url: `${window.location.origin}/gift-cards/success?payment_intent=${paymentIntentId}`,
      },
    });
    if (confirmError) {
      setError(confirmError.message || "Payment failed.");
      setBusy(false);
      return;
    }
    if (paymentIntent?.status === "succeeded") {
      window.location.assign(`/gift-cards/success?payment_intent=${encodeURIComponent(paymentIntent.id)}`);
    }
  };

  return (
    <form onSubmit={pay} className="space-y-4">
      <p className="text-sm text-[#374151]">Pay {money(amount)} for this gift card.</p>
      <PaymentElement />
      {error ? <p className="text-sm text-[#9f1239]">{error}</p> : null}
      <button
        type="submit"
        disabled={busy || !stripe}
        className="w-full rounded-lg bg-[#F5B942] px-5 py-3 text-sm font-bold text-[#111111] disabled:opacity-50"
      >
        {busy ? "Paying…" : `Pay ${money(amount)}`}
      </button>
    </form>
  );
}

const inputClass = "mt-1 w-full rounded-lg border border-[#EAEAEA] px-3 py-2 text-sm";

export default function GiftCardsPage() {
  const [amount, setAmount] = useState(250);
  const [sendAsGift, setSendAsGift] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [payment, setPayment] = useState<{ clientSecret: string; paymentIntentId: string; amount: number } | null>(null);

  const start = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!buyerName.trim() || !buyerEmail.trim()) {
      setError("Your name and email are required.");
      return;
    }
    if (sendAsGift && !recipientEmail.trim()) {
      setError("Add the recipient’s email so we can send the gift.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/gift-cards/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount,
          buyerName: buyerName.trim(),
          buyerEmail: buyerEmail.trim(),
          recipientName: sendAsGift ? recipientName.trim() : buyerName.trim(),
          recipientEmail: sendAsGift ? recipientEmail.trim() : buyerEmail.trim(),
          message: sendAsGift ? note.trim().slice(0, 200) : "",
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.clientSecret) {
        setError(data.error || "Could not start payment.");
        return;
      }
      setPayment({
        clientSecret: data.clientSecret,
        paymentIntentId: data.paymentIntentId,
        amount: Number(data.amount),
      });
    } catch {
      setError("Could not start payment.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="bg-white text-[#111111]">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="grid items-start gap-10 lg:grid-cols-2">
          <GiftVisual amount={amount} />
          <div>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">
              Give the Gift of Professional Growth
            </h1>
            <p className="mt-4 text-2xl font-semibold">{money(amount)}</p>
            <p className="mt-4 text-base leading-7 text-[#374151]">
              Give someone a seat toward a live SAFe or AI class. A colleague, an employee, a friend, or yourself. They enter the code at checkout, and any balance left stays on the card.
            </p>

            {payment ? (
              <div className="mt-8 rounded-2xl border border-[#EAEAEA] p-5">
                <Elements stripe={stripePromise} options={{ clientSecret: payment.clientSecret }}>
                  <CardForm paymentIntentId={payment.paymentIntentId} amount={payment.amount} />
                </Elements>
              </div>
            ) : (
              <form onSubmit={start} className="mt-8 space-y-6">
                <fieldset>
                  <legend className="text-sm font-semibold">Choose amount</legend>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {AMOUNTS.map((value) => (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setAmount(value)}
                        className={`rounded-full border px-4 py-2 text-sm font-semibold ${
                          amount === value
                            ? "border-[#111111] bg-[#111111] text-white"
                            : "border-[#EAEAEA] bg-white text-[#111111]"
                        }`}
                      >
                        {money(value)}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="flex items-center gap-3 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={sendAsGift}
                    onChange={(event) => setSendAsGift(event.target.checked)}
                    className="h-4 w-4"
                  />
                  I want to send this as a gift
                </label>

                {sendAsGift ? (
                  <div className="space-y-3 rounded-2xl border border-[#EAEAEA] p-4">
                    <label className="block text-sm font-medium">
                      Recipient email
                      <input
                        type="email"
                        value={recipientEmail}
                        onChange={(event) => setRecipientEmail(event.target.value)}
                        className={inputClass}
                        required
                      />
                    </label>
                    <label className="block text-sm font-medium">
                      Recipient name <span className="font-normal text-[#6B6B6B]">(optional)</span>
                      <input value={recipientName} onChange={(event) => setRecipientName(event.target.value)} className={inputClass} />
                    </label>
                    <label className="block text-sm font-medium">
                      Message <span className="font-normal text-[#6B6B6B]">(optional)</span>
                      <textarea
                        value={note}
                        maxLength={200}
                        rows={3}
                        onChange={(event) => setNote(event.target.value)}
                        className={inputClass}
                      />
                      <span className="mt-1 block text-xs text-[#6B6B6B]">{note.length}/200</span>
                    </label>
                  </div>
                ) : null}

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block text-sm font-medium">
                    Your name
                    <input value={buyerName} onChange={(event) => setBuyerName(event.target.value)} className={inputClass} required />
                  </label>
                  <label className="block text-sm font-medium">
                    Your email
                    <input type="email" value={buyerEmail} onChange={(event) => setBuyerEmail(event.target.value)} className={inputClass} required />
                  </label>
                </div>

                {error ? <p className="text-sm text-[#9f1239]">{error}</p> : null}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-lg bg-[#111111] px-5 py-3 text-sm font-bold text-white disabled:opacity-50 sm:w-auto"
                >
                  {busy ? "Checking…" : "Buy gift card"}
                </button>
              </form>
            )}
          </div>
        </div>

        <div className="mt-16 grid gap-12 border-t border-[#EAEAEA] pt-12 md:grid-cols-2">
          <section>
            <h2 className="text-xl font-semibold tracking-[-0.03em]">Who it’s for</h2>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-[#374151]">
              <li><span className="font-semibold text-[#111111]">Employers.</span> Put training dollars in someone’s hands and let them pick the class.</li>
              <li><span className="font-semibold text-[#111111]">Friends and family.</span> Give the certification they have been putting off.</li>
              <li><span className="font-semibold text-[#111111]">Colleagues.</span> Mark a promotion, a thank-you, or a new role.</li>
              <li><span className="font-semibold text-[#111111]">Yourself.</span> Buy the credit now and choose the date later.</li>
            </ul>
          </section>
          <section>
            <h2 className="text-xl font-semibold tracking-[-0.03em]">How it works</h2>
            <ol className="mt-4 space-y-3 text-sm leading-6 text-[#374151]">
              <li><span className="font-semibold text-[#111111]">1. Choose the amount.</span> $100, $250, $500, or $1,000.</li>
              <li><span className="font-semibold text-[#111111]">2. Add a note.</span> Send it to their email, or keep the code and hand it over yourself.</li>
              <li><span className="font-semibold text-[#111111]">3. They redeem it at checkout.</span> The code goes in the gift card box on the class. Leftover balance stays on the code.</li>
            </ol>
          </section>
        </div>
      </div>
    </main>
  );
}
