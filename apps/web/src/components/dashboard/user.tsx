"use client";

import { createContext, use, type ReactNode } from "react";

type User = { id: string; name: string; email: string; role: string };
const UserContext = createContext<User | null>(null);

export const DashboardUser = ({ user, children }: { user: User; children: ReactNode }) => (
  <UserContext value={user}>{children}</UserContext>
);

export function useDashboardUser() {
  const user = use(UserContext);
  if (!user) throw new Error("useDashboardUser must be used inside the dashboard");
  return user;
}
