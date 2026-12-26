import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";
import PaymentTransaction from "@/app/models/PaymentTransaction";
import { getEffectivePlanPricing, getPlanById } from "@/app/lib/subscriptionPlans";
import { normalizeCurrencyCode } from "@/app/lib/currency";
import { getRazorpayClient, RazorpayConfigError } from "@/app/lib/razorpay";
import {
  reconcileOrderWithRazorpay,
  recordCreateOrderFailure,
  recordOrderCreated,
} from "@/app/lib/paymentService";

export async function POST(req: Request) {
  let logUserId: string | null = null;
  let logPlanId: string | undefined;
  let logAmountPaise = 0;

  try {
    const session = await verifySession(req, { checkDb: true });
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }
    logUserId = session.userId;

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body" }, { status: 400 });
    }

    const { planId, receipt, currency } = body || {};

    if (!planId || typeof planId !== "string") {
      return NextResponse.json(
        { error: "A valid subscription planId is required" },
        { status: 400 }
      );
    }

    const plan = getPlanById(planId.trim());
    if (!plan) {
      return NextResponse.json(
        { error: "Invalid subscription plan selected" },
        { status: 400 }
      );
    }

    const requestedCurrency = normalizeCurrencyCode(
      typeof currency === "string" ? currency : null
    );
    const effectivePricing = getEffectivePlanPricing(
      plan,
      session.user,
      requestedCurrency
    );
    const finalAmountPaise = effectivePricing.amountPaise;
    const finalCurrency = effectivePricing.currency;
    const resolvedPlanId = plan.id;
    logPlanId = resolvedPlanId;
    logAmountPaise = finalAmountPaise;

    if (finalAmountPaise < 100) {
      return NextResponse.json(
        { error: "Minimum order amount is 100 subunits" },
        { status: 400 }
      );
    }

    await connectDB();

    // Prevent double charging: check if a very recent pending order for this plan already captured on Razorpay
    const twentyMinsAgo = new Date(Date.now() - 20 * 60 * 1000);
    const recentPendingTx = await (PaymentTransaction as any)
      .findOne({
        userId: session.userId,
        planId: resolvedPlanId,
        status: { $in: ["created", "attempted"] },
        createdAt: { $gte: twentyMinsAgo },
      })
      .sort({ createdAt: -1 })
      .lean();

    if (recentPendingTx?.razorpayOrderId) {
      try {
        const reconciled = await reconcileOrderWithRazorpay({
          userId: session.userId,
          orderId: recentPendingTx.razorpayOrderId,
          source: "reconcile",
        });
        if (reconciled.recovered) {
          return NextResponse.json({
            already_paid: true,
            verified: true,
            order_id: recentPendingTx.razorpayOrderId,
            amount: recentPendingTx.amountPaise,
            currency: recentPendingTx.currency,
            planId: resolvedPlanId,
            subscription: reconciled.subscription,
            message: reconciled.message,
          });
        }
      } catch {
        // Proceed cleanly to create a fresh order if check fails
      }
    }

    const rawReceipt =
      typeof receipt === "string" && receipt.trim()
        ? receipt.trim()
        : `ol_${session.userId.slice(-8)}_${Date.now().toString(36)}`;
    const finalReceipt = rawReceipt.slice(0, 40);

    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: finalAmountPaise,
      currency: finalCurrency,
      receipt: finalReceipt,
      notes: {
        userId: session.userId,
        userEmail: session.user?.email || "",
        planId: resolvedPlanId || "custom",
      },
    });

    await (User as any).findByIdAndUpdate(session.userId, {
      $push: {
        paymentOrders: {
          $each: [
            {
              orderId: order.id,
              planId: resolvedPlanId,
              amountPaise: Number(order.amount),
              currency: order.currency,
              receipt: order.receipt || finalReceipt,
              status: "created",
              createdAt: new Date(),
            },
          ],
          $slice: -25,
        },
      },
    });

    await recordOrderCreated({
      userId: session.userId,
      userEmail: session.user?.email || "",
      userName: session.user?.name || "",
      orderId: order.id,
      plan,
      amountPaise: Number(order.amount),
      currency: order.currency,
      receipt: order.receipt || finalReceipt,
      introOfferApplied: effectivePricing.isOfferApplied,
    });

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt || finalReceipt,
      planId: resolvedPlanId,
    });
  } catch (err: any) {
    const errMsg =
      err?.error?.description || err?.message || "Failed to create payment order";
    const statusCode =
      err instanceof RazorpayConfigError || err?.statusCode === 401 ? 401 : 500;

    try {
      await connectDB();
      await recordCreateOrderFailure({
        userId: logUserId,
        planId: logPlanId,
        amountPaise: logAmountPaise,
        statusCode: err?.statusCode || statusCode,
        message: errMsg,
        detail: err?.error || null,
      });
    } catch {}

    if (statusCode === 401) {
      return NextResponse.json(
        { error: err?.error?.description || err?.message || "Razorpay authentication failed" },
        { status: 401 }
      );
    }

    console.error("Razorpay create-order error:", err);
    return NextResponse.json(
      { error: err?.error?.description || "Failed to create payment order" },
      { status: 500 }
    );
  }
}
