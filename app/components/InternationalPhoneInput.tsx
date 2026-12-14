"use client";

import React, { useRef, useState } from "react";

interface InternationalPhoneInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
}

const DEFAULT_DIAL_CODE = "+1";

function digitsOnly(raw: string, max?: number): string {
  const digits = raw.replace(/\D/g, "");
  return max ? digits.slice(0, max) : digits;
}

function compose(code: string, number: string): string {
  const digits = digitsOnly(code, 4);
  return digits ? `+${digits}${number}` : number;
}

export default function InternationalPhoneInput({
  value,
  onChange,
  required = false,
  placeholder = "Enter phone number",
}: InternationalPhoneInputProps) {
  const [dialCode, setDialCode] = useState(DEFAULT_DIAL_CODE);
  const [phoneNumber, setPhoneNumber] = useState("");
  const emitted = useRef("");

  const emit = (code: string, number: string) => {
    const next = compose(code, number);
    emitted.current = next;
    onChange(next);
  };

  React.useEffect(() => {
    if (value === emitted.current) return;
    if (!value) {
      setDialCode(DEFAULT_DIAL_CODE);
      setPhoneNumber("");
      emitted.current = "";
    }
  }, [value]);

  const handleDialChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = digitsOnly(e.target.value, 4);
    const next = digits ? `+${digits}` : "+";
    setDialCode(next);
    emit(next, phoneNumber);
  };

  const handleDialBlur = () => {
    const digits = digitsOnly(dialCode, 4);
    const next = digits ? `+${digits}` : DEFAULT_DIAL_CODE;
    if (next === dialCode) return;
    setDialCode(next);
    emit(next, phoneNumber);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const number = digitsOnly(e.target.value);
    setPhoneNumber(number);
    emit(dialCode, number);
  };

  const fieldClass =
    "px-4 py-2 bg-[#111111]/10 border border-[#111111]/20 rounded-lg text-[#111111] placeholder-[#94a3b8] focus:outline-none focus:border-[#111111]/50";

  return (
    <div className="flex gap-2">
      <input
        type="tel"
        inputMode="tel"
        aria-label="Country code"
        value={dialCode}
        onChange={handleDialChange}
        onFocus={(e) => e.currentTarget.select()}
        onBlur={handleDialBlur}
        className={`${fieldClass} w-[5.75rem] text-center`}
        placeholder="+1"
      />
      <input
        type="tel"
        inputMode="tel"
        required={required}
        aria-label="Phone number"
        value={phoneNumber}
        onChange={handlePhoneChange}
        className={`${fieldClass} min-w-0 flex-1`}
        placeholder={placeholder}
      />
    </div>
  );
}
