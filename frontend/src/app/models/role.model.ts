export const ROLE_NAMES = ['User', 'Admin'] as const;

export type RoleName = (typeof ROLE_NAMES)[number];

export interface RoleDto {
  roleId: number;
  roleName: RoleName;
}
