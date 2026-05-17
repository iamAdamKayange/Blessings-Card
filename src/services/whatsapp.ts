// src/services/whatsapp.ts

import { Guest } from '@/types/guest';
import { Project } from '@/types/project';

export interface WhatsAppMessageOptions {
  phoneNumber: string;
  message: string;
  imageUrl?: string;
}

// Clean phone number to Tanzanian format
export const cleanPhoneNumber = (phoneNumber: string): string => {
  let cleaned = phoneNumber.replace(/\D/g, '');
  
  // If starts with 0 (e.g., 0712345678)
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    cleaned = '255' + cleaned.substring(1);
  }
  // If starts with 255
  else if (cleaned.startsWith('255') && cleaned.length === 12) {
    cleaned = cleaned;
  }
  // If starts with +255
  else if (cleaned.startsWith('255') && cleaned.length === 13) {
    cleaned = cleaned.substring(1);
  }
  // Default - assume already has country code
  else if (!cleaned.startsWith('255')) {
    cleaned = '255' + cleaned;
  }
  
  return cleaned;
};

// Generate WhatsApp link
export const generateWhatsAppLink = (options: WhatsAppMessageOptions): string => {
  const { phoneNumber, message } = options;
  const cleanNumber = cleanPhoneNumber(phoneNumber);
  const encodedMessage = encodeURIComponent(message);
  
  // Use wa.me for better compatibility
  return `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
};

// Open WhatsApp (works on both mobile and desktop)
export const openWhatsApp = (phoneNumber: string, message: string): void => {
  const cleanNumber = cleanPhoneNumber(phoneNumber);
  const encodedMessage = encodeURIComponent(message);
  
  // Detect if on mobile
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  
  if (isMobile) {
    // For mobile - opens WhatsApp app directly
    window.location.href = `whatsapp://send?phone=${cleanNumber}&text=${encodedMessage}`;
  } else {
    // For desktop - opens WhatsApp Web
    window.open(`https://wa.me/${cleanNumber}?text=${encodedMessage}`, '_blank');
  }
};

// Send bulk WhatsApp messages with delay
export const sendBulkWhatsApp = async (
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
      .replace(/{projectName}/g, project.name)
      .replace(/{cardStatus}/g, guest.cardStatus);
    
    try {
      openWhatsApp(guest.phoneNumber, message);
      success.push(guest.id);
      onProgress(i + 1, guests.length, guest.name);
      
      // Delay to prevent browser blocking (2 seconds between messages)
      if (i < guests.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.error(`Failed to send to ${guest.name}:`, error);
      failed.push(guest.id);
    }
  }
  
  return { success, failed };
};

export function createInvitationMessage(
  guest: Guest,
  project: Project,
  customMessage?: string
): string {
  const defaultMessage = `🎉 *INVITATION* 🎉

Dear *${guest.name}*,

You are cordially invited to *${project.name}*!

🔑 *Your Serial Number:* ${guest.serialNumber}
👥 *Card Status:* ${guest.cardStatus} Entry

📱 Please present this message or your QR code at the entrance.

We look forward to celebrating with you! 🎊

---
*Blessings Tech Solutions*
_Professional Event Management_`;

  return customMessage || defaultMessage;
}

export function createReminderMessage(
  guest: Guest,
  project: Project
): string {
  return `⏰ *REMINDER* ⏰

Dear *${guest.name}*,

This is a reminder that *${project.name}* is coming up soon!

🔑 Serial Number: ${guest.serialNumber}
📍 Please arrive on time and have your QR code ready.

We can't wait to see you there! 🎉

---
*Blessings Tech Solutions*`;
}

export function createThankYouMessage(
  guest: Guest,
  project: Project
): string {
  return `🙏 *THANK YOU* 🙏

Dear *${guest.name}*,

Thank you for attending *${project.name}*! 

We hope you had a wonderful time and made great memories. 

Your presence made our event special! 🎊

---
*Blessings Tech Solutions*`;
}