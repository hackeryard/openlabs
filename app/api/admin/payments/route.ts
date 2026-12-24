import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/mongodb";
import { verifyAdminAccess, verifyAdminAccessWithDb } from "@/app/lib/adminAuth";
import PaymentTransaction from "@/app/models/PaymentTransaction";
import { reconcileOrderWithRazorpay } from "@/app/lib/paymentService";

export async function GET(req: Request) {
  try {
    const auth = verifyAdminAccess(req);
    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized" },
        { status: auth.status }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status") || "all";
    const query = (searchParams.get("query") || "").trim();

    const filter: Record<string, any> = {};
    if (statusFilter !== "all") {
      filter.status = statusFilter;
    }
    if (query) {
      const regex = new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [
        { razorpayOrderId: regex },
        { razorpayPaymentId: regex },
        { userEmail: regex },
        { userName: regex },
        { planId: regex },
      ];
    }

    const transactions = await (PaymentTransaction as any)
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const summaryAgg = await (PaymentTransaction as any).aggregate([
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalPaise: { $sum: "$amountPaise" },
        },
      },
    ]);

    return NextResponse.json({ transactions, summary: summaryAgg });
  } catch (err) {
    console.error("Admin payments GET error:", err);
    return NextResponse.json(
      { error: "Failed to fetch payment audit log" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const auth = await verifyAdminAccessWithDb(req);
    if (!auth.authorized) {
      return NextResponse.json(
        { error: auth.error || "Unauthorized" },
        { status: auth.status }
      );
    }

    const body = await req.json().catch(() => ({}));
    const { orderId, userId } = body || {};

    if (!orderId || !userId) {
      return NextResponse.json(
        { error: "orderId and userId are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const result = await reconcileOrderWithRazorpay({
      userId: String(userId),
      orderId: String(orderId),
      source: "reconcile",
    });

    return NextResponse.json(result);
  } catch (err: any) {
    console.error("Admin payments reconcile error:", err);
    return NextResponse.json(
      { error: err?.message || "Failed to reconcile payment order" },
      { status: 500 }
    );
  }
}
