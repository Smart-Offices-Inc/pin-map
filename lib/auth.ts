import { timingSafeEqual } from "crypto";
import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";

// A07: Identification & Auth Failures — in-memory rate limiter for credentials login
// (works for single-process deployments; use Redis for multi-process/serverless)
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_ATTEMPTS = 10;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const record = loginAttempts.get(ip);
  if (!record || now > record.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  if (record.count >= MAX_ATTEMPTS) {
    console.warn(`[auth] Rate limit reached for ${ip}`);
    return true;
  }
  record.count++;
  return false;
}

// A02: Cryptographic Failures — constant-time string comparison to prevent timing attacks
function safeCompare(a: string, b: string): boolean {
  const ab = Buffer.from(a, "utf8");
  const bb = Buffer.from(b, "utf8");
  const maxLen = Math.max(ab.length, bb.length);
  const pa = Buffer.alloc(maxLen, 0);
  const pb = Buffer.alloc(maxLen, 0);
  ab.copy(pa);
  bb.copy(pb);
  return timingSafeEqual(pa, pb);
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    // Only include OAuth providers when credentials are configured
    ...(process.env.AUTH_GOOGLE_ID ? [Google] : []),
    ...(process.env.AUTH_MICROSOFT_ENTRA_ID ? [MicrosoftEntraID] : []),
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const adminEmail = process.env.AUTH_ADMIN_EMAIL;
        const adminPassword = process.env.AUTH_ADMIN_PASSWORD;
        if (!adminEmail || !adminPassword) return null;

        // Rate limit by client IP
        const ip =
          (request as Request).headers
            ?.get("x-forwarded-for")
            ?.split(",")[0]
            ?.trim() ??
          (request as Request).headers?.get("x-real-ip") ??
          "unknown";
        if (isRateLimited(ip)) return null;

        const email = String(credentials?.email ?? "");
        const password = String(credentials?.password ?? "");

        if (
          safeCompare(email, adminEmail) &&
          safeCompare(password, adminPassword)
        ) {
          return { id: "1", name: "Admin", email: adminEmail };
        }

        // A09: Security Logging — log failed attempts without exposing credentials
        console.warn(
          `[auth] Failed login attempt for "${email.slice(0, 3)}***" from ${ip}`,
        );
        return null;
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
});
