import { Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { StorageService } from './storage.service';
import { AuthUser, LoginRequest } from '../models/auth.model';
import CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly USERS_KEY = 'users';
  private readonly CURRENT_USER_KEY = 'currentUser';
  private readonly SECRET_KEY = 'minimarket-secret-2024';

  currentUser = signal<AuthUser | null>(null);
  isAuthenticated = signal(false);

  private defaultUsers = [
    { username: 'admin', password: this.hashPassword('admin123'), role: 'admin' as const },
    { username: 'vendedor', password: this.hashPassword('vendedor123'), role: 'vendedor' as const }
  ];

  constructor(
    private storageService: StorageService,
    private router: Router
  ) {
    this.initializeUsers();
    this.loadCurrentUser();
  }

  private hashPassword(password: string): string {
    return CryptoJS.SHA256(password).toString();
  }

  private initializeUsers(): void {
    const users = this.storageService.getItem(this.USERS_KEY);
    if (!users) {
      this.storageService.setItem(this.USERS_KEY, this.defaultUsers);
    }
  }

  private loadCurrentUser(): void {
    const user = this.storageService.getItem<AuthUser>(this.CURRENT_USER_KEY);
    if (user) {
      this.currentUser.set(user);
      this.isAuthenticated.set(true);
    }
  }

  login(request: LoginRequest): boolean {
    const users = this.storageService.getItem<any[]>(this.USERS_KEY) || this.defaultUsers;
    const hashedPassword = this.hashPassword(request.password);

    const user = users.find((u:any) => u.username === request.username && u.password === hashedPassword);

    if (user) {
      const authUser: AuthUser = {
        id: user.username,
        username: user.username,
        role: user.role
      };
      this.currentUser.set(authUser);
      this.isAuthenticated.set(true);
      this.storageService.setItem(this.CURRENT_USER_KEY, authUser);
      return true;
    }

    return false;
  }

  logout(): void {
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    this.storageService.removeItem(this.CURRENT_USER_KEY);
    this.router.navigate(['/login']);
  }

  getCurrentUser(): AuthUser | null {
    return this.currentUser();
  }

  isAdmin(): boolean {
    return this.currentUser()?.role === 'admin';
  }

  canAccess(requiredRole: 'admin' | 'vendedor'): boolean {
    const user = this.currentUser();
    if (!user) return false;
    if (requiredRole === 'admin') return user.role === 'admin';
    return true;
  }
}
