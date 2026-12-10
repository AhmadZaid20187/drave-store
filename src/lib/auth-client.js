"use client";

import { createAuthClient } from "better-auth/react";

// Better Auth client for React components: signIn, signUp, signOut, useSession.
// It talks to /api/auth on the same site, so no base URL is needed.
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
