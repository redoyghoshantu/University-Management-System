import { NextRequest, NextResponse } from "next/server";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/constants";
import { backendRequest } from "@/lib/backend";
import { clearSessionCookies, refreshAccessToken } from "@/lib/session";

/** Tells the backend to revoke this user's tokens. A failure here never blocks signing out. */
async function revoke(req: NextRequest) {
  let token = req.cookies.get(ACCESS_COOKIE)?.value;
  const refresh = req.cookies.get(REFRESH_COOKIE)?.value;
  if (!token && refresh) token = (await refreshAccessToken(refresh)) ?? undefined;
  if (token) await backendRequest("/auth/logout", { method: "POST", token });
}

export async function POST(req: NextRequest) {
  // Wait at most 5 seconds, so a sleeping server doesn't freeze the Sign out button.
  await Promise.race([revoke(req).catch(() => {}), new Promise((resolve) => setTimeout(resolve, 5000))]);
  const res = NextResponse.json({ success: true, message: "Logged out" });
  clearSessionCookies(res);
  return res;
}

// GET variant lets server-side code redirect here when a token is rejected.
export async function GET(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/login?reason=signed-out", req.url));
  clearSessionCookies(res);
  return res;
}