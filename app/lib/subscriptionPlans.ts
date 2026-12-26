import {
  CurrencyCode,
  DEFAULT_CURRENCY,
  formatSubunits,
  getCurrencyConfig,
  getPlanSubunitsForCurrency,
  getValidSubunitsForPlan,
  normalizeCurrencyCode,
} from "./currency";

export type PlanId = "monthly" | "semester" | "annual";

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  tagline: string;
  /** Standard recurring/renewal price in INR */
  priceInr: number;
  /** Standard price in paise */
  amountPaise: number;
  /** Optional one-time introductory offer price in INR (Monthly plan only) */
  offerPriceInr?: number;
  /** Optional one-time introductory offer price in paise */
  offerAmountPaise?: number;
  currency: "INR";
  durationDays: number;
  billingLabel: string;
  offerBillingLabel?: string;
  badge?: string;
  features: string[];
}

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "monthly",
    name: "Monthly Scholar Pass",
    tagline: "Unlimited daily labs, 0 ads & 50 AI/day — ₹19 for your 1st month",
    priceInr: 49,
    amountPaise: 4900,
    offerPriceInr: 19,
    offerAmountPaise: 1900,
    currency: "INR",
    durationDays: 30,
    billingLabel: "/month",
    offerBillingLabel: "/1st month",
    badge: "₹19 Intro Offer",
    features: [
      "Unlimited access to all 116+ interactive labs every day",
      "100% Ad-Free workspace across all OpenLabs pages",
      "50 AI Lab Tutor questions/day (vs 5/day on Free)",
      "Clean unbranded Practical PDFs & Board Viva Examiner Keys",
    ],
  },
  {
    id: "semester",
    name: "Semester Scholar",
    tagline: "Unlimited labs & distraction-free school/college term prep",
    priceInr: 199,
    amountPaise: 19900,
    currency: "INR",
    durationDays: 180,
    billingLabel: "/6 months",
    badge: "Most Popular",
    features: [
      "Unlimited daily access to all 116+ labs for 180 days",
      "100% ad-free browsing (no AdSense or Adsterra)",
      "Save 32% compared to ₹49/month billing",
      "50 AI Tutor queries/day + Clean PDFs + all Classes 6–12 keys",
    ],
  },
  {
    id: "annual",
    name: "Annual Scholar",
    tagline: "Full-year Unlimited Labs, Ad-Free Pro & AI support",
    priceInr: 349,
    amountPaise: 34900,
    currency: "INR",
    durationDays: 365,
    billingLabel: "/year",
    badge: "Best Value",
    features: [
      "Full 365-day unlimited access to all 116+ labs + new releases",
      "100% Ad-Free browsing + 50 AI Lab Tutor queries/day",
      "Clean submission-ready Practical Record PDFs",
      "Save 41% compared to ₹49/month billing",
    ],
  },
];

export function getPlanById(planId?: string | null): SubscriptionPlan | undefined {
  if (!planId) return undefined;
  return SUBSCRIPTION_PLANS.find((plan) => plan.id === planId);
}

export interface UserSubscriptionInfo {
  status?: "none" | "active" | "expired" | "cancelled";
  planId?: string | null;
  planName?: string | null;
  amountPaise?: number;
  currency?: string;
  startedAt?: string | Date | null;
  expiresAt?: string | Date | null;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  introOfferUsed?: boolean;
}

export interface UserFreeTrialInfo {
  used?: boolean;
  labId?: string | null;
  labName?: string | null;
  claimedAt?: string | Date | null;
}

export interface UserDailyTrialPasses {
  date?: string | null;
  labIds?: string[];
}

export const DAILY_TRIAL_CARD_LIMIT = 2;

/**
 * Curated always-free flagship labs (2 per discipline = 10 starter labs)
 * that never consume a user's daily trial cards.
 */
export const FREE_STARTER_LAB_IDS = [
  "physics/ohmslaw",
  "physics/projectilemotion",
  "chemistry/periodictable",
  "chemistry/titration",
  "biology/cell/animal",
  "biology/genetics/monohybrid",
  "mathematics/functiongrapher",
  "mathematics/calculus",
  "computer-science/dsa/sorting/bubble-sort",
  "computer-science/logic-gates/and-gate",
] as const;

const FREE_STARTER_SET = new Set<string>(FREE_STARTER_LAB_IDS);

export function normalizeLabId(labId: string): string {
  return (labId || "")
    .split("?")[0]
    .split("#")[0]
    .trim()
    .replace(/^\/+/, "")
    .replace(/\/+$/, "")
    .toLowerCase();
}

export function isFreeStarterLab(labId: string): boolean {
  const clean = normalizeLabId(labId);
  if (!clean) return false;
  if (FREE_STARTER_SET.has(clean)) return true;
  for (const starter of FREE_STARTER_LAB_IDS) {
    if (clean.startsWith(`${starter}/`)) return true;
  }
  return false;
}

/**
 * Returns today's calendar date string (YYYY-MM-DD) in IST (UTC+05:30).
 */
export function getTrialDayKey(now: Date = new Date()): string {
  const istMs = now.getTime() + 330 * 60 * 1000;
  return new Date(istMs).toISOString().slice(0, 10);
}

/**
 * Computes today's daily trial card usage. Unused cards from previous days
 * strictly do NOT roll over — each day starts with a flat cap of 2 cards.
 */
export function getDailyTrialCardState(
  user:
    | {
        dailyTrialPasses?: UserDailyTrialPasses | null;
      }
    | null
    | undefined,
  now: Date = new Date()
): {
  todayKey: string;
  usedLabIds: string[];
  usedCount: number;
  remainingCards: number;
  limit: number;
} {
  const todayKey = getTrialDayKey(now);
  const passes = user?.dailyTrialPasses;

  if (!passes || passes.date !== todayKey || !Array.isArray(passes.labIds)) {
    return {
      todayKey,
      usedLabIds: [],
      usedCount: 0,
      remainingCards: DAILY_TRIAL_CARD_LIMIT,
      limit: DAILY_TRIAL_CARD_LIMIT,
    };
  }

  const seen = new Set<string>();
  const usedLabIds: string[] = [];
  for (const raw of passes.labIds) {
    const clean = normalizeLabId(String(raw || ""));
    if (clean && !seen.has(clean)) {
      seen.add(clean);
      usedLabIds.push(clean);
    }
  }

  const usedCount = usedLabIds.length;
  const remainingCards = Math.max(0, DAILY_TRIAL_CARD_LIMIT - usedCount);

  return {
    todayKey,
    usedLabIds,
    usedCount,
    remainingCards,
    limit: DAILY_TRIAL_CARD_LIMIT,
  };
}

function matchesUnlockedLab(unlockedIds: string[], targetLabId: string): boolean {
  const cleanTarget = normalizeLabId(targetLabId);
  if (!cleanTarget) return false;
  return unlockedIds.some(
    (id) => cleanTarget === id || cleanTarget.startsWith(`${id}/`)
  );
}

export function hasUsedIntroOffer(
  user:
    | {
        subscription?: UserSubscriptionInfo;
        paymentOrders?: Array<{ status?: string }>;
      }
    | null
    | undefined
): boolean {
  if (!user) return false;
  if (user.subscription?.introOfferUsed) return true;
  if (user.subscription?.razorpayPaymentId) return true;
  if (Array.isArray(user.paymentOrders) && user.paymentOrders.some((o) => o?.status === "paid")) {
    return true;
  }
  return false;
}

export function getEffectivePlanPricing(
  plan: SubscriptionPlan,
  user?: {
    subscription?: UserSubscriptionInfo;
    paymentOrders?: Array<{ status?: string }>;
  } | null,
  currencyCode: string = DEFAULT_CURRENCY
): {
  currency: CurrencyCode;
  priceInr: number;
  amountPaise: number;
  regularPriceInr: number;
  regularAmountPaise: number;
  formattedPrice: string;
  formattedRegularPrice: string;
  effectiveMonthlyFormatted: string;
  billingLabel: string;
  isOfferApplied: boolean;
} {
  const cfg = getCurrencyConfig(currencyCode);
  const localized = getPlanSubunitsForCurrency(plan.id, cfg.code);
  const divisor = cfg.decimals === 0 ? 1 : 100;

  const offerUsed = hasUsedIntroOffer(user);
  const hasOffer =
    typeof localized.offerSubunits === "number" &&
    localized.offerSubunits < localized.regularSubunits;

  const activeSubunits = !offerUsed && hasOffer ? localized.offerSubunits! : localized.regularSubunits;
  const regularSubunits = localized.regularSubunits;
  const months = Math.max(1, Math.round(plan.durationDays / 30));

  return {
    currency: cfg.code,
    priceInr: activeSubunits / divisor,
    amountPaise: activeSubunits,
    regularPriceInr: regularSubunits / divisor,
    regularAmountPaise: regularSubunits,
    formattedPrice: formatSubunits(activeSubunits, cfg.code),
    formattedRegularPrice: formatSubunits(regularSubunits, cfg.code),
    effectiveMonthlyFormatted: formatSubunits(Math.round(activeSubunits / months), cfg.code),
    billingLabel: !offerUsed && hasOffer ? plan.offerBillingLabel || plan.billingLabel : plan.billingLabel,
    isOfferApplied: !offerUsed && hasOffer,
  };
}

export function getValidPlanSubunitAmounts(
  plan: SubscriptionPlan,
  currencyCode?: string | null
): number[] {
  const normalized = normalizeCurrencyCode(currencyCode);
  const subunits = getValidSubunitsForPlan(plan.id, normalized);
  if (subunits.length > 0) return subunits;
  const fallback = [plan.amountPaise];
  if (typeof plan.offerAmountPaise === "number") {
    fallback.push(plan.offerAmountPaise);
  }
  return fallback;
}

export function hasActiveSubscription(user: { subscription?: UserSubscriptionInfo } | null | undefined): boolean {
  if (!user?.subscription) return false;
  if (user.subscription.status !== "active") return false;
  if (!user.subscription.expiresAt) return false;
  const expiresAtMs = new Date(user.subscription.expiresAt).getTime();
  return Number.isFinite(expiresAtMs) && expiresAtMs > Date.now();
}

export function hasFreeTrialRemaining(user: { freeTrial?: UserFreeTrialInfo } | null | undefined): boolean {
  return !user?.freeTrial?.used;
}

/**
 * Normalizes a `/labs/...` pathname into a canonical lab identifier (e.g. `physics/ohmslaw`).
 */
export function extractLabIdFromPathname(pathname: string): string {
  const clean = (pathname || "").split("?")[0].split("#")[0].replace(/\/+$/, "");
  if (clean.startsWith("/labs/")) {
    return clean.slice("/labs/".length);
  }
  return clean.replace(/^\/+/, "");
}

export type LabAccessReason =
  | "admin"
  | "subscription"
  | "free_starter"
  | "daily_card_active"
  | "daily_card_available"
  | "subscription_required"
  | "unauthenticated";

export interface LabAccessResult {
  allowed: boolean;
  reason: LabAccessReason;
  dailyCardsRemaining: number;
  dailyCardsLimit: number;
  unlockedTodayLabIds: string[];
}

export function canAccessLab(
  user: {
    role?: string;
    subscription?: UserSubscriptionInfo;
    freeTrial?: UserFreeTrialInfo;
    dailyTrialPasses?: UserDailyTrialPasses | null;
  } | null | undefined,
  labId: string,
  now: Date = new Date()
): LabAccessResult {
  if (!user) {
    return {
      allowed: false,
      reason: "unauthenticated",
      dailyCardsRemaining: 0,
      dailyCardsLimit: DAILY_TRIAL_CARD_LIMIT,
      unlockedTodayLabIds: [],
    };
  }

  if (user.role === "admin" || user.role === "moderator") {
    return {
      allowed: true,
      reason: "admin",
      dailyCardsRemaining: DAILY_TRIAL_CARD_LIMIT,
      dailyCardsLimit: DAILY_TRIAL_CARD_LIMIT,
      unlockedTodayLabIds: [],
    };
  }

  if (hasActiveSubscription(user)) {
    return {
      allowed: true,
      reason: "subscription",
      dailyCardsRemaining: DAILY_TRIAL_CARD_LIMIT,
      dailyCardsLimit: DAILY_TRIAL_CARD_LIMIT,
      unlockedTodayLabIds: [],
    };
  }

  const cardState = getDailyTrialCardState(user, now);

  if (isFreeStarterLab(labId)) {
    return {
      allowed: true,
      reason: "free_starter",
      dailyCardsRemaining: cardState.remainingCards,
      dailyCardsLimit: cardState.limit,
      unlockedTodayLabIds: cardState.usedLabIds,
    };
  }

  if (matchesUnlockedLab(cardState.usedLabIds, labId)) {
    return {
      allowed: true,
      reason: "daily_card_active",
      dailyCardsRemaining: cardState.remainingCards,
      dailyCardsLimit: cardState.limit,
      unlockedTodayLabIds: cardState.usedLabIds,
    };
  }

  if (cardState.remainingCards > 0) {
    return {
      allowed: false,
      reason: "daily_card_available",
      dailyCardsRemaining: cardState.remainingCards,
      dailyCardsLimit: cardState.limit,
      unlockedTodayLabIds: cardState.usedLabIds,
    };
  }

  return {
    allowed: false,
    reason: "subscription_required",
    dailyCardsRemaining: 0,
    dailyCardsLimit: cardState.limit,
    unlockedTodayLabIds: cardState.usedLabIds,
  };
}

export function formatInrFromPaise(paise: number): string {
  const rupees = Math.round(paise / 100);
  return `₹${rupees.toLocaleString("en-IN")}`;
}
