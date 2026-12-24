import NextAuth from "next-auth";
import type { NextRequest } from "next/server";
import { createAuthOptions } from "../nextauth/options";

// Ensure reverse-proxy origin detection works across Render and other hosting providers
if (!process.env.AUTH_TRUST_HOST) {
  process.env.AUTH_TRUST_HOST = "true";
}

function resolveRequestOrigin(req: NextRequest): {
  origin: string;
  isHttps: boolean;
  isLocal: boolean;
} {
  const host =
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    req.nextUrl.host ||
    "localhost:3000";
  const isLocal = host.startsWith("localhost") || host.startsWith("127.0.0.1");
  const forwardedProto = req.headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    ?.trim();
  const proto =
    forwardedProto ||
    (req.nextUrl.protocol
      ? req.nextUrl.protocol.replace(":", "")
      : isLocal
      ? "http"
      : "https");

  return {
    origin: `${proto}://${host}`,
    isHttps: proto === "https",
    isLocal,
  };
}

async function handleNextAuth(req: NextRequest, context: any) {
  const { origin, isHttps, isLocal } = resolveRequestOrigin(req);

  // Align NEXTAUTH_URL with the actual request origin on local HTTP runs vs cloud HTTPS
  if (isLocal && !isHttps) {
    process.env.NEXTAUTH_URL = origin;
  } else if (process.env.RENDER || process.env.VERCEL || isHttps) {
    if (
      !process.env.NEXTAUTH_URL ||
      process.env.NEXTAUTH_URL.includes("localhost") ||
      process.env.NEXTAUTH_URL.includes("127.0.0.1")
    ) {
      process.env.NEXTAUTH_URL =
        process.env.RENDER_EXTERNAL_URL ||
        (!isLocal ? origin : "") ||
        process.env.WEBSITE_URL ||
        process.env.NEXT_PUBLIC_SITE_URL ||
        "https://www.openlabs.org.in";
    }
  }

  const handler = NextAuth(
    createAuthOptions({
      useSecureCookies: isHttps,
      requestOrigin: origin,
    }) as any
  );

  return handler(req as any, context);
}

export { handleNextAuth as GET, handleNextAuth as POST };
