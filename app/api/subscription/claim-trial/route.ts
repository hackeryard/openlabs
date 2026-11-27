import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";
import { getLabById } from "@/app/lib/labs";
import { hasActiveSubscription } from "@/app/lib/subscriptionPlans";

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

    const rawLabId = typeof body?.labId === "string" ? body.labId.trim().replace(/^\/+/, "") : "";
    if (!rawLabId) {
      return NextResponse.json({ error: "labId is required" }, { status: 400 });
    }

    const registeredLab = getLabById(rawLabId);
    const labName =
      typeof body?.labName === "string" && body.labName.trim()
        ? body.labName.trim()
        : registeredLab?.name || rawLabId;

    await connectDB();

    const existingUser = await (User as any)
      .findById(session.userId)
      .select("role subscription freeTrial")
      .lean();

    if (!existingUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (
      existingUser.role === "admin" ||
      existingUser.role === "moderator" ||
      hasActiveSubscription(existingUser)
    ) {
      return NextResponse.json({
        success: true,
        unlockedBySubscription: true,
        freeTrial: existingUser.freeTrial || { used: false },
      });
    }

    // Atomically claim the one-time free lab trial if not already used
    const updatedUser = await (User as any)
      .findOneAndUpdate(
        {
          _id: session.userId,
          "freeTrial.used": { $ne: true },
        },
        {
          $set: {
            "freeTrial.used": true,
            "freeTrial.labId": rawLabId,
            "freeTrial.labName": labName,
            "freeTrial.claimedAt": new Date(),
          },
        },
        { new: true, select: "freeTrial" }
      )
      .lean();

    if (updatedUser) {
      return NextResponse.json({
        success: true,
        freeTrial: updatedUser.freeTrial,
      });
    }

    // Trial already used: allow only if it was claimed for this exact lab
    const claimedLabId = (existingUser.freeTrial?.labId || "").toLowerCase();
    const targetLabId = rawLabId.toLowerCase();
    if (claimedLabId && (targetLabId === claimedLabId || targetLabId.startsWith(`${claimedLabId}/`))) {
      return NextResponse.json({
        success: true,
        alreadyClaimedForThisLab: true,
        freeTrial: existingUser.freeTrial,
      });
    }

    return NextResponse.json(
      {
        error: "Your 1 free lab trial has already been used. Subscribe to unlock all labs.",
        freeTrial: existingUser.freeTrial,
      },
      { status: 403 }
    );
  } catch (err) {
    console.error("Claim free trial error:", err);
    return NextResponse.json({ error: "Failed to claim free trial" }, { status: 500 });
  }
}
