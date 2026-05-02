export const AppRole = {
  user: "user",
  agent: "agent",
  admin: "admin"
} as const;

export type AppRole = (typeof AppRole)[keyof typeof AppRole];

export function isRole(value: unknown): value is AppRole {
  return value === "user" || value === "agent" || value === "admin";
}

export function hasAtLeastRole(role: AppRole, required: AppRole) {
  const rank: Record<AppRole, number> = { user: 1, agent: 2, admin: 3 };
  return rank[role] >= rank[required];
}

