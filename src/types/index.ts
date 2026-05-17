export interface CardElement {
  id: string;
  type: 'text' | 'image' | 'qr';
  x: number;
  y: number;
  width: number;
  height: number;
  content: string;
  rotation: number;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
}

export interface Guest {
  id: string;
  name: string;
  serialNumber: string;
  qrCode: string;
  email?: string;
  phone?: string;
  rsvpStatus?: 'pending' | 'confirmed' | 'declined';
}

export interface CardDesign {
  id: string;
  name: string;
  background: string;
  elements: CardElement[];
  width: number;
  height: number;
}

export interface SerialNumberConfig {
  prefix: string;
  startNumber: number;
  suffix: string;
  totalGuests: number;
}