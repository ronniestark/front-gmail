import { Service, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { decodeJwt, readUsername } from './jwt';

interface Session {
  readonly token: string;
  readonly username: string;
  readonly expiresAt: number; // epoch ms
}

export type LogoutReason = 'manual' | 'expired' | 'unauthorized';

const STORAGE_KEY = 'mailsort.session';
const MAX_TIMEOUT_MS = 2_147_483_647; // límite de setTimeout (~24 días)

@Service()
export class AuthStore {
  private readonly router = inject(Router);
  private readonly session = signal<Session | null>(readStoredSession());
  private expiryTimer: ReturnType<typeof setTimeout> | undefined;

  readonly isAuthenticated = computed(() => this.session() !== null);
  readonly username = computed(() => this.session()?.username ?? '');
  readonly token = computed(() => this.session()?.token ?? null);

  constructor() {
    this.scheduleExpiry();
  }

  /** true si hay sesión y el token no ha vencido (se evalúa en el momento). */
  isSessionValid(): boolean {
    const current = this.session();
    return current !== null && current.expiresAt > Date.now();
  }

  /** Guarda la sesión después de un login exitoso. */
  start(token: string, typedUsername: string, expiresAtUtc: string): void {
    const payload = decodeJwt(token);
    const expiresAt = payload?.exp ? payload.exp * 1000 : Date.parse(expiresAtUtc);

    if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
      throw new Error('La API devolvió un token vencido o inválido.');
    }

    const next: Session = { token, username: readUsername(payload) ?? typedUsername, expiresAt };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    this.session.set(next);
    this.scheduleExpiry();
  }

  logout(reason: LogoutReason = 'manual'): void {
    clearTimeout(this.expiryTimer);
    sessionStorage.removeItem(STORAGE_KEY);
    this.session.set(null);
    void this.router.navigate(['/login'], {
      queryParams: reason === 'manual' ? {} : { reason },
    });
  }

  private scheduleExpiry(): void {
    clearTimeout(this.expiryTimer);
    const current = this.session();
    if (!current) return;
    const ms = Math.min(Math.max(current.expiresAt - Date.now(), 0), MAX_TIMEOUT_MS);
    this.expiryTimer = setTimeout(() => this.logout('expired'), ms);
  }
}

function readStoredSession(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Session>;
    const valid =
      typeof parsed.token === 'string' &&
      typeof parsed.username === 'string' &&
      typeof parsed.expiresAt === 'number' &&
      parsed.expiresAt > Date.now();
    if (!valid) {
      sessionStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed as Session;
  } catch {
    sessionStorage.removeItem(STORAGE_KEY);
    return null;
  }
}