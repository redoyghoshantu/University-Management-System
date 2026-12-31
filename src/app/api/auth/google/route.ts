import { NextRequest, NextResponse } from "next/server";
import { backendRequest } from "@/lib/backend";

/** Step 1: ask the backend for Google's consent URL, add a CSRF `state`, then send the browser there. */
export async function GET(req: NextRequest) {
  try {
    const upstream = await backendRequest("/auth/google", { redirect: "manual" });
    const location = upstream.headers.get("location");
    if (!location) throw new Error("Google login is not configured");

    const state = crypto.randomUUID();
    const url = new URL(location);
    url.searchParams.set("state", state);

    const res = NextResponse.redirect(url);
    res.cookies.set("ums_oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 600,
    });
    return res;
  } catch {
    return NextResponse.redirect(new URL("/login?reason=google", req.url));
  }
}