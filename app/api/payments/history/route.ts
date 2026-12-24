import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import PaymentTransaction from "@/app/models/PaymentTransaction";
import User from "@/app/models/User";
import { getPlanById } from "@/app/lib/subscriptionPlans";

export async function GET(req: Request) {
  try {
    const session = await verifySession(req);
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }

    await connectDB();

    const txs = await (PaymentTransaction as any)
      .find({ userId: session.userId })
      .sort({ createdAt: -1 })
      .limit(25)
      .select(
        "razorpayOrderId razorpayPaymentId planId planName amountPaise currency receipt status verifiedVia paymentMethod failureCode failureReason failureDescription subscriptionExpiresAt createdAt paidAt refundedAt events"
      )
      .lean();

    const seenOrderIds = new Set<string>(txs.map((t: any) => t.razorpayOrderId));

    // Include any historical orders stored on User.paymentOrders prior to PaymentTransaction
    const userDoc = await (User as any)
      .findById(session.userId)
      .select("paymentOrders")
      .lean();

    const merged = txs.map((t: any) => ({
      orderId: t.razorpayOrderId,
      paymentId: t.razorpayPaymentId || null,
      planId: t.planId,
      planName: t.planName || getPlanById(t.planId)?.name || t.planId,
      amountPaise: t.amountPaise,
      currency: t.currency || "INR",
      receipt: t.receipt || "",
      status: t.status,
      verifiedVia: t.verifiedVia || null,
      paymentMethod: t.paymentMethod || null,
      failureDescription: t.failureDescription || t.failureReason || null,
      subscriptionExpiresAt: t.subscriptionExpiresAt || null,
      createdAt: t.createdAt,
      paidAt: t.paidAt || null,
      refundedAt: t.refundedAt || null,
      lastEvent:
        Array.isArray(t.events) && t.events.length > 0
          ? t.events[t.events.length - 1]
          : null,
    }));

    if (Array.isArray(userDoc?.paymentOrders)) {
      for (const ord of userDoc.paymentOrders.slice().reverse()) {
        if (!ord?.orderId || seenOrderIds.has(ord.orderId)) continue;
        seenOrderIds.add(ord.orderId);
        merged.push({
          orderId: ord.orderId,
          paymentId: ord.paymentId || null,
          planId: ord.planId || "monthly",
          planName: getPlanById(ord.planId)?.name || ord.planId || "Scholar Pass",
          amountPaise: Number(ord.amountPaise || 0),
          currency: ord.currency || "INR",
          receipt: ord.receipt || "",
          status: ord.status || "created",
          verifiedVia: ord.verifiedVia || null,
          paymentMethod: null,
          failureDescription: ord.failureReason || null,
          subscriptionExpiresAt: null,
          createdAt: ord.createdAt,
          paidAt: ord.paidAt || null,
          refundedAt: null,
          lastEvent: null,
        });
      }
    }

    return NextResponse.json({ orders: merged });
  } catch (err) {
    console.error("Failed to load payment history:", err);
    return NextResponse.json(
      { error: "Failed to load payment history" },
      { status: 500 }
    );
  }
}
