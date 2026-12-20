import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";
import { getPlanById } from "@/app/lib/subscriptionPlans";
import { RazorpayConfigError, verifyRazorpaySignature } from "@/app/lib/razorpay";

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

    const orderRecord = user.paymentOrders.find((o: any) => o && o.orderId === orderId);

    if (!isSignatureValid) {
      if (orderRecord && orderRecord.status === "created") {
        orderRecord.status = "failed";
        await user.save();
      }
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

    const durationDays = resolvedPlan.durationDays;
    const now = new Date();
    const currentExpiry =
      user.subscription?.status === "active" && user.subscription?.expiresAt
        ? new Date(user.subscription.expiresAt)
        : null;
    const baseDate =
      currentExpiry && currentExpiry.getTime() > now.getTime() ? currentExpiry : now;
    const expiresAt = new Date(baseDate.getTime() + durationDays * 24 * 60 * 60 * 1000);

    user.subscription = {
      status: "active",
      planId: resolvedPlan.id,
      planName: resolvedPlan.name,
      amountPaise: orderRecord.amountPaise,
      currency: orderRecord.currency || "INR",
      startedAt: now,
      expiresAt,
      razorpayOrderId: orderId,
      razorpayPaymentId: paymentId,
      introOfferUsed: true,
    };

    orderRecord.status = "paid";
    orderRecord.paymentId = paymentId;
    orderRecord.paidAt = now;

    await user.save();

    return NextResponse.json({
      success: true,
      verified: true,
      subscription: user.subscription,
    });
  } catch (err: any) {
    console.error("Razorpay verify-payment error:", err);
    return NextResponse.json(
      { error: "Failed to verify payment signature" },
      { status: 500 }
    );
  }
}
