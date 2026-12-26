"use client";

import React from "react";
import { Globe } from "lucide-react";
import { CURRENCY_LIST, CurrencyCode } from "@/app/lib/currency";
import { useCurrency } from "./CurrencyProvider";

interface CurrencySelectorProps {
  compact?: boolean;
  className?: string;
}

export default function CurrencySelector({
  compact = false,
  className = "",
}: CurrencySelectorProps) {
  const { currencyCode, setCurrency } = useCurrency();

  return (
    <label
      className={`inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/90 text-foreground shadow-xs transition hover:border-primary/40 ${
        compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
      } ${className}`.trim()}
    >
      <Globe className={compact ? "w-3 h-3 text-primary shrink-0" : "w-3.5 h-3.5 text-primary shrink-0"} />
      <span className="sr-only">Display Currency</span>
      <select
        aria-label="Select currency"
        value={currencyCode}
        onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
        className="bg-transparent font-bold text-foreground outline-none cursor-pointer pr-1"
      >
        {CURRENCY_LIST.map((cur) => (
          <option key={cur.code} value={cur.code} className="bg-card text-foreground">
            {cur.flag} {cur.code} ({cur.symbol.trim()})
          </option>
        ))}
      </select>
    </label>
  );
}
