import { connectDB } from "@/app/lib/mongodb";
import User from "@/app/models/User";
import { getUserFromToken } from "@/app/lib/getUserFromToken";
import { generateToken, getAuthCookieOptions } from "@/app/lib/auth";
import { extractGeoLocation, resolveGeoLocation } from "@/app/lib/geolocation";
import { serialize } from "cookie";

export async function GET(req: Request) {
  try {
    await connectDB();

    const payload = getUserFromToken(req);
    if (!payload) {
      return Response.json({ error: "Not authenticated" }, { status: 401 });
    }

    const user = await (User as any).findById(payload.id).select("-password -paymentOrders").lean();
    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }

    // Auto-expire subscription if expiresAt has passed
    if (
      user.subscription?.status === "active" &&
      user.subscription?.expiresAt &&
      new Date(user.subscription.expiresAt).getTime() <= Date.now()
    ) {
      try {
        await (User as any).findByIdAndUpdate(payload.id, {
          $set: { "subscription.status": "expired" },
        });
        user.subscription.status = "expired";
      } catch {}
    }

    // Silently update user location in background if needed (throttled to at most once every 24 hours for users who already have location saved)
    try {
      const geo = await resolveGeoLocation(req);
      const now = Date.now();
      const lastGeoUpdate = user.location?.lastUpdated ? new Date(user.location.lastUpdated).getTime() : 0;
      const ONE_DAY_MS = 24 * 60 * 60 * 1000;

      const hasValidLocation = Boolean(
        user.location?.country &&
        user.location.country !== "Unknown" &&
        user.location.country.trim() !== ""
      );
      const isThrottled = hasValidLocation && (now - lastGeoUpdate <= ONE_DAY_MS);

      if ((geo.country !== "Unknown" || geo.city) && !isThrottled) {
        const updatedLocation = {
          ip: geo.ip,
          city: geo.city,
          region: geo.region,
          country: geo.country,
          countryCode: geo.countryCode,
          timezone: geo.timezone,
          latitude: geo.latitude,
          longitude: geo.longitude,
          lastUpdated: new Date(),
        };
        await (User as any).findByIdAndUpdate(payload.id, {
          $set: {
            "location.ip": updatedLocation.ip,
            "location.city": updatedLocation.city,
            "location.region": updatedLocation.region,
            "location.country": updatedLocation.country,
            "location.countryCode": updatedLocation.countryCode,
            "location.timezone": updatedLocation.timezone,
            "location.latitude": updatedLocation.latitude,
            "location.longitude": updatedLocation.longitude,
            "location.lastUpdated": updatedLocation.lastUpdated,
          },
        });
        user.location = updatedLocation;
      }
    } catch {}

    // Streak validation: Reset active daily streak to 0 if user skipped a day, while preserving highestStreak
    try {
      let streakNeedsUpdate = false;
      let newStreak = user.streak || 0;
      const highestStreak = Math.max(user.highestStreak || 0, user.streak || 0);

      if (user.lastActiveDate) {
        const today = new Date();
        today.setUTCHours(0, 0, 0, 0);

        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);

        const lastActive = new Date(user.lastActiveDate);
        lastActive.setUTCHours(0, 0, 0, 0);

        // If last active was before yesterday, streak is broken and resets
        if (lastActive.getTime() < yesterday.getDate() && user.streak > 0) {
          // Check timestamp millisecond difference
          if (lastActive.getTime() < yesterday.getTime()) {
            newStreak = 0;
            streakNeedsUpdate = true;
          }
        }
      }

      if (streakNeedsUpdate || (user.highestStreak || 0) < highestStreak) {
        await (User as any).findByIdAndUpdate(payload.id, {
          $set: {
            streak: newStreak,
            highestStreak: highestStreak,
          },
        });
        user.streak = newStreak;
        user.highestStreak = highestStreak;
      }
    } catch {}

    if (!user.emailVerified) {
      return Response.json(
        { 
          error: "Email not verified", 
          emailVerified: false, 
          email: user.email 
        }, 
        { 
          status: 403,
          headers: {
            "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
            "Pragma": "no-cache",
            "Expires": "0",
          }
        }
      );
    }

    const responseHeaders: Record<string, string> = {
      "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
      "Pragma": "no-cache",
      "Expires": "0",
    };

    // If role in DB has changed since token was minted, auto-refresh JWT cookie with hardened options
    if (user.role && user.role !== payload.role) {
      const refreshedToken = generateToken(user);
      const cookieOptions = getAuthCookieOptions(req);
      responseHeaders["Set-Cookie"] = serialize("auth-token", refreshedToken, cookieOptions as any);
    }

    return Response.json(
      { user },
      {
        headers: responseHeaders,
      }
    );
  } catch (err) {
    console.error("/api/auth/me error:", err);
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}
