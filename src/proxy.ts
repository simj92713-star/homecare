import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/update-session";

const authPaths = ["/login", "/signup", "/reset-password"];
const publicPaths = ["/", "/refund", "/privacy", "/terms"];
const protectedPrefixes = [
  "/dashboard",
  "/inquiries",
  "/quotes",
  "/appointments",
  "/settings",
];

function isProtectedPath(pathname: string) {
  return protectedPrefixes.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`),
  );
}

export async function proxy(request: NextRequest) {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  ) {
    return NextResponse.next();
  }

  const { response, user } = await updateSession(request);
  const { pathname } = request.nextUrl;
  const isAuthPage = authPaths.some((path) => pathname.startsWith(path));
  const isPublicPage = publicPaths.includes(pathname) || isAuthPage;

  if (!user && pathname.startsWith("/api")) {
    return response;
  }

  if (!user && isProtectedPath(pathname) && !isPublicPage) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => {
      redirect.cookies.set(cookie);
    });
    return redirect;
  }

  if (user && (pathname === "/" || (isAuthPage && pathname !== "/reset-password"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/dashboard";
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => {
      redirect.cookies.set(cookie);
    });
    return redirect;
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
