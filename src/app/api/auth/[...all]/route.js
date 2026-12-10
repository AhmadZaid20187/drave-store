import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// Better Auth's API: sign-up, sign-in, sign-out, session and so on all live
// under /api/auth/*. Better Auth handles the routing itself.
export const { GET, POST } = toNextJsHandler(auth);
