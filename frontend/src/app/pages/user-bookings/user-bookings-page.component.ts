import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { finalize, map } from 'rxjs';
import { BookingDto } from '../../models/booking.model';
import { AuthService } from '../../services/auth.service';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-user-bookings-page',
  standalone: true,
  imports: [DatePipe, MatButtonModule, MatSnackBarModule, MatTableModule],
  templateUrl: './user-bookings-page.component.html',
  styleUrl: './user-bookings-page.component.css',
})
export class UserBookingsPageComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly bookingService = inject(BookingService);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['activityName', 'sessionStartTimeUtc', 'createdAtUtc', 'actions'];
  bookings: BookingDto[] = [];
  isLoading = false;

  ngOnInit(): void {
    this.loadBookings();
  }

  loadBookings(): void {
    const memberId = this.authService.getMemberId();
    if (!memberId) {
      this.bookings = [];
      return;
    }

    this.isLoading = true;
    this.bookingService
      .getBookings()
      .pipe(
        map((bookings) => bookings.filter((booking) => booking.memberId === memberId)),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (bookings) => (this.bookings = bookings),
        error: () => this.snackBar.open('Could not load bookings.', 'Close', { duration: 3500 }),
      });
  }

  cancelBooking(booking: BookingDto): void {
    if (!window.confirm(`Cancel ${booking.activityName}?`)) {
      return;
    }

    this.bookingService.deleteBooking(booking.id).subscribe({
      next: () => {
        this.snackBar.open('Booking cancelled.', 'Close', { duration: 2500 });
        this.loadBookings();
      },
      error: () => this.snackBar.open('Could not cancel booking.', 'Close', { duration: 3500 }),
    });
  }
}
