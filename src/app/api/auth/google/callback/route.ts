import { NextRequest, NextResponse } from "next/server";
import { backendRequest } from "@/lib/backend";
import { ROLE_HOME } from "@/lib/constants";
import { setSessionCookies } from "@/lib/session";
import type { Role } from "@/types";

interface GoogleLoginResponse {
  data?: { accessToken: string; refreshToken: string; user: { role: Role } };
}

/** Step 2: Google sends the user back here; the backend swaps the code for our own tokens. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const state = req.nextUrl.searchParams.get("state");
  const savedState = req.cookies.get("ums_oauth_state")?.value;
  const failed = NextResponse.redirect(new URL("/login?reason=google", req.url));

  if (!code || !state || state !== savedState) return failed;

  try {
    const upstream = await backendRequest(`/auth/google/callback?code=${encodeURIComponent(code)}`);
    const json = (await upstream.json()) as GoogleLoginResponse;
    if (!upstream.ok || !json.data) return failed;

    const res = NextResponse.redirect(new URL(ROLE_HOME[json.data.user.role], req.url));
    setSessionCookies(res, json.data.accessToken, json.data.refreshToken);
    res.cookies.delete("ums_oauth_state");
    return res;
  } catch {
    return failed;
  }
}