import { NextResponse } from "next/server";

// Yahan naam 'middleware' se badal ke 'proxy' kar diya
export function proxy(request) {
  const path = request.nextUrl.pathname;

  // Define public paths that don't require authentication
  const isPublicPath = path === "/login";

  // Get token from cookies
  const token = request.cookies.get("token")?.value || "";

  // Logic to handle redirects
  if (isPublicPath && token) {
    // Agar user logged in hai aur login page pe ja raha hai, usko dashboard bhej do
    return NextResponse.redirect(new URL("/dashboard", request.nextUrl));
  }

  if (!isPublicPath && !token) {
    // Agar user logged in nahi hai aur dashboard khol raha hai, usko login pe bhej do
    return NextResponse.redirect(new URL("/login", request.nextUrl));
  }
}

// See "Matching Paths" below to learn more
export const config = {
  matcher: ["/dashboard/:path*", "/login"],
};
