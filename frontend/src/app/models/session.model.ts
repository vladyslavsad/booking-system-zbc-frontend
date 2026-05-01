export interface ActivitySessionDto {
  id: number;
  activityId: number;
  activityName: string;
  locationId: number;
  locationName: string;
  startTimeUtc: string;
  endTimeUtc: string;
  notes: string | null;
  bookingCount: number;
  capacity: number;
}

export interface ActivitySessionCreateDto {
  activityId: number;
  locationId: number;
  startTimeUtc: string;
  endTimeUtc: string;
  notes: string | null;
}
