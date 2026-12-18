import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

// Next.js 16 renamed `middleware` to `proxy`. This redirects `/` to the right
// locale prefix. (hreflang alternates come from the page metadata instead.)
export default createMiddleware(routing);

export const config = {
  // Match every pathname except /api, /trpc, /_next, /_vercel and files with a dot.
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
