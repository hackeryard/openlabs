import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";
import { getEffectivePlanPricing, getPlanById } from "@/app/lib/subscriptionPlans";
import { getRazorpayClient, RazorpayConfigError } from "@/app/lib/razorpay";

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

    const { planId, amount, currency, receipt } = body || {};

    let finalAmountPaise: number;
    let finalCurrency = typeof currency === "string" && currency.trim()
      ? currency.trim().toUpperCase()
      : "INR";
    let resolvedPlanId: string | null = null;

    if (planId) {
      const plan = getPlanById(String(planId));
      if (!plan) {
        return NextResponse.json({ error: "Invalid subscription plan selected" }, { status: 400 });
      }
      const effectivePricing = getEffectivePlanPricing(plan, session.user);
      finalAmountPaise = effectivePricing.amountPaise;
      finalCurrency = plan.currency;
      resolvedPlanId = plan.id;
    } else {
      const parsedAmount = Number(amount);
      if (!Number.isFinite(parsedAmount) || !Number.isInteger(parsedAmount) || parsedAmount < 100) {
        return NextResponse.json(
          { error: "Amount must be an integer of at least 100 paise" },
          { status: 400 }
        );
      }
      finalAmountPaise = parsedAmount;
    }

    if (finalAmountPaise < 100) {
      return NextResponse.json(
        { error: "Minimum order amount is 100 paise" },
        { status: 400 }
      );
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
        planId: resolvedPlanId || "custom",
      },
    });

    await connectDB();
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

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt || finalReceipt,
      planId: resolvedPlanId,
    });
  } catch (err: any) {
    if (err instanceof RazorpayConfigError || err?.statusCode === 401) {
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
