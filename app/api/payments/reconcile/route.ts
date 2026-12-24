import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import PaymentTransaction from "@/app/models/PaymentTransaction";
import User from "@/app/models/User";
import { RazorpayConfigError } from "@/app/lib/razorpay";
import { reconcileOrderWithRazorpay } from "@/app/lib/paymentService";

export async function POST(req: Request) {
  try {
    const session = await verifySession(req, { checkDb: true });
    if (!session.authorized || !session.userId) {
      return NextResponse.json(
        { error: session.error || "Authentication required" },
        { status: session.status || 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const requestedOrderId =
      typeof body?.orderId === "string" && body.orderId.trim() ? body.orderId.trim() : null;

    await connectDB();

    if (requestedOrderId) {
      const result = await reconcileOrderWithRazorpay({
        userId: session.userId,
        orderId: requestedOrderId,
        source: "reconcile",
      });
      return NextResponse.json(result, {
        status: result.status === "not_found" ? 404 : 200,
      });
    }

    // Reconcile up to 5 recent unverified orders from the last 7 days
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const pendingTxs = await (PaymentTransaction as any)
      .find({
        userId: session.userId,
        status: { $in: ["created", "attempted", "failed"] },
        createdAt: { $gte: sevenDaysAgo },
      })
      .sort({ createdAt: -1 })
      .limit(5)
      .lean();

    const candidateOrderIds: string[] = pendingTxs.map((t: any) => t.razorpayOrderId);

    // Fallback to User.paymentOrders for orders created before PaymentTransaction rollout
    if (candidateOrderIds.length === 0) {
      const userDoc = await (User as any)
        .findById(session.userId)
        .select("paymentOrders")
        .lean();
      if (Array.isArray(userDoc?.paymentOrders)) {
        for (const ord of userDoc.paymentOrders.slice(-5).reverse()) {
          if (ord?.orderId && ord.status !== "paid" && !candidateOrderIds.includes(ord.orderId)) {
            candidateOrderIds.push(ord.orderId);
          }
        }
      }
    }

    if (candidateOrderIds.length === 0) {
      return NextResponse.json({
        recovered: false,
        checkedCount: 0,
        results: [],
        message: "No pending orders to verify.",
      });
    }

    const results: any[] = [];
    let recoveredSubscription: any = null;
    let recoveredCount = 0;

    for (const orderId of candidateOrderIds) {
      const res = await reconcileOrderWithRazorpay({
        userId: session.userId,
        orderId,
        source: "reconcile",
      });
      results.push({ orderId, ...res });
      if (res.recovered) {
        recoveredCount += 1;
        recoveredSubscription = res.subscription || recoveredSubscription;
      }
    }

    return NextResponse.json({
      recovered: recoveredCount > 0,
      recoveredCount,
      checkedCount: candidateOrderIds.length,
      subscription: recoveredSubscription,
      results,
      message:
        recoveredCount > 0
          ? `Recovered and verified ${recoveredCount} payment(s) directly from Razorpay!`
          : "Checked pending orders with Razorpay — no uncaptured completed payments found.",
    });
  } catch (err: any) {
    if (err instanceof RazorpayConfigError || err?.statusCode === 401) {
      return NextResponse.json(
        { error: err?.error?.description || err?.message || "Razorpay authentication failed" },
        { status: 401 }
      );
    }

    console.error("Razorpay reconcile error:", err);
    return NextResponse.json(
      { error: "Failed to reconcile pending orders with Razorpay" },
      { status: 500 }
    );
  }
}
