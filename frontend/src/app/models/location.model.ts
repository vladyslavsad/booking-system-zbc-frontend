export interface LocationDto {
  id: number;
  name: string;
  description: string | null;
  isAvailable: boolean;
  capacity: number;
}

export interface LocationCreateDto {
  name: string;
  description: string | null;
  capacity: number;
}
