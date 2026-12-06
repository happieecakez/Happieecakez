import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_DURATION_SECONDS,
  verifyAdminCredentials,
  createAdminSessionToken,
  isAdminAuthenticated,
} from "@/lib/admin/auth";
import {
  enforcePolicyRateLimit,
  getClientIp,
  resetRateLimit,
  buildRateLimitHeaders,
} from "@/lib/security/rateLimit";
import { recordAuditLog } from "@/lib/security/auditLog";
import {
  AUTH_MAX_JSON_BYTES,
  AdminLoginSchema,
  maskEmailForLog,
  readBoundedJson,
} from "@/lib/security/schemas";

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rateLimitKey = `rl:admin_auth:${clientIp}`;

  // 1. Enforce Distributed Rate Limiting: 5 attempts per 15 minutes
  const rateCheck = await enforcePolicyRateLimit(req, "admin_auth");
  if (!rateCheck.success) {
    if (rateCheck.unavailable || rateCheck.mode === "unavailable") {
      return NextResponse.json(
        {
          success: false,
          error: "Authentication rate-limit protection is temporarily unavailable. Please try again shortly.",
          message: "Authentication rate-limit protection is temporarily unavailable. Please try again shortly.",
        },
        {
          status: 503,
          headers: {
            "Retry-After": rateCheck.resetInSeconds.toString(),
          },
        }
      );
    }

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
        error: "Too many login attempts. Please wait 15 minutes before trying again.",
        message: "Too many login attempts. Please wait 15 minutes before trying again.",
      },
      {
        status: 429,
        headers: buildRateLimitHeaders(rateCheck),
      }
    );
  }

  try {
    const bodyResult = await readBoundedJson(req, AUTH_MAX_JSON_BYTES);
    if (!bodyResult.ok) {
      return NextResponse.json(
        { success: false, message: bodyResult.error },
        { status: bodyResult.status }
      );
    }

    const parsed = AdminLoginSchema.safeParse(bodyResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid login credentials format." },
        {
          status: 400,
          headers: {
            "X-RateLimit-Remaining": rateCheck.remaining.toString(),
          },
        }
      );
    }

    const { email: emailInput, password: passwordInput } = parsed.data;

    const result = await verifyAdminCredentials({
      email: emailInput,
      password: passwordInput,
    });

    if (!result.valid) {
      await recordAuditLog({
        action: "admin_login_failed",
        resourceType: "auth",
        details: { attemptedEmail: maskEmailForLog(emailInput), ip: clientIp },
        actor: maskEmailForLog(emailInput),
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

    const token = await createAdminSessionToken(result.email);
    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: "Authentication service is not properly configured.",
        },
        { status: 503 }
      );
    }

    // Reset rate limit on successful authentication
    resetRateLimit(rateLimitKey);

    const cookieStore = await cookies();

    cookieStore.set({
      name: ADMIN_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_SESSION_DURATION_SECONDS,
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
