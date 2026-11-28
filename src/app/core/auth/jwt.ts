export interface JwtPayload {
  readonly sub?: string;
  readonly exp?: number;
  readonly [claim: string]: unknown;
}

export function decodeJwt(token: string): JwtPayload | null {
  const part = token.split('.')[1];
  if (!part) return null;
  try {
    const base64 = part
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .padEnd(Math.ceil(part.length / 4) * 4, '=');
    const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes)) as JwtPayload;
  } catch {
    return null;
  }
}

// .NET escribe ClaimTypes.Name como "unique_name" en el JWT
const NAME_CLAIMS = [
  'unique_name',
  'name',
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
] as const;

export function readUsername(payload: JwtPayload | null): string | null {
  for (const claim of NAME_CLAIMS) {
    const value = payload?.[claim];
    if (typeof value === 'string' && value.length > 0) return value;
  }
  return null;
}