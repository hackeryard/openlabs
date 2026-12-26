"use client";

import React from "react";
import { useCurrency } from "./CurrencyProvider";

export function LocalizedText({ text }: { text: string }) {
  const { localizeText } = useCurrency();
  return <>{localizeText(text)}</>;
}

export function LocalizedIntroPrice({ prefix = "" }: { prefix?: string }) {
  const { summary } = useCurrency();
  return (
    <>
      {prefix}
      {summary.intro}
    </>
  );
}

export function LocalizedZeroPrice() {
  const { summary } = useCurrency();
  return <>{summary.zero}</>;
}
