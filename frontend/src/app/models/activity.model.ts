export enum ActivityType {
  Swimming = 1,
  Climbing = 2,
  Yoga = 3,
}

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  [ActivityType.Swimming]: 'Swimming',
  [ActivityType.Climbing]: 'Climbing',
  [ActivityType.Yoga]: 'Yoga',
};

export interface ActivityDto {
  id: number;
  name: string;
  type: ActivityType;
  maxParticipants: number;
  price: number;
  additionalInfoField1: string | null;
  level: string | null;
}

export interface ActivityCreateDto {
  name: string;
  type: ActivityType;
  maxParticipants: number;
  price: number;
  additionalInfoField1: string | null;
  level: string | null;
}
