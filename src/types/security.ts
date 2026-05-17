// src/types/security.ts

import { UserRole } from "./auth";

// Security event types
export type SecurityEventType = 
  | 'LOGIN_SUCCESS'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'REGISTRATION'
  | 'PASSWORD_CHANGE'
  | 'PASSWORD_RESET_REQUEST'
  | 'PASSWORD_RESET_COMPLETE'
  | 'EMAIL_CHANGE'
  | 'PROFILE_UPDATE'
  | 'SUSPICIOUS_ACTIVITY'
  | 'RATE_LIMIT_EXCEEDED'
  | 'INVALID_TOKEN'
  | 'SESSION_EXPIRED';

// Security log entry
export interface SecurityLog {
  id: string;
  userId?: string;
  eventType: SecurityEventType;
  ipAddress?: string;
  userAgent?: string;
  timestamp: string;
  details?: Record<string, any>;
  success: boolean;
}

// CSRF Token
export interface CSRFToken {
  token: string;
  expiresAt: string;
  createdAt: string;
}

// API Key for external access (if needed)
export interface APIKey {
  id: string;
  userId: string;
  name: string;
  key: string;
  permissions: string[];
  expiresAt: string;
  createdAt: string;
  lastUsedAt?: string;
}

// Session info
export interface SessionInfo {
  id: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  lastActivityAt: string;
  ipAddress?: string;
  userAgent?: string;
  isActive: boolean;
}

// Two-Factor Authentication (2FA) setup
export interface TwoFactorAuth {
  enabled: boolean;
  secret?: string;
  backupCodes?: string[];
  verified: boolean;
}

// User permissions
export interface Permission {
  id: string;
  name: string;
  description: string;
  resource: string;
  action: 'create' | 'read' | 'update' | 'delete' | 'manage';
}

// ✅ FIXED: Use intersection type instead of extends
export type UserRoleWithPermissions = UserRole & {
  permissions: Permission[];
};

// Security headers configuration
export interface SecurityHeaders {
  'X-Frame-Options': 'DENY' | 'SAMEORIGIN';
  'X-Content-Type-Options': 'nosniff';
  'X-XSS-Protection': '0' | '1' | '1; mode=block';
  'Strict-Transport-Security': string;
  'Content-Security-Policy': string;
  'Referrer-Policy': 'strict-origin-when-cross-origin' | 'same-origin' | 'strict-origin';
  'Permissions-Policy': string;
}

// Input validation rules
export interface ValidationRule {
  field: string;
  required?: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: RegExp;
  customValidator?: (value: any) => boolean;
  errorMessage: string;
}

// Security scan result
export interface SecurityScanResult {
  timestamp: string;
  vulnerabilities: Array<{
    severity: 'low' | 'medium' | 'high' | 'critical';
    title: string;
    description: string;
    recommendation: string;
  }>;
  passed: boolean;
  score: number;
}