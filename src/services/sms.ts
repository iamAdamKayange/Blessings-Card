// src/services/sms.ts

import { Guest } from '@/types/guest';
import { Project } from '@/types/project';

// Clean phone number for SMS
export const cleanPhoneNumberForSMS = (phoneNumber: string): string => {
  let cleaned = phoneNumber.replace(/\D/g, '');
  
  // If starts with 0 (e.g., 0712345678)
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    cleaned = '255' + cleaned.substring(1);
  }
  // If starts with 255
  else if (cleaned.startsWith('255') && cleaned.length === 12) {
    cleaned = cleaned;
  }
  // Default
  else if (!cleaned.startsWith('255')) {
    cleaned = '255' + cleaned;
  }
  
  return cleaned;
};

// Open SMS app (works on mobile)
export const openSMS = (phoneNumber: string, message: string): void => {
  const cleanNumber = cleanPhoneNumberForSMS(phoneNumber);
  const encodedMessage = encodeURIComponent(message);
  
  // SMS scheme works on both mobile and desktop
  window.location.href = `sms:${cleanNumber}?body=${encodedMessage}`;
};

// Generate SMS link
export const generateSMSLink = (phoneNumber: string, message: string): string => {
  const cleanNumber = cleanPhoneNumberForSMS(phoneNumber);
  const encodedMessage = encodeURIComponent(message);
  return `sms:${cleanNumber}?body=${encodedMessage}`;
};

// Send bulk SMS with delay
export const sendBulkSMS = async (
  guests: Guest[],
  messageTemplate: string,
  project: Project,
  onProgress: (current: number, total: number, guestName: string) => void
): Promise<{ success: string[]; failed: string[] }> => {
  const success: string[] = [];
  const failed: string[] = [];
  
  for (let i = 0; i < guests.length; i++) {
    const guest = guests[i];
    const message = messageTemplate
      .replace(/{name}/g, guest.name)
      .replace(/{serialNumber}/g, guest.serialNumber)
      .replace(/{projectName}/g, project.name);
    
    try {
      openSMS(guest.phoneNumber, message);
      success.push(guest.id);
      onProgress(i + 1, guests.length, guest.name);
      
      // Delay between messages
      if (i < guests.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1500));
      }
    } catch (error) {
      console.error(`Failed to send SMS to ${guest.name}:`, error);
      failed.push(guest.id);
    }
  }
  
  return { success, failed };
};

// Create SMS message
export const createSMSMessage = (
  guest: Guest,
  project: Project,
  customMessage?: string
): string => {
  const defaultMessage = `INVITATION: ${project.name}\nGuest: ${guest.name}\nSerial: ${guest.serialNumber}\nStatus: ${guest.cardStatus} entry\n- Blessings Tech`;
  
  return customMessage || defaultMessage;
};