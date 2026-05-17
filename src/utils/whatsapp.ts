interface WhatsAppMessageOptions {
  phoneNumber?: string;
  message: string;
  isGroup?: boolean;
}

export function generateWhatsAppLink(options: WhatsAppMessageOptions): string {
  const { phoneNumber, message, isGroup = false } = options;
  
  const encodedMessage = encodeURIComponent(message);
  
  if (isGroup) {
    return `https://chat.whatsapp.com/${message}`;
  }
  
  if (phoneNumber) {
    // Remove any non-digit characters from phone number
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    return `https://wa.me/${cleanNumber}?text=${encodedMessage}`;
  }
  
  return `https://wa.me/?text=${encodedMessage}`;
}

export function createGuestInviteMessage(guestName: string, serialNumber: string, eventName: string): string {
  return `🎉 *INVITATION* 🎉\n\nDear ${guestName},\n\nYou are cordially invited to *${eventName}*!\n\n🔑 *Your Serial Number:* ${serialNumber}\n📱 Scan the QR code for more details\n\nWe look forward to celebrating with you! 🎊\n\n- Blessings Tech Solutions`;
}

export function shareCardViaWhatsApp(cardImageUrl: string, message: string, phoneNumber?: string) {
  const link = generateWhatsAppLink({
    phoneNumber,
    message: `${message}\n\n${cardImageUrl}`
  });
  
  window.open(link, '_blank');
}