import { RoleName } from './role.model';

export interface AuthUser {
  userId: number | null;
  userName: string | null;
  email: string | null;
  memberId: number | null;
  roles: RoleName[];
  expiresAt: number | null;
}
