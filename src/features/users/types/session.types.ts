import type { ProfileOwner } from "./profile.types";

export interface ActiveSession {
  id: string;
  current: boolean;

  startedAt: string | null;
  refreshedAt: string | null;
  expiresAt: string;

  userAgent: string | null;
}

export interface RevokeSessionInput {
  owner: ProfileOwner;
  sessionId: string;
}

export interface SessionDevice {
  browser: string;
  os: string;
  type: "desktop" | "mobile" | "tablet" | "unknown";
}
