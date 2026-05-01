import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthUser } from '../models/auth.model';
import { RoleName } from '../models/role.model';

type JwtPayload = Record<string, unknown>;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly tokenStorageKey = 'bookingSystemZBC.jwt';
  private readonly currentUserSubject = new BehaviorSubject<AuthUser | null>(this.readStoredUser());

  readonly currentUser$ = this.currentUserSubject.asObservable();

  get token(): string | null {
    return localStorage.getItem(this.tokenStorageKey);
  }

  get currentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  login(email: string, password: string): Observable<AuthUser> {
    const params = new HttpParams()
      .set('email', email)
      .set('password', password);

    return this.http
      .post(`${environment.apiUrl}/Authentication/login`, null, {
        params,
        responseType: 'text',
      })
      .pipe(
        tap((token) => localStorage.setItem(this.tokenStorageKey, token)),
        tap(token => console.log(token)),
        map((token) =>this.decodeToken(token)),
        tap((user) => this.currentUserSubject.next(user)),
      );
  }

  logout(): void {
    localStorage.removeItem(this.tokenStorageKey);
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    const token = this.token;
    if (!token) {
      return false;
    }

    const user = this.currentUserSubject.value ?? this.decodeToken(token);
    if (user.expiresAt && user.expiresAt * 1000 <= Date.now()) {
      this.logout();
      return false;
    }

    if (!this.currentUserSubject.value) {
      this.currentUserSubject.next(user);
    }

    return true;
  }

  hasRole(role: RoleName): boolean {
    return this.isAuthenticated() && !!this.currentUser?.roles.includes(role);
  }

  hasAnyRole(roles: RoleName[]): boolean {
    return this.isAuthenticated() && roles.some((role) => this.currentUser?.roles.includes(role));
  }

  getMemberId(): number | null {
    return this.isAuthenticated() ? this.currentUser?.memberId ?? null : null;
  }

  private readStoredUser(): AuthUser | null {
    const token = this.token;
    if (!token) {
      return null;
    }

    const user = this.decodeToken(token);
    if (user.expiresAt && user.expiresAt * 1000 <= Date.now()) {
      localStorage.removeItem(this.tokenStorageKey);
      return null;
    }

    return user;
  }

  private decodeToken(token: string): AuthUser {
    const payload = this.parseJwtPayload(token);
    const roles = this.readArrayClaim(payload, [
      'role',
      'roles',
      'http://schemas.microsoft.com/ws/2008/06/identity/claims/role',
    ]).filter(this.isSupportedRole);

    return {
      userId: this.readNumberClaim(payload, [
        'nameid',
        'sub',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
      ]),
      userName: this.readStringClaim(payload, [
        'unique_name',
        'name',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name',
      ]),
      email: this.readStringClaim(payload, [
        'email',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress',
      ]),
      memberId: this.readNumberClaim(payload, ['memberId']),
      roles,
      expiresAt: this.readNumberClaim(payload, ['exp']),
    };
  }

  private parseJwtPayload(token: string): JwtPayload {
    const payload = token.split('.')[1];
    if (!payload) {
      return {};
    }

    try {
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      const decoded = decodeURIComponent(
        atob(normalized)
          .split('')
          .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, '0')}`)
          .join(''),
      );
      return JSON.parse(decoded) as JwtPayload;
    } catch {
      return {};
    }
  }

  private readStringClaim(payload: JwtPayload, names: string[]): string | null {
    for (const name of names) {
      const value = payload[name];
      if (typeof value === 'string' && value.length > 0) {
        return value;
      }
    }

    return null;
  }

  private readNumberClaim(payload: JwtPayload, names: string[]): number | null {
    const value = this.readStringClaim(payload, names) ?? this.readRawClaim(payload, names);
    if (typeof value === 'number') {
      return Number.isFinite(value) ? value : null;
    }

    if (typeof value === 'string' && value.trim().length > 0) {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : null;
    }

    return null;
  }

  private readArrayClaim(payload: JwtPayload, names: string[]): string[] {
    const value = this.readRawClaim(payload, names);
    if (Array.isArray(value)) {
      return value.filter((item): item is string => typeof item === 'string');
    }

    return typeof value === 'string' && value.length > 0 ? [value] : [];
  }

  private readRawClaim(payload: JwtPayload, names: string[]): unknown {
    for (const name of names) {
      if (Object.prototype.hasOwnProperty.call(payload, name)) {
        return payload[name];
      }
    }

    return null;
  }

  private isSupportedRole(role: string): role is RoleName {
    return role === 'Admin' || role === 'User';
  }
}
