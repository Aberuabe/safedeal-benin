import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
    // Better-auth cookies can have different names depending on the environment (HTTP vs HTTPS)
    const sessionCookie = 
        request.cookies.get("better-auth.session_token") || 
        request.cookies.get("__better-auth-session-token") ||
        request.cookies.get("__Secure-better-auth.session_token");

    if (!sessionCookie && (
        request.nextUrl.pathname.startsWith("/dashboard") || 
        request.nextUrl.pathname.startsWith("/creer-lien") || 
        request.nextUrl.pathname.startsWith("/success")
    )) {
        return NextResponse.redirect(new URL("/auth", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/dashboard/:path*", "/creer-lien/:path*", "/success/:path*"],
};
