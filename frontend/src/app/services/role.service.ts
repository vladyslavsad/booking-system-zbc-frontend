import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, of } from 'rxjs';
import { environment } from '../../environments/environment';
import { ROLE_NAMES, RoleDto, RoleName } from '../models/role.model';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly http = inject(HttpClient);
  private readonly rolesUrl = `${environment.apiUrl}/Roles`;

  readonly availableRoles = ROLE_NAMES;

  getUserRoles(userId: number): Observable<RoleDto[]> {
    return this.http.get<RoleDto[]>(`${this.rolesUrl}/users/${userId}/roles`);
  }

  assignRole(userId: number, roleName: RoleName): Observable<void> {
    return this.http.post<void>(`${this.rolesUrl}/users/${userId}/roles/${roleName}`, null);
  }

  removeRole(userId: number, roleName: RoleName): Observable<void> {
    return this.http.delete<void>(`${this.rolesUrl}/users/${userId}/roles/${roleName}`);
  }

  setSingleRole(userId: number, roleName: RoleName, currentRoles: RoleDto[]): Observable<void> {
    const current = new Set(currentRoles.map((role) => role.roleName));
    const updates: Observable<void>[] = [];

    if (!current.has(roleName)) {
      updates.push(this.assignRole(userId, roleName));
    }

    for (const existingRole of ROLE_NAMES) {
      if (existingRole !== roleName && current.has(existingRole)) {
        updates.push(this.removeRole(userId, existingRole));
      }
    }

    return updates.length > 0 ? forkJoin(updates).pipe(map(() => void 0)) : of(void 0);
  }
}
