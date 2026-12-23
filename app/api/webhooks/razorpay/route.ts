import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/mongodb";
import PaymentTransaction from "@/app/models/PaymentTransaction";
import User from "@/app/models/User";
import {
  RazorpayConfigError,
  verifyRazorpayWebhookSignature,
} from "@/app/lib/razorpay";
import {
  activateSubscriptionForOrder,
  recordPaymentLifecycleEvent,
} from "@/app/lib/paymentService";

export async function POST(req: Request) {
  try {
    const signature = req.headers.get("x-razorpay-signature") || "";
    const rawBody = await req.text();

    if (!signature || !rawBody) {
      return NextResponse.json(
        { error: "Missing webhook signature or body" },
        { status: 400 }
      );
    }

    let isValid = false;
    try {
      isValid = verifyRazorpayWebhookSignature(rawBody, signature);
    } catch (err: any) {
      if (err instanceof RazorpayConfigError) {
        return NextResponse.json({ error: err.message }, { status: 401 });
      }
      throw err;
    }

    if (!isValid) {
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
    }

    let payload: any;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Invalid webhook JSON" }, { status: 400 });
    }

    const eventName: string = payload?.event || "";
    const paymentEntity = payload?.payload?.payment?.entity || null;
    const orderEntity = payload?.payload?.order?.entity || null;
    const refundEntity = payload?.payload?.refund?.entity || null;

    const orderId: string | null =
      paymentEntity?.order_id || orderEntity?.id || refundEntity?.payment_id || null;

    await connectDB();

    if (eventName === "payment.captured" || eventName === "order.paid") {
      const rzpOrderId = paymentEntity?.order_id || orderEntity?.id;
      const rzpPaymentId = paymentEntity?.id || `wh_ord_${rzpOrderId}`;
      if (!rzpOrderId) {
        return NextResponse.json({ received: true, ignored: "No order_id" });
      }

      const tx = await (PaymentTransaction as any)
        .findOne({ razorpayOrderId: rzpOrderId })
        .lean();
      let userId: string | null = tx?.userId ? String(tx.userId) : null;

      if (!userId && (paymentEntity?.notes?.userId || orderEntity?.notes?.userId)) {
        userId = String(paymentEntity?.notes?.userId || orderEntity?.notes?.userId);
      }
      if (!userId) {
        const owner = await (User as any)
          .findOne({ "paymentOrders.orderId": rzpOrderId })
          .select("_id")
          .lean();
        if (owner?._id) userId = String(owner._id);
      }

      if (!userId) {
        return NextResponse.json({ received: true, unresolvedOrder: rzpOrderId });
      }

      const paidAmount = Number(paymentEntity?.amount ?? orderEntity?.amount_paid ?? 0);
      const expectedAmount = Number(tx?.amountPaise ?? paidAmount);
      if (paidAmount > 0 && expectedAmount > 0 && paidAmount !== expectedAmount) {
        await recordPaymentLifecycleEvent({
          userId,
          orderId: rzpOrderId,
          paymentId: rzpPaymentId,
          eventType: "webhook_amount_mismatch",
          message: `Webhook amount mismatch: got ${paidAmount}, expected ${expectedAmount}`,
          source: "webhook",
          logAsError: true,
        });
        return NextResponse.json({ received: true, error: "Amount mismatch" });
      }

      await activateSubscriptionForOrder({
        userId,
        orderId: rzpOrderId,
        paymentId: rzpPaymentId,
        verifiedVia: "webhook",
        signatureVerified: true,
        paymentMethod: paymentEntity?.method || null,
      });

      return NextResponse.json({ received: true, verified: true, orderId: rzpOrderId });
    }

    if (eventName === "payment.failed" && paymentEntity?.order_id) {
      const rzpOrderId = paymentEntity.order_id;
      const tx = await (PaymentTransaction as any)
        .findOne({ razorpayOrderId: rzpOrderId })
        .select("userId")
        .lean();
      const userId = tx?.userId
        ? String(tx.userId)
        : paymentEntity?.notes?.userId
        ? String(paymentEntity.notes.userId)
        : null;

      await recordPaymentLifecycleEvent({
        userId,
        orderId: rzpOrderId,
        paymentId: paymentEntity.id || null,
        eventType: "webhook_payment_failed",
        message:
          paymentEntity.error_description ||
          paymentEntity.error_reason ||
          "Payment failed (Razorpay webhook)",
        source: "webhook",
        code: paymentEntity.error_code || null,
        statusIfNotPaid: "failed",
        failureDetails: {
          code: paymentEntity.error_code || null,
          reason: paymentEntity.error_reason || null,
          description: paymentEntity.error_description || null,
          step: paymentEntity.error_step || null,
          source: paymentEntity.error_source || null,
        },
        metadata: { method: paymentEntity.method || null },
        logAsError: true,
      });

      return NextResponse.json({ received: true, loggedFailure: true });
    }

    if (eventName === "refund.processed" && refundEntity?.payment_id) {
      const tx = await (PaymentTransaction as any).findOne({
        razorpayPaymentId: refundEntity.payment_id,
      });
      if (tx) {
        const now = new Date();
        tx.status = "refunded";
        tx.refundedAt = now;
        tx.events.push({
          type: "refund_processed",
          message: `Refund ${refundEntity.id} processed for ₹${Math.round(Number(refundEntity.amount || 0) / 100)}`,
          source: "webhook",
          metadata: { refundId: refundEntity.id, amount: refundEntity.amount },
          timestamp: now,
        });
        await tx.save();

        await (User as any).updateOne(
          { _id: tx.userId, "paymentOrders.orderId": tx.razorpayOrderId },
          {
            $set: {
              "paymentOrders.$.status": "refunded",
              "subscription.status": "cancelled",
              "subscription.expiresAt": now,
            },
          }
        );
      }
      return NextResponse.json({ received: true, refunded: true });
    }

    return NextResponse.json({ received: true, event: eventName, orderId });
  } catch (err) {
    console.error("Razorpay webhook error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed" },
      { status: 500 }
    );
  }
}
