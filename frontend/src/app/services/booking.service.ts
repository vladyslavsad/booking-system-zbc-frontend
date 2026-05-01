import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { BookingCreateDto, BookingDto } from '../models/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly http = inject(HttpClient);
  private readonly bookingsUrl = `${environment.apiUrl}/Bookings`;

  getBookings(): Observable<BookingDto[]> {
    return this.http.get<BookingDto[]>(this.bookingsUrl);
  }

  getBooking(id: number): Observable<BookingDto> {
    return this.http.get<BookingDto>(`${this.bookingsUrl}/getById/${id}`);
  }

  createBooking(request: BookingCreateDto): Observable<BookingDto> {
    return this.http.post<BookingDto>(this.bookingsUrl, request);
  }

  deleteBooking(id: number): Observable<void> {
    return this.http.delete<void>(`${this.bookingsUrl}/delete/${id}`);
  }
}
