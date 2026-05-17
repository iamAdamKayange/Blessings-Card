// src/services/qrCode.ts

export interface QRCodeData {
  guestId: string;
  name: string;
  serialNumber: string;
  phoneNumber: string;
  eventId: string;
  eventName: string;
}

export function generateQRData(guest: {
  id: string;
  name: string;
  serialNumber: string;
  phoneNumber: string;
  projectId: string;
  projectName: string;
}): string {
  const qrData: QRCodeData = {
    guestId: guest.id,
    name: guest.name,
    serialNumber: guest.serialNumber,
    phoneNumber: guest.phoneNumber,
    eventId: guest.projectId,
    eventName: guest.projectName
  };
  return JSON.stringify(qrData);
}

export function parseQRData(qrString: string): QRCodeData | null {
  try {
    return JSON.parse(qrString) as QRCodeData;
  } catch {
    return null;
  }
}

export function downloadQRCode(canvasId: string, filename: string = 'qrcode.png') {
  const canvas = document.getElementById(canvasId) as HTMLCanvasElement;
  if (canvas) {
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }
}

export function downloadBulkQRCodes() {
  // This would require JSZip - will implement later
  console.log('Bulk download coming soon');
}