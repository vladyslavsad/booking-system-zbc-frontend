import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { finalize } from 'rxjs';
import { BookingDto } from '../../models/booking.model';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-admin-bookings-page',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatTableModule,
  ],
  templateUrl: './admin-bookings-page.component.html',
  styleUrl: './admin-bookings-page.component.css',
})
export class AdminBookingsPageComponent implements OnInit {
  private readonly bookingService = inject(BookingService);
  private readonly snackBar = inject(MatSnackBar);

  readonly displayedColumns = ['memberName', 'activityName', 'sessionStartTimeUtc', 'createdAtUtc', 'actions'];
  bookings: BookingDto[] = [];
  userFilter = '';
  activityFilter = '';
  selectedDate = '';
  isLoading = false;

  ngOnInit(): void {
    this.loadBookings();
  }

  get filteredBookings(): BookingDto[] {
    const userFilter = this.userFilter.trim().toLowerCase();
    const activityFilter = this.activityFilter.trim().toLowerCase();

    return this.bookings
      .filter((booking) => !userFilter || booking.memberName.toLowerCase().includes(userFilter))
      .filter((booking) => !activityFilter || booking.activityName.toLowerCase().includes(activityFilter))
      .filter((booking) => !this.selectedDate || booking.sessionStartTimeUtc.slice(0, 10) === this.selectedDate)
      .sort((a, b) => new Date(a.sessionStartTimeUtc).getTime() - new Date(b.sessionStartTimeUtc).getTime());
  }

  loadBookings(): void {
    this.isLoading = true;
    this.bookingService
      .getBookings()
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (bookings) => (this.bookings = bookings),
        error: () => this.snackBar.open('Could not load bookings.', 'Close', { duration: 3500 }),
      });
  }

  deleteBooking(booking: BookingDto): void {
    if (!window.confirm(`Delete booking for ${booking.memberName}?`)) {
      return;
    }

    this.bookingService.deleteBooking(booking.id).subscribe({
      next: () => {
        this.snackBar.open('Booking deleted.', 'Close', { duration: 2500 });
        this.loadBookings();
      },
      error: () => this.snackBar.open('Could not delete booking.', 'Close', { duration: 3500 }),
    });
  }
}
