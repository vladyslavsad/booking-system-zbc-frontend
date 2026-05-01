import { DatePipe } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { catchError, finalize, forkJoin, of } from 'rxjs';
import { ACTIVITY_TYPE_LABELS, ActivityDto, ActivityType } from '../../models/activity.model';
import { LocationDto } from '../../models/location.model';
import { ActivitySessionDto } from '../../models/session.model';
import { ActivityService } from '../../services/activity.service';
import { AuthService } from '../../services/auth.service';
import { BookingService } from '../../services/booking.service';

@Component({
  selector: 'app-activity-schedule-page',
  standalone: true,
  imports: [
    DatePipe,
    FormsModule,
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    ReactiveFormsModule,
  ],
  templateUrl: './activity-schedule-page.component.html',
  styleUrl: './activity-schedule-page.component.css',
})
export class ActivitySchedulePageComponent implements OnInit {
  private readonly activityService = inject(ActivityService);
  private readonly authService = inject(AuthService);
  private readonly bookingService = inject(BookingService);
  private readonly formBuilder = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly snackBar = inject(MatSnackBar);

  readonly activityTypeOptions = Object.entries(ACTIVITY_TYPE_LABELS).map(([value, label]) => ({
    value: Number(value) as ActivityType,
    label,
  }));

  readonly sessionForm = this.formBuilder.group({
    activityId: this.formBuilder.control<number | null>(null, Validators.required),
    locationId: this.formBuilder.control<number | null>(null, Validators.required),
    startTimeUtc: this.formBuilder.nonNullable.control('', Validators.required),
    endTimeUtc: this.formBuilder.nonNullable.control('', Validators.required),
    notes: this.formBuilder.control<string | null>(null),
  });

  sessions: ActivitySessionDto[] = [];
  activities: ActivityDto[] = [];
  locations: LocationDto[] = [];
  selectedActivityType: ActivityType | '' = '';
  selectedDate = '';
  isLoading = false;
  isSavingSession = false;
  activeBookingSessionId: number | null = null;

  ngOnInit(): void {
    this.loadSchedule();
  }

  get canManageSessions(): boolean {
    return this.authService.hasRole('Admin');
  }

  get canUseActivityTypeFilter(): boolean {
    return this.activities.length > 0;
  }

  get filteredSessions(): ActivitySessionDto[] {
    return [...this.sessions]
      .filter((session) => this.matchesSelectedDate(session))
      .filter((session) => this.matchesSelectedActivityType(session))
      .sort((a, b) => new Date(a.startTimeUtc).getTime() - new Date(b.startTimeUtc).getTime());
  }

  loadSchedule(): void {
    this.isLoading = true;

    const activities$ = this.canManageSessions
      ? this.activityService.getActivities().pipe(catchError(() => of([] as ActivityDto[])))
      : of([] as ActivityDto[]);
    const locations$ = this.canManageSessions
      ? this.activityService.getLocations().pipe(catchError(() => of([] as LocationDto[])))
      : of([] as LocationDto[]);

    forkJoin({
      sessions: this.activityService.getSessions(),
      activities: activities$,
      locations: locations$,
    })
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: ({ sessions, activities, locations }) => {
          this.sessions = sessions;
          this.activities = activities;
          this.locations = locations;
        },
        error: () => this.snackBar.open('Could not load activity sessions.', 'Close', { duration: 3500 }),
      });
  }

  bookSession(session: ActivitySessionDto): void {
    if (!this.authService.isAuthenticated()) {
      void this.router.navigate(['/login'], {
        queryParams: {
          returnUrl: '/activities',
        },
      });
      return;
    }

    const memberId = this.authService.getMemberId();
    if (!memberId) {
      this.snackBar.open('This account cannot create member bookings.', 'Close', { duration: 3500 });
      return;
    }

    this.activeBookingSessionId = session.id;
    this.bookingService
      .createBooking({
        memberId,
        activitySessionId: session.id,
      })
      .pipe(finalize(() => (this.activeBookingSessionId = null)))
      .subscribe({
        next: () => {
          this.snackBar.open('Booking created.', 'Close', { duration: 2500 });
          this.loadSchedule();
        },
        error: () => this.snackBar.open('Could not create booking.', 'Close', { duration: 3500 }),
      });
  }

  createSession(): void {
    if (this.sessionForm.invalid) {
      this.sessionForm.markAllAsTouched();
      return;
    }

    const formValue = this.sessionForm.getRawValue();
    const activityId = formValue.activityId;
    const locationId = formValue.locationId;

    if (!activityId || !locationId) {
      return;
    }

    this.isSavingSession = true;
    this.activityService
      .createSession({
        activityId,
        locationId,
        startTimeUtc: new Date(formValue.startTimeUtc).toISOString(),
        endTimeUtc: new Date(formValue.endTimeUtc).toISOString(),
        notes: formValue.notes?.trim() || null,
      })
      .pipe(finalize(() => (this.isSavingSession = false)))
      .subscribe({
        next: () => {
          this.sessionForm.reset();
          this.snackBar.open('Session created.', 'Close', { duration: 2500 });
          this.loadSchedule();
        },
        error: () => this.snackBar.open('Could not create session.', 'Close', { duration: 3500 }),
      });
  }

  deleteSession(session: ActivitySessionDto): void {
    if (!window.confirm(`Delete ${session.activityName}?`)) {
      return;
    }

    this.activityService.deleteSession(session.id).subscribe({
      next: () => {
        this.snackBar.open('Session deleted.', 'Close', { duration: 2500 });
        this.loadSchedule();
      },
      error: () => this.snackBar.open('Could not delete session.', 'Close', { duration: 3500 }),
    });
  }

  availableSlots(session: ActivitySessionDto): number {
    return Math.max(session.capacity - session.bookingCount, 0);
  }

  activityTypeLabel(session: ActivitySessionDto): string | null {
    const activity = this.activities.find((item) => item.id === session.activityId);
    return activity ? ACTIVITY_TYPE_LABELS[activity.type] : null;
  }

  private matchesSelectedDate(session: ActivitySessionDto): boolean {
    if (!this.selectedDate) {
      return true;
    }

    return session.startTimeUtc.slice(0, 10) === this.selectedDate;
  }

  private matchesSelectedActivityType(session: ActivitySessionDto): boolean {
    if (this.selectedActivityType === '') {
      return true;
    }

    const activity = this.activities.find((item) => item.id === session.activityId);
    return activity?.type === this.selectedActivityType;
  }
}
