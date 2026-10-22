"use client";

import { createAuthClient } from "better-auth/react";

/** Browser side of the staff login (sign in, sign out, password reset). */
export const authClient = createAuthClient();
