// src/types/guest.ts

export type CardStatus = 'Single' | 'Double';
export type InvitationStatus = 'pending' | 'sent' | 'failed';
export type AttendanceStatus = 'pending' | 'attended' | 'declined';

export interface Guest {
  id: string;
  projectId: string;
  serialNumber: string;
  name: string;
  phoneNumber: string;
  email?: string;
  cardStatus: CardStatus;
  qrCodeData: string; // Base64 string of QR code
  invitationStatus: InvitationStatus;
  invitationSentAt?: string;
  attendanceStatus: AttendanceStatus;
  attendedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGuestDTO {
  name: string;
  phoneNumber: string;
  email?: string;
  cardStatus: CardStatus;
  notes?: string;
}

export interface BulkImportDTO {
  guests: CreateGuestDTO[];
}

export interface GuestStats {
  total: number;
  single: number;
  double: number;
  invited: number;
  attended: number;
  attendanceRate: number;
}

export interface GuestFilters {
  search?: string;
  cardStatus?: CardStatus;
  invitationStatus?: InvitationStatus;
  attendanceStatus?: AttendanceStatus;
}