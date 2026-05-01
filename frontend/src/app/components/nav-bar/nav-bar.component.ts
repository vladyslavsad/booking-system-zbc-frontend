import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-nav-bar',
  standalone: true,
  imports: [AsyncPipe, MatButtonModule, MatToolbarModule, RouterLink, RouterLinkActive],
  templateUrl: './nav-bar.component.html',
  styleUrl: './nav-bar.component.css',
})
export class NavBarComponent {
  private readonly router = inject(Router);
  readonly authService = inject(AuthService);
  readonly user$ = this.authService.currentUser$;

  logout(): void {
    this.authService.logout();
    void this.router.navigate(['/login']);
  }
}
