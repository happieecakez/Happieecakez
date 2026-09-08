import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  verifyAdminCredentials,
  getExpectedSessionToken,
  isAdminAuthenticated,
} from "@/lib/admin/auth";
import { checkRateLimit, getClientIp, resetRateLimit } from "@/lib/security/rateLimit";
import { recordAuditLog } from "@/lib/security/auditLog";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rateLimitKey = `admin_auth:${clientIp}`;

  // 1. Enforce Rate Limiting: 5 attempts per 15 minutes
  const rateCheck = checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000);
  if (!rateCheck.success) {
    await recordAuditLog({
      action: "admin_login_rate_limited",
      resourceType: "auth",
      details: { ip: clientIp, remaining: 0 },
      actor: "anonymous",
      ip: clientIp,
    });

    return NextResponse.json(
      {
        success: false,
        message: "Too many login attempts. Please wait 15 minutes before trying again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": Math.ceil((rateCheck.resetTime - Date.now()) / 1000).toString(),
          "X-RateLimit-Limit": rateCheck.limit.toString(),
          "X-RateLimit-Remaining": "0",
        },
      }
    );
  }

  try {
    const body = await req.json();
    const result = await verifyAdminCredentials({
      email: body.email || null,
      password: body.password || body.passcode || null,
      passcode: body.passcode || null,
    });

    if (!result.valid) {
      await recordAuditLog({
        action: "admin_login_failed",
        resourceType: "auth",
        details: { attemptedEmail: body.email || "unknown", ip: clientIp },
        actor: body.email || "unknown",
        ip: clientIp,
      });

      return NextResponse.json(
        {
          success: false,
          message: "Invalid admin credentials. Please try again.",
        },
        {
          status: 401,
          headers: {
            "X-RateLimit-Remaining": rateCheck.remaining.toString(),
          },
        }
      );
    }

    // Reset rate limit on successful authentication
    resetRateLimit(rateLimitKey);

    const token = await getExpectedSessionToken(result.email);
    const cookieStore = await cookies();

    cookieStore.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    await recordAuditLog({
      action: "admin_login_success",
      resourceType: "auth",
      details: { email: result.email, ip: clientIp },
      actor: result.email,
      ip: clientIp,
    });

    return NextResponse.json({
      success: true,
      message: "Admin access granted.",
      email: result.email,
    });
  } catch (err) {
    console.error("[Admin Auth] Login error:", err);
    return NextResponse.json(
      { success: false, message: "Authentication service error." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const clientIp = getClientIp(req);
    const cookieStore = await cookies();
    cookieStore.delete(ADMIN_COOKIE_NAME);

    await recordAuditLog({
      action: "admin_logout",
      resourceType: "auth",
      details: { ip: clientIp },
      actor: "admin",
      ip: clientIp,
    });

    return NextResponse.json({ success: true, message: "Logged out successfully." });
  } catch (err) {
    console.error("[Admin Auth] Logout error:", err);
    return NextResponse.json(
      { success: false, message: "Failed to log out." },
      { status: 500 }
    );
  }
}
