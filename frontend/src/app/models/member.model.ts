export interface MemberDto {
  id: number;
  name: string;
  email: string;
  age: number;
}

export interface MemberCreateDto {
  name: string;
  email: string;
  age: number;
}
