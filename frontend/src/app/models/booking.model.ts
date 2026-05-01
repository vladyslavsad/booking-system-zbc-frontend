export interface BookingDto {
  id: number;
  memberId: number;
  memberName: string;
  activitySessionId: number;
  activityName: string;
  sessionStartTimeUtc: string;
  createdAtUtc: string;
}

export interface BookingCreateDto {
  memberId: number;
  activitySessionId: number;
}
