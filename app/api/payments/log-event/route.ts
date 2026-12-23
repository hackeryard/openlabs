import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import { recordPaymentLifecycleEvent } from "@/app/lib/paymentService";

const ALLOWED_EVENTS = new Set([
  "modal_opened",
  "modal_dismissed",
  "payment_failed",
  "verify_retry",
  "verify_client_error",
]);

export async function POST(req: Request) {
  try {
    const session = await verifySession(req);
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const {
      orderId,
      paymentId = null,
      eventType,
      message = "",
      failureDetails = null,
      metadata = null,
    } = body || {};

    if (!orderId || typeof orderId !== "string") {
      return NextResponse.json({ error: "orderId is required" }, { status: 400 });
    }
    if (!eventType || !ALLOWED_EVENTS.has(eventType)) {
      return NextResponse.json({ error: "Invalid eventType" }, { status: 400 });
    }

    await connectDB();

    let statusIfNotPaid: "attempted" | "failed" | "cancelled" | undefined;
    let logAsError = false;

    if (eventType === "modal_dismissed") {
      statusIfNotPaid = "cancelled";
    } else if (eventType === "payment_failed") {
      statusIfNotPaid = "failed";
      logAsError = true;
    } else if (eventType === "verify_client_error") {
      statusIfNotPaid = "attempted";
      logAsError = true;
    } else if (eventType === "modal_opened" || eventType === "verify_retry") {
      statusIfNotPaid = "attempted";
    }

    await recordPaymentLifecycleEvent({
      userId: session.userId,
      orderId: orderId.trim(),
      paymentId: typeof paymentId === "string" ? paymentId.trim() : null,
      eventType,
      message: typeof message === "string" && message.trim() ? message.trim() : eventType,
      source: "checkout_client",
      code: failureDetails?.code || null,
      statusIfNotPaid,
      failureDetails: failureDetails || undefined,
      metadata: metadata || undefined,
      logAsError,
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Payment telemetry log-event error:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
