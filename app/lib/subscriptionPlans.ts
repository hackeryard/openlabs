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
    tagline: "Keep OpenLabs free & study ad-free with 50 AI/day for ₹19 1st mo",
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
      "100% Ad-Free workspace across all OpenLabs pages",
      "50 AI Lab Tutor questions/day (vs 5/day on Free)",
      "Clean unbranded Practical Lab Journal PDF exports",
      "Full Board Viva Examiner Answer Keys (Classes 6–12)",
    ],
  },
  {
    id: "semester",
    name: "Semester Scholar",
    tagline: "Distraction-free school or college term support",
    priceInr: 199,
    amountPaise: 19900,
    currency: "INR",
    durationDays: 180,
    billingLabel: "/6 months",
    badge: "Most Popular",
    features: [
      "Everything in Monthly Scholar Pass for 180 days",
      "100% ad-free browsing (no AdSense or Adsterra)",
      "Save 32% compared to ₹49/month billing",
      "All 116+ free labs + 17 tracks + Classes 6–12 enhanced",
    ],
  },
  {
    id: "annual",
    name: "Annual Scholar",
    tagline: "Full-year Ad-Free Pro & AI support across every new release",
    priceInr: 349,
    amountPaise: 34900,
    currency: "INR",
    durationDays: 365,
    billingLabel: "/year",
    badge: "Best Value",
    features: [
      "Full 365-day Ad-Free browsing + 50 AI Tutor queries/day",
      "Clean submission-ready Practical Record PDFs",
      "Save 41% compared to ₹49/month billing",
      "Supports keeping all 116+ OpenLabs labs free for everyone",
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
  } | null
): {
  priceInr: number;
  amountPaise: number;
  regularPriceInr: number;
  billingLabel: string;
  isOfferApplied: boolean;
} {
  const offerUsed = hasUsedIntroOffer(user);
  const hasOffer =
    typeof plan.offerPriceInr === "number" &&
    typeof plan.offerAmountPaise === "number" &&
    plan.offerAmountPaise < plan.amountPaise;

  if (!offerUsed && hasOffer) {
    return {
      priceInr: plan.offerPriceInr!,
      amountPaise: plan.offerAmountPaise!,
      regularPriceInr: plan.priceInr,
      billingLabel: plan.offerBillingLabel || plan.billingLabel,
      isOfferApplied: true,
    };
  }
  return {
    priceInr: plan.priceInr,
    amountPaise: plan.amountPaise,
    regularPriceInr: plan.priceInr,
    billingLabel: plan.billingLabel,
    isOfferApplied: false,
  };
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
  | "free_access"
  | "free_trial_active"
  | "free_trial_available"
  | "subscription_required"
  | "unauthenticated";

export interface LabAccessResult {
  allowed: boolean;
  reason: LabAccessReason;
  freeTrialLabId?: string | null;
  freeTrialLabName?: string | null;
}

export function canAccessLab(
  user: {
    role?: string;
    subscription?: UserSubscriptionInfo;
    freeTrial?: UserFreeTrialInfo;
  } | null | undefined,
  labId: string
): LabAccessResult {
  if (!user) {
    return { allowed: false, reason: "unauthenticated" };
  }

  if (user.role === "admin" || user.role === "moderator") {
    return { allowed: true, reason: "admin" };
  }

  if (hasActiveSubscription(user)) {
    return { allowed: true, reason: "subscription" };
  }

  // All 116+ interactive labs are free for signed-in learners
  return { allowed: true, reason: "free_access" };
}

export function formatInrFromPaise(paise: number): string {
  const rupees = Math.round(paise / 100);
  return `₹${rupees.toLocaleString("en-IN")}`;
}
