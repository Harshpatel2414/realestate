import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "./auth";

/** Server-side guard for every admin action/route (middleware is the first line, this is the second). */
export async function requireAdmin() {
  const session = await verifySession((await cookies()).get(SESSION_COOKIE)?.value);
  if (!session) throw new Error("Unauthorized");
  return session;
}
