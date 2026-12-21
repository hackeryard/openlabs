import { NextResponse } from "next/server";
import { verifySession } from "@/app/lib/auth/verifySession";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";
import { getLabById } from "@/app/lib/labs";
import {
  DAILY_TRIAL_CARD_LIMIT,
  getDailyTrialCardState,
  hasActiveSubscription,
  isFreeStarterLab,
  normalizeLabId,
} from "@/app/lib/subscriptionPlans";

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

    const cleanLabId = normalizeLabId(typeof body?.labId === "string" ? body.labId : "");
    if (!cleanLabId) {
      return NextResponse.json({ error: "labId is required" }, { status: 400 });
    }

    const registeredLab = getLabById(cleanLabId);
    const canonicalLabId = normalizeLabId(registeredLab?.id || cleanLabId);

    await connectDB();

    const existingUser = await (User as any)
      .findById(session.userId)
      .select("role subscription dailyTrialPasses")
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
        dailyTrialPasses: existingUser.dailyTrialPasses || null,
      });
    }

    if (isFreeStarterLab(canonicalLabId)) {
      const state = getDailyTrialCardState(existingUser);
      return NextResponse.json({
        success: true,
        isFreeStarter: true,
        remainingCards: state.remainingCards,
        dailyTrialPasses: existingUser.dailyTrialPasses || {
          date: state.todayKey,
          labIds: state.usedLabIds,
        },
      });
    }

    const state = getDailyTrialCardState(existingUser);
    const todayKey = state.todayKey;

    // Same-day revisit to an already-unlocked lab never burns another card
    if (
      state.usedLabIds.some(
        (id) => canonicalLabId === id || canonicalLabId.startsWith(`${id}/`)
      )
    ) {
      return NextResponse.json({
        success: true,
        alreadyUnlockedToday: true,
        remainingCards: state.remainingCards,
        dailyTrialPasses: existingUser.dailyTrialPasses,
      });
    }

    // New day (or first time): reset to today's date with 1 lab claimed (strictly 0 rollover from previous days)
    const resetUpdated = await (User as any)
      .findOneAndUpdate(
        {
          _id: session.userId,
          "dailyTrialPasses.date": { $ne: todayKey },
        },
        {
          $set: {
            dailyTrialPasses: {
              date: todayKey,
              labIds: [canonicalLabId],
            },
          },
        },
        { new: true, select: "dailyTrialPasses" }
      )
      .lean();

    if (resetUpdated) {
      const nextState = getDailyTrialCardState(resetUpdated);
      return NextResponse.json({
        success: true,
        remainingCards: nextState.remainingCards,
        dailyTrialPasses: resetUpdated.dailyTrialPasses,
      });
    }

    // Same day with < 2 cards used: atomically add this lab if slot remains
    const appendedUser = await (User as any)
      .findOneAndUpdate(
        {
          _id: session.userId,
          "dailyTrialPasses.date": todayKey,
          "dailyTrialPasses.labIds": { $ne: canonicalLabId },
          $expr: {
            $lt: [
              { $size: { $ifNull: ["$dailyTrialPasses.labIds", []] } },
              DAILY_TRIAL_CARD_LIMIT,
            ],
          },
        },
        {
          $addToSet: {
            "dailyTrialPasses.labIds": canonicalLabId,
          },
        },
        { new: true, select: "dailyTrialPasses" }
      )
      .lean();

    if (appendedUser) {
      const nextState = getDailyTrialCardState(appendedUser);
      return NextResponse.json({
        success: true,
        remainingCards: nextState.remainingCards,
        dailyTrialPasses: appendedUser.dailyTrialPasses,
      });
    }

    // Re-check in case a concurrent request just added this exact lab today
    const refreshedUser = await (User as any)
      .findById(session.userId)
      .select("dailyTrialPasses")
      .lean();
    const refreshedState = getDailyTrialCardState(refreshedUser);
    if (
      refreshedState.usedLabIds.some(
        (id) => canonicalLabId === id || canonicalLabId.startsWith(`${id}/`)
      )
    ) {
      return NextResponse.json({
        success: true,
        alreadyUnlockedToday: true,
        remainingCards: refreshedState.remainingCards,
        dailyTrialPasses: refreshedUser?.dailyTrialPasses,
      });
    }

    return NextResponse.json(
      {
        error: `You have used both of today's ${DAILY_TRIAL_CARD_LIMIT} Daily Lab Cards. Upgrade to Scholar Pass for unlimited daily access, or return tomorrow for 2 fresh cards.`,
        remainingCards: 0,
        dailyTrialPasses: refreshedUser?.dailyTrialPasses || {
          date: todayKey,
          labIds: refreshedState.usedLabIds,
        },
      },
      { status: 403 }
    );
  } catch (err) {
    console.error("Claim daily lab card error:", err);
    return NextResponse.json({ error: "Failed to claim daily lab card" }, { status: 500 });
  }
}
