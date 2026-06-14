export interface AuthUser {
  id: string;
  username: string;
  role: 'admin' | 'vendedor';
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}
