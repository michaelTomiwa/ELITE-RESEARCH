import { NextResponse } from "next/server";
import { hasDb } from "@/db";
import { currentUser, SessionUser } from "./auth";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** Wraps a route: checks DB, auth and role, and turns thrown errors into JSON. */
export function route<T>(
  handler: (ctx: { user: SessionUser; req: Request; params: T }) => Promise<Response>,
  opts: { roles?: SessionUser["role"][]; public?: boolean } = {},
) {
  return async (req: Request, { params }: { params: T }) => {
    if (!hasDb()) return fail("Demo mode: connect DATABASE_URL to enable this action.", 503);
    const user = await currentUser();
    if (!opts.public && !user) return fail("Please sign in.", 401);
    if (opts.roles && user && !opts.roles.includes(user.role)) return fail("Not allowed.", 403);
    try {
      return await handler({ user: user!, req, params });
    } catch (e: any) {
      console.error(e);
      return fail(e?.issues ? "Invalid input." : "Something went wrong.", e?.issues ? 422 : 500);
    }
  };
}
