import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { catchError, finalize, forkJoin, map, of, switchMap } from 'rxjs';
import { RoleDto, RoleName } from '../../models/role.model';
import { UserDto } from '../../models/user.model';
import { RoleService } from '../../services/role.service';
import { UserService } from '../../services/user.service';

interface AdminUserRow {
  user: UserDto;
  roles: RoleDto[];
  selectedRole: RoleName;
  isSavingRole: boolean;
}

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [
    MatButtonModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatTableModule,
    ReactiveFormsModule,
  ],
  templateUrl: './admin-dashboard-page.component.html',
  styleUrl: './admin-dashboard-page.component.css',
})
export class AdminDashboardPageComponent implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly roleService = inject(RoleService);
  private readonly snackBar = inject(MatSnackBar);
  private readonly userService = inject(UserService);

  readonly displayedColumns = ['userName', 'email', 'name', 'memberId', 'roles', 'roleEditor', 'actions'];
  readonly availableRoles = this.roleService.availableRoles;
  readonly createForm = this.formBuilder.group({
    userName: this.formBuilder.nonNullable.control('', Validators.required),
    email: this.formBuilder.nonNullable.control('', [Validators.required, Validators.email]),
    password: this.formBuilder.nonNullable.control('', [Validators.required, Validators.minLength(6)]),
    firstName: this.formBuilder.nonNullable.control('', Validators.required),
    surname: this.formBuilder.nonNullable.control('', Validators.required),
    age: this.formBuilder.nonNullable.control(18, [Validators.required, Validators.min(1), Validators.max(150)]),
    memberId: this.formBuilder.control<number | null>(null),
  });

  rows: AdminUserRow[] = [];
  isLoading = false;
  isCreating = false;

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.userService
      .getUsers()
      .pipe(
        switchMap((users) => {
          if (users.length === 0) {
            return of([] as AdminUserRow[]);
          }

          return forkJoin(
            users.map((user) =>
              this.roleService.getUserRoles(user.id).pipe(
                catchError(() => of([] as RoleDto[])),
                map((roles) => this.toRow(user, roles)),
              ),
            ),
          );
        }),
        finalize(() => (this.isLoading = false)),
      )
      .subscribe({
        next: (rows) => (this.rows = rows),
        error: () => this.snackBar.open('Could not load users.', 'Close', { duration: 3500 }),
      });
  }

  createUser(): void {
    if (this.createForm.invalid) {
      this.createForm.markAllAsTouched();
      return;
    }

    const formValue = this.createForm.getRawValue();
    this.isCreating = true;
    this.userService
      .createUser({
        userName: formValue.userName,
        email: formValue.email,
        password: formValue.password,
        firstName: formValue.firstName,
        surname: formValue.surname,
        age: Number(formValue.age),
        memberId: formValue.memberId ? Number(formValue.memberId) : null,
      })
      .pipe(finalize(() => (this.isCreating = false)))
      .subscribe({
        next: () => {
          this.createForm.reset({
            userName: '',
            email: '',
            password: '',
            firstName: '',
            surname: '',
            age: 18,
            memberId: null,
          });
          this.snackBar.open('User created.', 'Close', { duration: 2500 });
          this.loadUsers();
        },
        error: () => this.snackBar.open('Could not create user.', 'Close', { duration: 3500 }),
      });
  }

  updateRole(row: AdminUserRow): void {
    row.isSavingRole = true;
    this.roleService
      .setSingleRole(row.user.id, row.selectedRole, row.roles)
      .pipe(finalize(() => (row.isSavingRole = false)))
      .subscribe({
        next: () => {
          this.snackBar.open('Role updated.', 'Close', { duration: 2500 });
          this.loadUsers();
        },
        error: () => this.snackBar.open('Could not update role.', 'Close', { duration: 3500 }),
      });
  }

  deleteUser(row: AdminUserRow): void {
    if (!window.confirm(`Delete ${row.user.email}?`)) {
      return;
    }

    this.userService.deleteUser(row.user.id).subscribe({
      next: () => {
        this.snackBar.open('User deleted.', 'Close', { duration: 2500 });
        this.loadUsers();
      },
      error: () => this.snackBar.open('Could not delete user.', 'Close', { duration: 3500 }),
    });
  }

  roleList(row: AdminUserRow): string {
    return row.roles.map((role) => role.roleName).join(', ') || 'None';
  }

  private toRow(user: UserDto, roles: RoleDto[]): AdminUserRow {
    return {
      user: {
        ...user,
        roles,
      },
      roles,
      selectedRole: roles[0]?.roleName ?? 'User',
      isSavingRole: false,
    };
  }
}
