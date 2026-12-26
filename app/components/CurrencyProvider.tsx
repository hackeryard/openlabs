"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  CURRENCY_COOKIE_NAME,
  CURRENCY_MANUAL_COOKIE_NAME,
  CurrencyCode,
  CurrencyConfig,
  DEFAULT_CURRENCY,
  detectCurrencyFromClientEnv,
  formatSubunits,
  getCurrencyConfig,
  getLocalizedMonthlySummary,
  isSupportedCurrency,
  localizeInrPriceCopy,
  normalizeCurrencyCode,
} from "@/app/lib/currency";

interface CurrencyContextValue {
  currencyCode: CurrencyCode;
  currencyConfig: CurrencyConfig;
  summary: ReturnType<typeof getLocalizedMonthlySummary>;
  setCurrency: (code: CurrencyCode) => void;
  formatSubunits: (amountSubunits: number, overrideCurrency?: string | null) => string;
  localizeText: (text: string) => string;
}

const CurrencyContext = createContext<CurrencyContextValue>({
  currencyCode: DEFAULT_CURRENCY,
  currencyConfig: getCurrencyConfig(DEFAULT_CURRENCY),
  summary: getLocalizedMonthlySummary(DEFAULT_CURRENCY),
  setCurrency: () => {},
  formatSubunits: (amount, code) => formatSubunits(amount, code || DEFAULT_CURRENCY),
  localizeText: (text) => text,
});

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAgeDays = 90) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${
    maxAgeDays * 86400
  }; SameSite=Lax`;
}

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currencyCode, setCurrencyCode] = useState<CurrencyCode>(DEFAULT_CURRENCY);

  useEffect(() => {
    try {
      const manualFlag =
        readCookie(CURRENCY_MANUAL_COOKIE_NAME) ||
        window.localStorage.getItem(CURRENCY_MANUAL_COOKIE_NAME);
      const savedLocal = window.localStorage.getItem(CURRENCY_COOKIE_NAME);
      const cookieCurrency = readCookie(CURRENCY_COOKIE_NAME);

      if (manualFlag && isSupportedCurrency(savedLocal || cookieCurrency)) {
        const chosen = normalizeCurrencyCode(savedLocal || cookieCurrency);
        setCurrencyCode(chosen);
        writeCookie(CURRENCY_COOKIE_NAME, chosen);
        return;
      }

      if (isSupportedCurrency(cookieCurrency)) {
        const fromEdge = normalizeCurrencyCode(cookieCurrency);
        setCurrencyCode(fromEdge);
        window.localStorage.setItem(CURRENCY_COOKIE_NAME, fromEdge);
        return;
      }

      if (isSupportedCurrency(savedLocal)) {
        const fromStorage = normalizeCurrencyCode(savedLocal);
        setCurrencyCode(fromStorage);
        writeCookie(CURRENCY_COOKIE_NAME, fromStorage);
        return;
      }

      const tz =
        typeof Intl !== "undefined"
          ? Intl.DateTimeFormat().resolvedOptions().timeZone
          : "";
      const lang =
        typeof navigator !== "undefined"
          ? navigator.language || navigator.languages?.[0] || ""
          : "";
      const detected = detectCurrencyFromClientEnv(tz, lang);
      setCurrencyCode(detected);
      window.localStorage.setItem(CURRENCY_COOKIE_NAME, detected);
      writeCookie(CURRENCY_COOKIE_NAME, detected);
    } catch {
      // Keep default INR safely if browser blocks cookies/storage
    }
  }, []);

  const setCurrency = useCallback((code: CurrencyCode) => {
    const normalized = normalizeCurrencyCode(code);
    setCurrencyCode(normalized);
    try {
      window.localStorage.setItem(CURRENCY_COOKIE_NAME, normalized);
      window.localStorage.setItem(CURRENCY_MANUAL_COOKIE_NAME, "1");
      writeCookie(CURRENCY_COOKIE_NAME, normalized);
      writeCookie(CURRENCY_MANUAL_COOKIE_NAME, "1");
    } catch {
      // Ignore storage failures
    }
  }, []);

  const value = useMemo<CurrencyContextValue>(() => {
    const cfg = getCurrencyConfig(currencyCode);
    const summary = getLocalizedMonthlySummary(currencyCode);
    return {
      currencyCode,
      currencyConfig: cfg,
      summary,
      setCurrency,
      formatSubunits: (amount, override) =>
        formatSubunits(amount, override || currencyCode),
      localizeText: (text) => localizeInrPriceCopy(text, currencyCode),
    };
  }, [currencyCode, setCurrency]);

  return (
    <CurrencyContext.Provider value={value}>{children}</CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
