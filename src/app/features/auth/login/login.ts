import { Component, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
   username = signal('');
  password = signal('');
  error = signal('');
  isLoading = signal(false);

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  onLogin(): void {
    this.error.set('');
    this.isLoading.set(true);

    const success = this.authService.login({
      username: this.username(),
      password: this.password()
    });

    if (success) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error.set('Usuario o contraseña incorrectos');
    }

    this.isLoading.set(false);
  }

  fillDemo(role: 'admin' | 'vendedor'): void {
    if (role === 'admin') {
      this.username.set('admin');
      this.password.set('admin123');
    } else {
      this.username.set('vendedor');
      this.password.set('vendedor123');
    }
  }
}
