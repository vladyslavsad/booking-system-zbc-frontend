import { MemberDto } from './member.model';
import { RoleDto } from './role.model';

export interface UserDto {
  id: number;
  userName: string;
  email: string;
  firstName: string;
  surname: string;
  memberId: number | null;
  member: MemberDto | null;
  roles: RoleDto[];
}

export interface UserCreateDto {
  userName: string;
  email: string;
  password: string;
  firstName: string;
  surname: string;
  age: number;
  memberId: number | null;
}
