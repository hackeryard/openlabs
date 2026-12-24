import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";
import PaymentTransaction from "@/app/models/PaymentTransaction";
import { getPlanById } from "@/app/lib/subscriptionPlans";
import { RazorpayConfigError, verifyRazorpaySignature } from "@/app/lib/razorpay";
import {
  activateSubscriptionForOrder,
  recordPaymentLifecycleEvent,
} from "@/app/lib/paymentService";

export async function POST(req: Request) {
  try {
    const session = await verifySession(req, { checkDb: true });
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }

    let body: any = {};
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body" }, { status: 400 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};

    if (
      typeof razorpay_order_id !== "string" ||
      !razorpay_order_id.trim() ||
      typeof razorpay_payment_id !== "string" ||
      !razorpay_payment_id.trim() ||
      typeof razorpay_signature !== "string" ||
      !razorpay_signature.trim()
    ) {
      return NextResponse.json(
        {
          error:
            "Missing required payment verification fields (razorpay_order_id, razorpay_payment_id, razorpay_signature)",
        },
        { status: 400 }
      );
    }

    const orderId = razorpay_order_id.trim();
    const paymentId = razorpay_payment_id.trim();
    const signature = razorpay_signature.trim();

    let isSignatureValid = false;
    try {
      isSignatureValid = verifyRazorpaySignature(orderId, paymentId, signature);
    } catch (err: any) {
      if (err instanceof RazorpayConfigError) {
        return NextResponse.json({ error: err.message }, { status: 401 });
      }
      throw err;
    }

    await connectDB();
    const user = await (User as any).findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!Array.isArray(user.paymentOrders)) {
      user.paymentOrders = [];
    }

    let orderRecord = user.paymentOrders.find((o: any) => o && o.orderId === orderId);
    if (!orderRecord) {
      const txFallback = await (PaymentTransaction as any)
        .findOne({ razorpayOrderId: orderId, userId: session.userId })
        .lean();
      if (txFallback) {
        orderRecord = {
          orderId: txFallback.razorpayOrderId,
          planId: txFallback.planId,
          amountPaise: txFallback.amountPaise,
          currency: txFallback.currency,
          status: txFallback.status,
          receipt: txFallback.receipt,
        };
      }
    }

    if (!isSignatureValid) {
      if (orderRecord && orderRecord.status === "created") {
        await (User as any).updateOne(
          {
            _id: session.userId,
            paymentOrders: { $elemMatch: { orderId, status: { $ne: "paid" } } },
          },
          {
            $set: {
              "paymentOrders.$.status": "failed",
              "paymentOrders.$.paymentId": paymentId,
              "paymentOrders.$.failureReason": "Invalid Razorpay payment signature",
            },
          }
        );
      }

      await recordPaymentLifecycleEvent({
        userId: session.userId,
        orderId,
        paymentId,
        eventType: "signature_mismatch",
        message: "HMAC-SHA256 verification failed: razorpay_signature mismatch",
        source: "verify_api",
        statusIfNotPaid: "failed",
        failureDetails: {
          code: "SIGNATURE_MISMATCH",
          reason: "invalid_signature",
          description: "Invalid payment signature. Payment not verified.",
        },
        logAsError: true,
      });

      return NextResponse.json(
        { error: "Invalid payment signature. Payment not verified." },
        { status: 400 }
      );
    }

    if (!orderRecord) {
      return NextResponse.json(
        { error: "Payment order does not belong to this account" },
        { status: 400 }
      );
    }

    if (orderRecord.status === "paid") {
      return NextResponse.json({
        success: true,
        verified: true,
        alreadyProcessed: true,
        subscription: user.subscription,
      });
    }

    // Resolve plan strictly from the server-recorded order (never trust client-supplied planId)
    const resolvedPlan = getPlanById(orderRecord.planId);
    if (!resolvedPlan) {
      return NextResponse.json(
        { error: "Payment order is missing a valid subscription plan" },
        { status: 400 }
      );
    }

    const validAmounts = new Set<number>([resolvedPlan.amountPaise]);
    if (typeof resolvedPlan.offerAmountPaise === "number") {
      validAmounts.add(resolvedPlan.offerAmountPaise);
    }
    if (!validAmounts.has(Number(orderRecord.amountPaise))) {
      return NextResponse.json(
        { error: "Payment order amount does not match plan pricing" },
        { status: 400 }
      );
    }

    const activation = await activateSubscriptionForOrder({
      userId: session.userId,
      orderId,
      paymentId,
      verifiedVia: "checkout_verify",
      signatureVerified: true,
    });

    if (!activation.success) {
      return NextResponse.json(
        { error: activation.error || "Failed to activate subscription" },
        { status: activation.status || 400 }
      );
    }

    return NextResponse.json({
      success: true,
      verified: true,
      alreadyProcessed: Boolean(activation.alreadyProcessed),
      subscription: activation.subscription,
    });
  } catch (err: any) {
    console.error("Razorpay verify-payment error:", err);
    return NextResponse.json(
      { error: "Failed to verify payment signature" },
      { status: 500 }
    );
  }
}
