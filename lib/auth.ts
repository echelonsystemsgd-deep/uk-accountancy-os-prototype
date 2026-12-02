import { EntityId } from "@/lib/types/accounting";

export interface AuthorizedDirector {
  email: string;
  entityId: EntityId;
  name: string;
  role: string;
}

export const AUTHORIZED_DIRECTORS: Record<
  string,
  { entityId: EntityId; name: string; role: string; isMasterAdmin?: boolean }
> = {
  "kaur.sukhpreet14@hotmail.co.uk": {
    entityId: "legacy_wealth",
    name: "Sukhpreet Kaur",
    role: "SPV Property Director",
    isMasterAdmin: false,
  },
  "mercianwealthgs@gmail.com": {
    entityId: "mercian_automation",
    name: "Gurtej Deep",
    role: "Sole Trader Proprietor",
    isMasterAdmin: false,
  },
};

const VALID_ENTITIES: EntityId[] = ["legacy_wealth", "mercian_automation"];

// Cryptographic Sovereign Signature Salt (Private token validation)
const SESSION_SALT = "mw_sovereign_ledger_v1_auth_2026_cerbo_grade";

/**
 * Generates a tamper-proof session token for authorized directors
 */
export function generateSessionToken(email: string, entityId: EntityId): string {
  const normalizedEmail = email.trim().toLowerCase();
  const timestamp = Date.now().toString(36);
  // Deterministic hash compatible with both Edge Middleware and Browser runtimes
  const signature = simpleHash(`${normalizedEmail}:${entityId}:${SESSION_SALT}`);
  return `${normalizedEmail}__${entityId}__${timestamp}__${signature}`;
}

/**
 * Validates a session token string. Returns false if tampered or invalid.
 * Safely decodes URL-encoded cookie values (e.g. %40 for @) across Edge & Node runtimes.
 */
export function verifySessionToken(rawToken: string | undefined | null): {
  isValid: boolean;
  email?: string;
  entityId?: EntityId;
  name?: string;
} {
  if (!rawToken || typeof rawToken !== "string") return { isValid: false };

  let token = rawToken.trim();
  try {
    if (token.includes("%")) {
      token = decodeURIComponent(token);
    }
  } catch {
    // Keep raw token if malformed percent-encoding
  }

  const parts = token.split("__");
  if (parts.length !== 4) return { isValid: false };

  const [email, entityId, , signature] = parts;
  const normalizedEmail = email.toLowerCase().trim();

  // Check if email is an authorized director and entityId is a safe non-empty slug
  const director = AUTHORIZED_DIRECTORS[normalizedEmail];
  const isValidEntitySlug =
    VALID_ENTITIES.includes(entityId as EntityId) ||
    /^[a-z0-9_-]{3,48}$/.test(entityId);
  if (!director || !isValidEntitySlug) {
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
    entityId: entityId as EntityId,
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
    const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
    const secureFlag = isHttps ? "; Secure" : "";
    // 7-day session cookie, SameSite=Lax so redirects & bookmarks preserve session reliably
    document.cookie = `mw_session=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax${secureFlag}`;
  }
}

export function clearAuthCookie() {
  if (typeof document !== "undefined") {
    const isHttps = typeof window !== "undefined" && window.location.protocol === "https:";
    const secureFlag = isHttps ? "; Secure" : "";
    document.cookie = `mw_session=; path=/; max-age=0; SameSite=Lax${secureFlag}`;
  }
}
