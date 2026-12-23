import { type NextRequest } from "next/server";

import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Only run auth session refresh on admin and auth routes.
     * Public marketing, booking, and SEO routes stay fast with zero auth middleware overhead.
     */
    "/admin/:path*",
    "/auth/:path*",
  ],
};
