export type CurrencyCode =
  | "INR"
  | "USD"
  | "EUR"
  | "GBP"
  | "AED"
  | "SGD"
  | "AUD"
  | "CAD"
  | "JPY";

export type PlanTierId = "monthly" | "semester" | "annual";

export interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  label: string;
  flag: string;
  decimals: 0 | 2;
  locale: string;
  plans: {
    monthly: { regularSubunits: number; offerSubunits: number };
    semester: { regularSubunits: number };
    annual: { regularSubunits: number };
  };
}

export const DEFAULT_CURRENCY: CurrencyCode = "INR";
export const INTERNATIONAL_FALLBACK_CURRENCY: CurrencyCode = "USD";
export const CURRENCY_COOKIE_NAME = "ol_currency";
export const CURRENCY_MANUAL_COOKIE_NAME = "ol_currency_manual";

export const SUPPORTED_CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  INR: {
    code: "INR",
    symbol: "₹",
    label: "INR (₹)",
    flag: "🇮🇳",
    decimals: 2,
    locale: "en-IN",
    plans: {
      monthly: { regularSubunits: 4900, offerSubunits: 1900 },
      semester: { regularSubunits: 19900 },
      annual: { regularSubunits: 34900 },
    },
  },
  USD: {
    code: "USD",
    symbol: "$",
    label: "USD ($)",
    flag: "🇺🇸",
    decimals: 2,
    locale: "en-US",
    plans: {
      monthly: { regularSubunits: 299, offerSubunits: 100 },
      semester: { regularSubunits: 999 },
      annual: { regularSubunits: 1499 },
    },
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    label: "EUR (€)",
    flag: "🇪🇺",
    decimals: 2,
    locale: "en-IE",
    plans: {
      monthly: { regularSubunits: 299, offerSubunits: 100 },
      semester: { regularSubunits: 899 },
      annual: { regularSubunits: 1399 },
    },
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    label: "GBP (£)",
    flag: "🇬🇧",
    decimals: 2,
    locale: "en-GB",
    plans: {
      monthly: { regularSubunits: 249, offerSubunits: 100 },
      semester: { regularSubunits: 799 },
      annual: { regularSubunits: 1199 },
    },
  },
  AED: {
    code: "AED",
    symbol: "AED ",
    label: "AED (د.إ)",
    flag: "🇦🇪",
    decimals: 2,
    locale: "en-AE",
    plans: {
      monthly: { regularSubunits: 1000, offerSubunits: 400 },
      semester: { regularSubunits: 3500 },
      annual: { regularSubunits: 5500 },
    },
  },
  SGD: {
    code: "SGD",
    symbol: "S$",
    label: "SGD (S$)",
    flag: "🇸🇬",
    decimals: 2,
    locale: "en-SG",
    plans: {
      monthly: { regularSubunits: 399, offerSubunits: 150 },
      semester: { regularSubunits: 1299 },
      annual: { regularSubunits: 1999 },
    },
  },
  AUD: {
    code: "AUD",
    symbol: "A$",
    label: "AUD (A$)",
    flag: "🇦🇺",
    decimals: 2,
    locale: "en-AU",
    plans: {
      monthly: { regularSubunits: 449, offerSubunits: 150 },
      semester: { regularSubunits: 1499 },
      annual: { regularSubunits: 2299 },
    },
  },
  CAD: {
    code: "CAD",
    symbol: "C$",
    label: "CAD (C$)",
    flag: "🇨🇦",
    decimals: 2,
    locale: "en-CA",
    plans: {
      monthly: { regularSubunits: 399, offerSubunits: 150 },
      semester: { regularSubunits: 1399 },
      annual: { regularSubunits: 1999 },
    },
  },
  JPY: {
    code: "JPY",
    symbol: "¥",
    label: "JPY (¥)",
    flag: "🇯🇵",
    decimals: 0,
    locale: "ja-JP",
    plans: {
      monthly: { regularSubunits: 450, offerSubunits: 150 },
      semester: { regularSubunits: 1500 },
      annual: { regularSubunits: 2200 },
    },
  },
};

export const CURRENCY_LIST: CurrencyConfig[] = [
  SUPPORTED_CURRENCIES.INR,
  SUPPORTED_CURRENCIES.USD,
  SUPPORTED_CURRENCIES.EUR,
  SUPPORTED_CURRENCIES.GBP,
  SUPPORTED_CURRENCIES.AED,
  SUPPORTED_CURRENCIES.SGD,
  SUPPORTED_CURRENCIES.AUD,
  SUPPORTED_CURRENCIES.CAD,
  SUPPORTED_CURRENCIES.JPY,
];

const EUROZONE_COUNTRIES = new Set([
  "DE", "FR", "IT", "ES", "NL", "BE", "AT", "IE", "PT", "FI",
  "GR", "SK", "SI", "EE", "LV", "LT", "LU", "MT", "CY", "HR",
]);

export function isSupportedCurrency(code?: string | null): code is CurrencyCode {
  if (!code || typeof code !== "string") return false;
  return Object.prototype.hasOwnProperty.call(SUPPORTED_CURRENCIES, code.trim().toUpperCase());
}

export function normalizeCurrencyCode(
  code?: string | null,
  fallback: CurrencyCode = DEFAULT_CURRENCY
): CurrencyCode {
  if (!code || typeof code !== "string") return fallback;
  const upper = code.trim().toUpperCase();
  return isSupportedCurrency(upper) ? upper : fallback;
}

export function getCurrencyConfig(code?: string | null): CurrencyConfig {
  return SUPPORTED_CURRENCIES[normalizeCurrencyCode(code)];
}

export function detectCurrencyFromCountry(countryCode?: string | null): CurrencyCode {
  if (!countryCode || typeof countryCode !== "string") return DEFAULT_CURRENCY;
  const cc = countryCode.trim().toUpperCase();
  if (!cc || cc === "XX" || cc === "T1") return DEFAULT_CURRENCY;
  if (cc === "IN") return "INR";
  if (cc === "US") return "USD";
  if (cc === "GB" || cc === "UK") return "GBP";
  if (EUROZONE_COUNTRIES.has(cc)) return "EUR";
  if (cc === "AE") return "AED";
  if (cc === "SG") return "SGD";
  if (cc === "AU") return "AUD";
  if (cc === "CA") return "CAD";
  if (cc === "JP") return "JPY";
  if (cc.length === 2) return INTERNATIONAL_FALLBACK_CURRENCY;
  return DEFAULT_CURRENCY;
}

export function detectCurrencyFromClientEnv(timeZone?: string, locale?: string): CurrencyCode {
  const tz = (timeZone || "").toLowerCase();
  if (tz) {
    if (tz === "asia/kolkata" || tz === "asia/calcutta") return "INR";
    if (tz === "europe/london") return "GBP";
    if (tz === "asia/dubai") return "AED";
    if (tz === "asia/singapore") return "SGD";
    if (tz === "asia/tokyo") return "JPY";
    if (tz.startsWith("australia/")) return "AUD";
    if (
      tz === "america/toronto" ||
      tz === "america/vancouver" ||
      tz === "america/montreal" ||
      tz === "america/edmonton" ||
      tz === "america/winnipeg" ||
      tz === "america/halifax"
    ) {
      return "CAD";
    }
    if (
      tz.startsWith("europe/") &&
      !tz.includes("london") &&
      !tz.includes("moscow") &&
      !tz.includes("zurich")
    ) {
      return "EUR";
    }
    if (tz.startsWith("america/") || tz.startsWith("pacific/honolulu")) {
      return "USD";
    }
  }

  const loc = (locale || "").toUpperCase();
  const regionMatch = loc.match(/[-_]([A-Z]{2})(?:$|[-_])/);
  if (regionMatch?.[1]) {
    return detectCurrencyFromCountry(regionMatch[1]);
  }

  if (tz && !tz.includes("kolkata") && !tz.includes("calcutta")) {
    return INTERNATIONAL_FALLBACK_CURRENCY;
  }
  return DEFAULT_CURRENCY;
}

/**
 * Formats an integer amount in Razorpay minor units (e.g., 1900 paise -> "₹19",
 * 299 USD cents -> "$2.99", 150 JPY -> "¥150").
 */
export function formatSubunits(
  amountSubunits: number,
  currencyCode?: string | null
): string {
  const cfg = getCurrencyConfig(currencyCode);
  const safeSubunits = Number.isFinite(amountSubunits) ? Math.max(0, amountSubunits) : 0;
  const divisor = cfg.decimals === 0 ? 1 : 100;
  const major = safeSubunits / divisor;
  const isWhole = Math.abs(major - Math.round(major)) < 1e-6;

  const formattedNumber = major.toLocaleString(cfg.locale, {
    minimumFractionDigits: cfg.decimals === 0 || isWhole ? 0 : 2,
    maximumFractionDigits: cfg.decimals === 0 ? 0 : 2,
  });

  return `${cfg.symbol}${formattedNumber}`;
}

export function getPlanSubunitsForCurrency(
  planId: PlanTierId,
  currencyCode?: string | null
): {
  currency: CurrencyCode;
  regularSubunits: number;
  offerSubunits?: number;
} {
  const cfg = getCurrencyConfig(currencyCode);
  if (planId === "monthly") {
    return {
      currency: cfg.code,
      regularSubunits: cfg.plans.monthly.regularSubunits,
      offerSubunits: cfg.plans.monthly.offerSubunits,
    };
  }
  return {
    currency: cfg.code,
    regularSubunits: cfg.plans[planId].regularSubunits,
  };
}

export function getValidSubunitsForPlan(
  planId: string,
  currencyCode?: string | null
): number[] {
  if (planId !== "monthly" && planId !== "semester" && planId !== "annual") {
    return [];
  }
  const tier = getPlanSubunitsForCurrency(planId, currencyCode);
  return typeof tier.offerSubunits === "number"
    ? [tier.regularSubunits, tier.offerSubunits]
    : [tier.regularSubunits];
}

export function getLocalizedMonthlySummary(currencyCode?: string | null): {
  zero: string;
  intro: string;
  monthly: string;
  semester: string;
  semesterPerMonth: string;
  annual: string;
  annualPerMonth: string;
  introSavePercent: number;
  semesterSavePercent: number;
  annualSavePercent: number;
} {
  const cfg = getCurrencyConfig(currencyCode);
  const mIntro = cfg.plans.monthly.offerSubunits;
  const mReg = cfg.plans.monthly.regularSubunits;
  const sem = cfg.plans.semester.regularSubunits;
  const ann = cfg.plans.annual.regularSubunits;

  return {
    zero: formatSubunits(0, cfg.code),
    intro: formatSubunits(mIntro, cfg.code),
    monthly: formatSubunits(mReg, cfg.code),
    semester: formatSubunits(sem, cfg.code),
    semesterPerMonth: formatSubunits(Math.round(sem / 6), cfg.code),
    annual: formatSubunits(ann, cfg.code),
    annualPerMonth: formatSubunits(Math.round(ann / 12), cfg.code),
    introSavePercent: Math.round(((mReg - mIntro) / mReg) * 100),
    semesterSavePercent: Math.round(((mReg * 6 - sem) / (mReg * 6)) * 100),
    annualSavePercent: Math.round(((mReg * 12 - ann) / (mReg * 12)) * 100),
  };
}

/**
 * Replaces canonical INR price tokens in UI copy (comparison tables, FAQs, policy notes)
 * with the visitor's selected currency values while keeping SSR text intact for INR/SEO.
 */
export function localizeInrPriceCopy(text: string, currencyCode?: string | null): string {
  const code = normalizeCurrencyCode(currencyCode);
  if (!text || code === "INR") return text;

  const summary = getLocalizedMonthlySummary(code);
  return text
    .replace(/Price\s*\(INR\)/g, `Price (${code})`)
    .replace(/~₹33/g, `~${summary.semesterPerMonth}`)
    .replace(/~₹29/g, `~${summary.annualPerMonth}`)
    .replace(/₹349/g, summary.annual)
    .replace(/₹199/g, summary.semester)
    .replace(/₹49/g, summary.monthly)
    .replace(/₹19/g, summary.intro)
    .replace(/₹0/g, summary.zero);
}
