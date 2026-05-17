// src/types/attendance.ts

export type ScanMethod = 'qr' | 'serial';

export interface AttendanceLog {
  id: string;
  guestId: string;
  projectId: string;
  scannedAt: string;
  scannedBy: string;
  method: ScanMethod;
  notes?: string;
}

export interface CheckInDTO {
  projectId: string;
  identifier: string; // Can be serial number or QR code value
  method: ScanMethod;
  scannedBy?: string;
}

export interface AttendanceSummary {
  projectId: string;
  projectName: string;
  totalGuests: number;
  attended: number;
  pending: number;
  attendancePercentage: number;
  recentCheckIns: AttendanceLog[];
}

export interface QRScanResult {
  guestId: string;
  name: string;
  serialNumber: string;
  phoneNumber: string;
  eventId: string;
  eventName: string;
}