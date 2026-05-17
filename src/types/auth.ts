// src/types/auth.ts

export type UserRole = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
  // Security: Last login tracking
  lastLoginAt?: string;
  // Security: Account status
  isActive?: boolean;
  // Security: Email verified status
  emailVerified?: boolean;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  // Security: Session expiry tracking
  sessionExpiresAt?: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
  // Security: Remember me option
  rememberMe?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role?: UserRole;
  // Security: Accept terms and conditions
  acceptTerms?: boolean;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<boolean>;
  register: (data: RegisterData) => Promise<boolean>;
  logout: () => void;
  isAdmin: () => boolean;
  // Security: Session management
  refreshSession: () => Promise<boolean>;
  // Security: Check if session is expired
  isSessionExpired: () => boolean;
}

// Security: Password validation rules
export interface PasswordValidation {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireNumbers: boolean;
  requireSpecialChars: boolean;
}

// Security: Rate limiting configuration
export interface RateLimitConfig {
  maxAttempts: number;
  windowMs: number;
  blockDurationMs: number;
}

// Security: Session configuration
export interface SessionConfig {
  maxAge: number; // in milliseconds
  extendOnActivity: boolean;
}

// Security: Default configurations
export const DEFAULT_PASSWORD_CONFIG: PasswordValidation = {
  minLength: 6,
  requireUppercase: false,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: false,
};

export const DEFAULT_RATE_LIMIT: RateLimitConfig = {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000, // 15 minutes
  blockDurationMs: 30 * 60 * 1000, // 30 minutes
};

export const DEFAULT_SESSION_CONFIG: SessionConfig = {
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  extendOnActivity: true,
};