import AnalyticsEvent from "@/app/models/AnalyticsEvent";
import ErrorLog from "@/app/models/ErrorLog";
import PaymentTransaction from "@/app/models/PaymentTransaction";
import User from "@/app/models/User";
import { getRazorpayClient } from "@/app/lib/razorpay";
import { getPlanById, SubscriptionPlan } from "@/app/lib/subscriptionPlans";

export type PaymentVerificationSource =
  | "checkout_verify"
  | "reconcile"
  | "webhook"
  | "admin_override";

export interface FailureDetails {
  code?: string | null;
  reason?: string | null;
  description?: string | null;
  step?: string | null;
  source?: string | null;
}

async function safeRecordAnalytics(
  eventName: string,
  userId: string,
  orderId: string,
  properties: Record<string, any> = {},
  value: number | null = null
) {
  try {
    await (AnalyticsEvent as any).create({
      eventName,
      category: "billing",
      visitorId: "server",
      sessionId: orderId || "payment_session",
      userId: userId || null,
      pathname: "/pricing",
      properties,
      value,
    });
  } catch {
    // Telemetry errors must never break checkout or verification
  }
}

async function safeRecordError(
  message: string,
  userId: string | null,
  stackDetail?: string
) {
  try {
    const cleanMsg = String(message || "Payment error").trim().slice(0, 1000);
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const existing = await (ErrorLog as any).findOne({
      message: cleanMsg,
      pathname: "/pricing",
      lastOccurredAt: { $gte: twentyFourHoursAgo },
    });
    if (existing) {
      existing.occurrences = (existing.occurrences || 1) + 1;
      existing.lastOccurredAt = new Date();
      if (userId && !existing.userId) existing.userId = userId;
      await existing.save();
      return;
    }

    await (ErrorLog as any).create({
      message: cleanMsg,
      stack: stackDetail ? String(stackDetail).slice(0, 5000) : "",
      errorType: "api",
      pathname: "/pricing",
      userId: userId || null,
      status: "new",
      occurrences: 1,
      lastOccurredAt: new Date(),
    });
  } catch {
    // Error logging must never interrupt payment recovery
  }
}

/**
 * Records a newly created Razorpay order in both PaymentTransaction (full audit ledger)
 * and AnalyticsEvent telemetry.
 */
export async function recordOrderCreated(params: {
  userId: string;
  userEmail?: string;
  userName?: string;
  orderId: string;
  plan: SubscriptionPlan;
  amountPaise: number;
  currency: string;
  receipt: string;
  introOfferApplied?: boolean;
}) {
  const {
    userId,
    userEmail = "",
    userName = "",
    orderId,
    plan,
    amountPaise,
    currency,
    receipt,
    introOfferApplied = false,
  } = params;

  try {
    await (PaymentTransaction as any).findOneAndUpdate(
      { razorpayOrderId: orderId },
      {
        $setOnInsert: {
          razorpayOrderId: orderId,
          userId,
          userEmail,
          userName,
          planId: plan.id,
          planName: plan.name,
          amountPaise,
          currency,
          receipt,
          status: "created",
        },
        $push: {
          events: {
            $each: [
              {
                type: "order_created",
                message: `Order created for ${plan.name} (₹${Math.round(amountPaise / 100)})`,
                source: "server",
                metadata: { planId: plan.id, amountPaise, currency, introOfferApplied },
                timestamp: new Date(),
              },
            ],
            $slice: -50,
          },
        },
      },
      { upsert: true, new: true }
    );
  } catch (err) {
    console.error("Failed to upsert PaymentTransaction on order create:", err);
  }

  await safeRecordAnalytics(
    "payment_order_created",
    userId,
    orderId,
    { orderId, planId: plan.id, currency, introOfferApplied },
    Math.round(amountPaise / 100)
  );
}

/**
 * Logs pre-order Razorpay gateway errors (e.g. Access Denied / Auth failure / upstream 5xx)
 * to both ErrorLog and AnalyticsEvent before a razorpayOrderId exists.
 */
export async function recordCreateOrderFailure(params: {
  userId?: string | null;
  planId?: string;
  amountPaise?: number;
  statusCode?: number;
  message: string;
  detail?: any;
}) {
  const {
    userId = null,
    planId = "unknown",
    amountPaise = 0,
    statusCode = 500,
    message,
    detail = null,
  } = params;

  await safeRecordAnalytics(
    "payment_create_order_failed",
    userId || "unknown",
    "pre_order",
    { planId, amountPaise, statusCode, message },
    amountPaise ? Math.round(amountPaise / 100) : null
  );

  await safeRecordError(
    `[Razorpay create-order HTTP ${statusCode}] plan=${planId}: ${message}`,
    userId,
    detail ? JSON.stringify(detail) : undefined
  );
}

/**
 * Appends a payment lifecycle event (modal opened, dismissed, failure, verify error, webhook)
 * without ever downgrading an already "paid" or "refunded" transaction.
 */
export async function recordPaymentLifecycleEvent(params: {
  userId?: string | null;
  orderId: string;
  paymentId?: string | null;
  eventType: string;
  message: string;
  source?: string;
  code?: string | null;
  statusIfNotPaid?: "attempted" | "failed" | "cancelled";
  failureDetails?: FailureDetails;
  metadata?: Record<string, any>;
  logAsError?: boolean;
}) {
  const {
    userId = null,
    orderId,
    paymentId = null,
    eventType,
    message,
    source = "client",
    code = null,
    statusIfNotPaid,
    failureDetails,
    metadata = null,
    logAsError = false,
  } = params;

  if (!orderId) return;

  try {
    const query: any = { razorpayOrderId: orderId };
    if (userId) query.userId = userId;

    const tx = await (PaymentTransaction as any).findOne(query);
    if (tx) {
      tx.events.push({
        type: eventType,
        message: message.slice(0, 500),
        source,
        code: code || failureDetails?.code || null,
        metadata,
        timestamp: new Date(),
      });
      if (tx.events.length > 50) {
        tx.events = tx.events.slice(-50);
      }

      if (paymentId && !tx.razorpayPaymentId) {
        tx.razorpayPaymentId = paymentId;
      }

      if (tx.status !== "paid" && tx.status !== "refunded") {
        if (statusIfNotPaid) {
          tx.status = statusIfNotPaid;
        }
        if (failureDetails) {
          tx.failureCode = failureDetails.code || tx.failureCode;
          tx.failureReason = failureDetails.reason || tx.failureReason;
          tx.failureDescription = failureDetails.description || tx.failureDescription;
          tx.failureStep = failureDetails.step || tx.failureStep;
          tx.failureSource = failureDetails.source || tx.failureSource;
        }
      }

      tx.lastCheckedAt = new Date();
      await tx.save();

      if (statusIfNotPaid === "failed" && userId) {
        await (User as any).updateOne(
          {
            _id: userId,
            paymentOrders: { $elemMatch: { orderId, status: { $ne: "paid" } } },
          },
          {
            $set: {
              "paymentOrders.$.status": "failed",
              ...(paymentId ? { "paymentOrders.$.paymentId": paymentId } : {}),
              ...(failureDetails?.description || message
                ? { "paymentOrders.$.failureReason": (failureDetails?.description || message).slice(0, 240) }
                : {}),
            },
          }
        );
      }
    }
  } catch (err) {
    console.error("Failed to record payment lifecycle event:", err);
  }

  if (userId) {
    await safeRecordAnalytics(`payment_${eventType}`, userId, orderId, {
      orderId,
      paymentId,
      code,
      ...(metadata || {}),
    });
  }

  if (logAsError) {
    await safeRecordError(
      `[Razorpay ${eventType}] order=${orderId} ${message}`,
      userId,
      metadata ? JSON.stringify(metadata) : undefined
    );
  }
}

/**
 * Validates plan pricing and atomically activates the user's Scholar Pass for a verified order.
 * Prevents duplicate day-grants even when checkout callback, reconcile, and webhook run concurrently.
 */
export async function activateSubscriptionForOrder(params: {
  userId: string;
  orderId: string;
  paymentId: string;
  verifiedVia: PaymentVerificationSource;
  signatureVerified: boolean;
  paymentMethod?: string | null;
}): Promise<{
  success: boolean;
  alreadyProcessed?: boolean;
  subscription?: any;
  error?: string;
  status?: number;
}> {
  const { userId, orderId, paymentId, verifiedVia, signatureVerified, paymentMethod = null } =
    params;

  const user = await (User as any).findById(userId).select("-password");
  if (!user) {
    return { success: false, error: "User not found", status: 404 };
  }

  const orderList = Array.isArray(user.paymentOrders) ? user.paymentOrders : [];
  const orderRecord = orderList.find((o: any) => o && o.orderId === orderId);
  const txRecord = await (PaymentTransaction as any).findOne({
    razorpayOrderId: orderId,
    userId,
  });

  if (!orderRecord && !txRecord) {
    return {
      success: false,
      error: "Payment order does not belong to this account",
      status: 400,
    };
  }

  if (orderRecord?.status === "paid" || txRecord?.status === "paid") {
    return {
      success: true,
      alreadyProcessed: true,
      subscription: user.subscription,
    };
  }

  const planId = orderRecord?.planId || txRecord?.planId;
  const amountPaise = Number(orderRecord?.amountPaise ?? txRecord?.amountPaise ?? 0);
  const currency = orderRecord?.currency || txRecord?.currency || "INR";

  const resolvedPlan = getPlanById(planId);
  if (!resolvedPlan) {
    return {
      success: false,
      error: "Payment order is missing a valid subscription plan",
      status: 400,
    };
  }

  const validAmounts = new Set<number>([resolvedPlan.amountPaise]);
  if (typeof resolvedPlan.offerAmountPaise === "number") {
    validAmounts.add(resolvedPlan.offerAmountPaise);
  }
  if (!validAmounts.has(amountPaise)) {
    return {
      success: false,
      error: "Payment order amount does not match plan pricing",
      status: 400,
    };
  }

  const now = new Date();

  // Atomically claim the payment order first to stop concurrent double-activation races
  if (orderRecord) {
    const claimed = await (User as any).findOneAndUpdate(
      {
        _id: userId,
        paymentOrders: { $elemMatch: { orderId, status: { $ne: "paid" } } },
      },
      {
        $set: {
          "paymentOrders.$.status": "paid",
          "paymentOrders.$.paymentId": paymentId,
          "paymentOrders.$.paidAt": now,
          "paymentOrders.$.verifiedVia": verifiedVia,
          "paymentOrders.$.failureReason": null,
        },
      },
      { new: true }
    );

    if (!claimed) {
      const latest = await (User as any).findById(userId).select("subscription").lean();
      return {
        success: true,
        alreadyProcessed: true,
        subscription: latest?.subscription,
      };
    }
  } else {
    // Legacy order outside 25-slice: atomically claim PaymentTransaction
    const claimedTx = await (PaymentTransaction as any).findOneAndUpdate(
      { razorpayOrderId: orderId, userId, status: { $ne: "paid" } },
      { $set: { status: "paid", paidAt: now, verifiedVia } },
      { new: true }
    );
    if (!claimedTx) {
      const latest = await (User as any).findById(userId).select("subscription").lean();
      return {
        success: true,
        alreadyProcessed: true,
        subscription: latest?.subscription,
      };
    }
  }

  const currentExpiry =
    user.subscription?.status === "active" && user.subscription?.expiresAt
      ? new Date(user.subscription.expiresAt)
      : null;
  const baseDate =
    currentExpiry && currentExpiry.getTime() > now.getTime() ? currentExpiry : now;
  const expiresAt = new Date(
    baseDate.getTime() + resolvedPlan.durationDays * 24 * 60 * 60 * 1000
  );

  const newSubscription = {
    status: "active",
    planId: resolvedPlan.id,
    planName: resolvedPlan.name,
    amountPaise,
    currency: currency || "INR",
    startedAt: now,
    expiresAt,
    razorpayOrderId: orderId,
    razorpayPaymentId: paymentId,
    introOfferUsed: true,
  };

  await (User as any).updateOne(
    { _id: userId },
    { $set: { subscription: newSubscription } }
  );

  await (PaymentTransaction as any).findOneAndUpdate(
    { razorpayOrderId: orderId },
    {
      $setOnInsert: {
        razorpayOrderId: orderId,
        userId,
        userEmail: user.email || "",
        userName: user.name || "",
        planId: resolvedPlan.id,
        planName: resolvedPlan.name,
        amountPaise,
        currency: currency || "INR",
        receipt: orderRecord?.receipt || "",
      },
      $set: {
        razorpayPaymentId: paymentId,
        status: "paid",
        verifiedVia,
        signatureVerified,
        paymentMethod,
        subscriptionStartedAt: now,
        subscriptionExpiresAt: expiresAt,
        paidAt: now,
        lastCheckedAt: now,
      },
      $push: {
        events: {
          $each: [
            {
              type: "paid_verified",
              message: `Activated ${resolvedPlan.name} via ${verifiedVia}`,
              source: verifiedVia,
              metadata: { paymentId, paymentMethod, expiresAt },
              timestamp: now,
            },
          ],
          $slice: -50,
        },
      },
    },
    { upsert: true }
  );

  await safeRecordAnalytics(
    "payment_verified",
    userId,
    orderId,
    {
      orderId,
      paymentId,
      planId: resolvedPlan.id,
      verifiedVia,
      paymentMethod,
    },
    Math.round(amountPaise / 100)
  );

  return {
    success: true,
    alreadyProcessed: false,
    subscription: newSubscription,
  };
}

/**
 * Reconciles a pending or failed order directly against Razorpay's API so no student
 * loses money if their browser closed, refreshed, or dropped connectivity after paying.
 */
export async function reconcileOrderWithRazorpay(params: {
  userId: string;
  orderId: string;
  source?: "reconcile" | "webhook";
}): Promise<{
  recovered: boolean;
  status: string;
  paymentId?: string | null;
  subscription?: any;
  failureDescription?: string | null;
  message: string;
}> {
  const { userId, orderId, source = "reconcile" } = params;

  const user = await (User as any).findById(userId).select("-password").lean();
  if (!user) {
    return { recovered: false, status: "error", message: "User not found" };
  }

  const orderRecord = Array.isArray(user.paymentOrders)
    ? user.paymentOrders.find((o: any) => o && o.orderId === orderId)
    : null;
  const txRecord = await (PaymentTransaction as any)
    .findOne({ razorpayOrderId: orderId, userId })
    .lean();

  if (!orderRecord && !txRecord) {
    return {
      recovered: false,
      status: "not_found",
      message: "Order does not belong to this account",
    };
  }

  if (orderRecord?.status === "paid" || txRecord?.status === "paid") {
    return {
      recovered: true,
      status: "paid",
      paymentId: orderRecord?.paymentId || txRecord?.razorpayPaymentId || null,
      subscription: user.subscription,
      message: "Order is already verified and active on your account.",
    };
  }

  const expectedAmountPaise = Number(orderRecord?.amountPaise ?? txRecord?.amountPaise ?? 0);
  const expectedCurrency = orderRecord?.currency || txRecord?.currency || "INR";

  const razorpay = getRazorpayClient();

  let paymentsItems: any[] = [];
  let rzpOrder: any = null;
  try {
    const paymentsRes: any = await razorpay.orders.fetchPayments(orderId);
    paymentsItems = Array.isArray(paymentsRes?.items) ? paymentsRes.items : [];
  } catch (err) {
    console.warn("fetchPayments warning for order", orderId, err);
  }

  try {
    rzpOrder = await razorpay.orders.fetch(orderId);
  } catch (err) {
    console.warn("orders.fetch warning for order", orderId, err);
  }

  // 1. Check for captured payment matching exact expected amount & currency
  let matchingPaid = paymentsItems.find(
    (p: any) =>
      p?.status === "captured" &&
      Number(p.amount) === expectedAmountPaise &&
      String(p.currency || "INR").toUpperCase() === expectedCurrency.toUpperCase()
  );

  // 2. If only authorized payment exists (rare capture delay), attempt server-side capture
  if (!matchingPaid) {
    const authorizedPayment = paymentsItems.find(
      (p: any) =>
        p?.status === "authorized" &&
        Number(p.amount) === expectedAmountPaise &&
        String(p.currency || "INR").toUpperCase() === expectedCurrency.toUpperCase()
    );
    if (authorizedPayment?.id) {
      try {
        const captured = await razorpay.payments.capture(
          authorizedPayment.id,
          expectedAmountPaise,
          expectedCurrency
        );
        if (captured && (captured.status === "captured" || Number(captured.amount) === expectedAmountPaise)) {
          matchingPaid = captured;
        }
      } catch (captureErr: any) {
        await recordPaymentLifecycleEvent({
          userId,
          orderId,
          paymentId: authorizedPayment.id,
          eventType: "capture_attempt_failed",
          message: captureErr?.error?.description || captureErr?.message || "Authorized capture retry failed",
          source,
          logAsError: true,
        });
      }
    }
  }

  // 3. Activate if Razorpay confirmed capture (either in payments list or order.status === "paid")
  if (
    matchingPaid ||
    (rzpOrder?.status === "paid" && Number(rzpOrder?.amount_paid) === expectedAmountPaise)
  ) {
    const paymentId = matchingPaid?.id || `rzp_ord_${orderId}`;
    const activation = await activateSubscriptionForOrder({
      userId,
      orderId,
      paymentId,
      verifiedVia: source,
      signatureVerified: false,
      paymentMethod: matchingPaid?.method || null,
    });

    if (activation.success) {
      return {
        recovered: true,
        status: "paid",
        paymentId,
        subscription: activation.subscription,
        message: "Verified captured payment directly with Razorpay and activated your Scholar Pass.",
      };
    }

    return {
      recovered: false,
      status: "error",
      paymentId,
      message: activation.error || "Unable to activate verified order.",
    };
  }

  // 4. If only failed attempts exist on Razorpay, capture exact gateway reason
  const latestFailed = paymentsItems.find((p: any) => p?.status === "failed");
  if (latestFailed) {
    const failureDesc =
      latestFailed.error_description ||
      latestFailed.error_reason ||
      "Payment attempt failed on bank/UPI gateway.";

    await recordPaymentLifecycleEvent({
      userId,
      orderId,
      paymentId: latestFailed.id || null,
      eventType: "reconcile_failed_payment",
      message: failureDesc,
      source,
      code: latestFailed.error_code || null,
      statusIfNotPaid: "failed",
      failureDetails: {
        code: latestFailed.error_code || null,
        reason: latestFailed.error_reason || null,
        description: failureDesc,
        step: latestFailed.error_step || null,
        source: latestFailed.error_source || null,
      },
      metadata: {
        method: latestFailed.method || null,
        rzpOrderStatus: rzpOrder?.status || null,
      },
    });

    return {
      recovered: false,
      status: "failed",
      paymentId: latestFailed.id || null,
      failureDescription: failureDesc,
      message: `No money was captured for this order (${failureDesc}).`,
    };
  }

  await recordPaymentLifecycleEvent({
    userId,
    orderId,
    eventType: "reconcile_checked",
    message: `Checked Razorpay order status: ${rzpOrder?.status || "created"} (no captured payment found)`,
    source,
    metadata: { rzpOrderStatus: rzpOrder?.status || null, attemptsCount: paymentsItems.length },
  });

  return {
    recovered: false,
    status: rzpOrder?.status || orderRecord?.status || "created",
    message: "No completed payment was captured by Razorpay for this order yet.",
  };
}
