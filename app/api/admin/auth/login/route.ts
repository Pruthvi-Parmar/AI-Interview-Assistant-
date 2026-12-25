import { NextRequest, NextResponse } from "next/server";
import { adminSignIn } from "@/lib/actions/auth.action";
import { sessionCookieOptions } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required" },
        { status: 400 }
      );
    }

    const result = await adminSignIn(email, password);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error },
        { status: 401 }
      );
    }

    // Set admin session cookie
    const response = NextResponse.json(
      { success: true, admin: result.admin },
      { status: 200 }
    );

    if (result.sessionCookie) {
      response.cookies.set("admin_session", result.sessionCookie, sessionCookieOptions);
    }

    return response;
  } catch (error) {
    console.error("Admin login error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
