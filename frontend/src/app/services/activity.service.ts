import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { ActivityCreateDto, ActivityDto } from '../models/activity.model';
import { LocationDto } from '../models/location.model';
import { ActivitySessionCreateDto, ActivitySessionDto } from '../models/session.model';

@Injectable({ providedIn: 'root' })
export class ActivityService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl;

  getActivities(): Observable<ActivityDto[]> {
    return this.http.get<ActivityDto[]>(`${this.apiUrl}/Activities`);
  }

  getActivity(id: number): Observable<ActivityDto> {
    return this.http.get<ActivityDto>(`${this.apiUrl}/Activities/getById/${id}`);
  }

  createActivity(request: ActivityCreateDto): Observable<ActivityDto> {
    return this.http.post<ActivityDto>(`${this.apiUrl}/Activities`, request);
  }

  deleteActivity(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/Activities/delete/${id}`);
  }

  getSessions(): Observable<ActivitySessionDto[]> {
    return this.http.get<ActivitySessionDto[]>(`${this.apiUrl}/Sessions`);
  }

  getSession(id: number): Observable<ActivitySessionDto> {
    return this.http.get<ActivitySessionDto>(`${this.apiUrl}/Sessions/getById/${id}`);
  }

  createSession(request: ActivitySessionCreateDto): Observable<ActivitySessionDto> {
    return this.http.post<ActivitySessionDto>(`${this.apiUrl}/Sessions`, request);
  }

  deleteSession(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/Sessions/delete/${id}`);
  }

  getLocations(): Observable<LocationDto[]> {
    return this.http.get<LocationDto[]>(`${this.apiUrl}/Locations/getAll`);
  }
}
