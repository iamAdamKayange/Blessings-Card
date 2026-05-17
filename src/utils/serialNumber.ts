
export interface SerialNumberOptions {
  prefix?: string;
  suffix?: string;
  startNumber?: number;
  length?: number;
}

export function generateSerialNumber(options: SerialNumberOptions = {}): string {
  const {
    prefix = 'BTS',
    suffix = '',
    startNumber = 1,
    length = 6
  } = options;

  const timestamp = Date.now().toString().slice(-8);
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  const number = String(startNumber).padStart(length, '0');
  
  return `${prefix}-${timestamp}-${random}-${number}${suffix ? `-${suffix}` : ''}`;
}

export function generateBatchSerialNumbers(count: number, options?: SerialNumberOptions): string[] {
  const serials: string[] = [];
  for (let i = 0; i < count; i++) {
    serials.push(generateSerialNumber({ ...options, startNumber: i + 1 }));
  }
  return serials;
}

export function validateSerialNumber(serial: string): boolean {
  const pattern = /^[A-Z0-9]+-[0-9]+-[A-Z0-9]+-[0-9]+$/;
  return pattern.test(serial);
}

export function formatSerialNumber(serial: string, format: 'readable' | 'compact' = 'readable'): string {
  if (format === 'compact') {
    return serial.replace(/-/g, '');
  }
  return serial;
}