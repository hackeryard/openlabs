import { NextResponse } from "next/server";
import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";
import { verifyAdminAccess, verifyAdminAccessWithDb } from "@/app/lib/adminAuth";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const auth = verifyAdminAccess(request);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
    }

    await connectDB();

    const user = await (User as any).findById(params.id).select("-password").lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("Error fetching user details:", error);
    return NextResponse.json(
      { error: "Failed to fetch user details", details: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Database-backed verification to ensure live admin/moderator role
    const auth = await verifyAdminAccessWithDb(request);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
    }

    const body = await request.json();
    const { role, emailVerified, profileSetupComplete, subscriptionAction } = body;

    await connectDB();

    const updateFields: Record<string, any> = {};
    if (role) {
      if (auth.role !== "admin") {
        return NextResponse.json(
          { error: "Forbidden: Only administrators can modify user roles" },
          { status: 403 }
        );
      }
      if (["user", "admin", "moderator"].includes(role)) {
        updateFields.role = role;
      }
    }
    if (typeof emailVerified === "boolean") {
      updateFields.emailVerified = emailVerified;
    }
    if (typeof profileSetupComplete === "boolean") {
      updateFields.profileSetupComplete = profileSetupComplete;
    }

    if (subscriptionAction) {
      if (auth.role !== "admin") {
        return NextResponse.json(
          { error: "Forbidden: Only administrators can manage subscriptions" },
          { status: 403 }
        );
      }
      const existing = await (User as any).findById(params.id).select("subscription").lean();
      if (!existing) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      const now = new Date();
      if (subscriptionAction === "revoke") {
        updateFields["subscription.status"] = "cancelled";
        updateFields["subscription.expiresAt"] = now;
      } else {
        const planMap: Record<string, { id: string; name: string; days: number; paise: number }> = {
          grant_monthly: { id: "monthly", name: "Monthly Scholar Pass (Admin)", days: 30, paise: 1900 },
          grant_semester: { id: "semester", name: "Semester Scholar (Admin)", days: 180, paise: 19900 },
          grant_annual: { id: "annual", name: "Annual Scholar (Admin)", days: 365, paise: 34900 },
        };
        if (subscriptionAction === "extend_30d") {
          const curExp = existing.subscription?.expiresAt
            ? new Date(existing.subscription.expiresAt).getTime()
            : now.getTime();
          const base = Math.max(now.getTime(), curExp);
          updateFields["subscription.status"] = "active";
          updateFields["subscription.planId"] = existing.subscription?.planId || "monthly";
          updateFields["subscription.planName"] = existing.subscription?.planName || "Monthly Scholar Pass";
          updateFields["subscription.expiresAt"] = new Date(base + 30 * 24 * 60 * 60 * 1000);
          if (!existing.subscription?.startedAt) {
            updateFields["subscription.startedAt"] = now;
          }
        } else if (planMap[subscriptionAction]) {
          const p = planMap[subscriptionAction];
          updateFields.subscription = {
            ...(existing.subscription || {}),
            status: "active",
            planId: p.id,
            planName: p.name,
            amountPaise: p.paise,
            currency: "INR",
            startedAt: now,
            expiresAt: new Date(now.getTime() + p.days * 24 * 60 * 60 * 1000),
          };
        }
      }
    }

    const updatedUser = await (User as any).findByIdAndUpdate(
      params.id,
      { $set: updateFields },
      { new: true }
    ).select("-password").lean();

    if (!updatedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "User updated successfully", user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error updating user:", error);
    return NextResponse.json(
      { error: "Failed to update user", details: (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    // Database-backed verification strictly requiring live admin role in MongoDB
    const auth = await verifyAdminAccessWithDb(request);
    if (!auth.authorized) {
      return NextResponse.json({ error: auth.error || "Unauthorized" }, { status: auth.status });
    }

    if (auth.role !== "admin") {
      return NextResponse.json(
        { error: "Forbidden: Only administrators can permanently delete user accounts" },
        { status: 403 }
      );
    }

    await connectDB();

    const deletedUser = await (User as any).findByIdAndDelete(params.id);

    if (!deletedUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json(
      { message: "User deleted successfully", userId: params.id },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error deleting user:", error);
    return NextResponse.json(
      { error: "Failed to delete user", details: (error as Error).message },
      { status: 500 }
    );
  }
}
