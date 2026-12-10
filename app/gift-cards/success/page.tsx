"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SuccessBody() {
  const params = useSearchParams();
  const paymentIntentId = params.get("payment_intent") || "";
  const [code, setCode] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!paymentIntentId) {
      setError("Missing payment.");
      return;
    }
    let cancelled = false;
    fetch("/api/gift-cards/confirm", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ paymentIntentId }),
    })
      .then((response) => response.json().then((data) => ({ ok: response.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setError(data.error || "Could not create the gift card.");
          return;
        }
        setCode(String(data.code || ""));
        setAmount(Number(data.amount));
      })
      .catch(() => {
        if (!cancelled) setError("Could not create the gift card.");
      });
    return () => {
      cancelled = true;
    };
  }, [paymentIntentId]);

  return (
    <main className="bg-[#f6f9fd] text-[#111111]">
      <div className="mx-auto max-w-xl px-4 py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#B8860B]">Gift card</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.03em]">Payment received</h1>
        {error ? <p className="mt-4 text-sm text-[#9f1239]">{error}</p> : null}
        {!error && !code ? <p className="mt-4 text-sm text-[#374151]">Creating the code…</p> : null}
        {code ? (
          <>
            <p className="mt-4 text-base leading-7 text-[#374151]">
              {amount != null ? `$${amount.toLocaleString("en-US")} gift card.` : "Gift card ready."} The code was emailed to the buyer and the recipient.
            </p>
            <p className="mt-6 rounded-2xl border border-[#EAEAEA] bg-white px-5 py-4 text-2xl font-semibold tracking-[0.08em]">{code}</p>
            <p className="mt-4 text-sm leading-6 text-[#374151]">
              At class checkout, enter this code in the gift card box. It pays toward the class. Any balance left stays on the code.
            </p>
            <Link href="/courses" className="mt-6 inline-flex rounded-lg bg-[#F5B942] px-5 py-3 text-sm font-bold text-[#111111]">
              Browse classes
            </Link>
          </>
        ) : null}
      </div>
    </main>
  );
}

export default function GiftCardSuccessPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-xl px-4 py-16 text-[#374151]">Loading…</main>}>
      <SuccessBody />
    </Suspense>
  );
}
