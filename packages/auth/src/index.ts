import { db } from "@shop-app/db";
import { countUsers } from "@shop-app/db/cms";
import * as schema from "@shop-app/db/schema/auth";
import { env } from "@shop-app/env/server";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",

    schema: schema,
  }),
  trustedOrigins: [env.CORS_ORIGIN],
  emailAndPassword: {
    enabled: true,
  },
  user: {
    // `input: false` stops anyone from choosing their own role when signing up.
    additionalFields: { role: { type: "string", defaultValue: "editor", input: false } },
  },
  databaseHooks: {
    user: {
      create: {
        // Accounts can edit the shop, so only the first sign-up is open; it becomes the
        // admin. Admins add everyone else from the Team page.
        before: async (user) => {
          if ((await countUsers()) > 0) {
            throw new APIError("FORBIDDEN", { message: "Sign-up is closed. Ask an admin to add you." });
          }
          return { data: { ...user, role: "admin" } };
        },
      },
    },
  },
  plugins: [nextCookies()],
});
