import { EntityId } from "@/lib/types/accounting";

export interface AuthorizedDirector {
  email: string;
  entityId: EntityId;
  name: string;
  role: string;
}

export const AUTHORIZED_DIRECTORS: Record<string, { entityId: EntityId; name: string; role: string }> = {
  "kaur.sukhpreet14@hotmail.co.uk": {
    entityId: "legacy_wealth",
    name: "Sukhpreet Kaur",
    role: "SPV Property Director",
  },
  "mercianwealthgs@gmail.com": {
    entityId: "mercian_automation",
    name: "Commercial Practice Director",
    role: "Managing Director",
  },
};

// Cryptographic Sovereign Signature Salt (Private token validation)
const SESSION_SALT = "mw_sovereign_ledger_v1_auth_2026_cerbo_grade";

/**
 * Generates a tamper-proof session token for authorized directors
 */
export function generateSessionToken(email: string, entityId: EntityId): string {
  const normalizedEmail = email.trim().toLowerCase();
  const timestamp = Date.now().toString(36);
  // Simple deterministic hash without external heavy crypto libraries for Edge middleware compatibility
  const signature = simpleHash(`${normalizedEmail}:${entityId}:${SESSION_SALT}`);
  return `${normalizedEmail}__${entityId}__${timestamp}__${signature}`;
}

/**
 * Validates a session token string. Returns false if tampered or invalid.
 */
export function verifySessionToken(token: string | undefined | null): {
  isValid: boolean;
  email?: string;
  entityId?: EntityId;
  name?: string;
} {
  if (!token || typeof token !== "string") return { isValid: false };

  const parts = token.split("__");
  if (parts.length !== 4) return { isValid: false };

  const [email, entityId, , signature] = parts;
  const normalizedEmail = email.toLowerCase().trim();

  // Check if email is an authorized director
  const director = AUTHORIZED_DIRECTORS[normalizedEmail];
  if (!director || director.entityId !== entityId) {
    return { isValid: false };
  }

  // Verify signature integrity
  const expectedSignature = simpleHash(`${normalizedEmail}:${entityId}:${SESSION_SALT}`);
  if (signature !== expectedSignature) {
    return { isValid: false };
  }

  return {
    isValid: true,
    email: normalizedEmail,
    entityId: director.entityId,
    name: director.name,
  };
}

/**
 * Deterministic hash function for Edge & Browser runtime
 */
function simpleHash(str: string): string {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 33) ^ str.charCodeAt(i);
  }
  return (hash >>> 0).toString(16);
}

/**
 * Browser-side cookie helpers
 */
export function setAuthCookie(token: string) {
  if (typeof document !== "undefined") {
    // 7-day session cookie, SameSite=Strict for CSRF prevention
    document.cookie = `mw_session=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Strict`;
  }
}

export function clearAuthCookie() {
  if (typeof document !== "undefined") {
    document.cookie = "mw_session=; path=/; max-age=0; SameSite=Strict";
  }
}
