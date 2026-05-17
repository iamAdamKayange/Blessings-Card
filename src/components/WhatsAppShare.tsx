import React, { useState } from 'react';
import {
  generateWhatsAppLink,
  createGuestInviteMessage,
} from '@/utils/whatsapp';
import { Send, Phone, Users } from 'lucide-react';

interface WhatsAppShareProps {
  guestName: string;
  serialNumber: string;
  eventName: string;
  onShare: (phoneNumber: string) => void;
}

export const WhatsAppShare: React.FC<WhatsAppShareProps> = ({
  guestName,
  serialNumber,
  eventName,
  onShare,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState(
    createGuestInviteMessage(
      guestName,
      serialNumber,
      eventName
    )
  );

  const [isBulk, setIsBulk] = useState(false);
  const [bulkNumbers, setBulkNumbers] = useState('');

  const handleShare = () => {
    if (isBulk) {
      const numbers = bulkNumbers
        .split(',')
        .map((n) => n.trim());

      numbers.forEach((num) => {
        const link = generateWhatsAppLink({
          phoneNumber: num,
          message,
        });

        window.open(link, '_blank');
      });
    } else if (phoneNumber) {
      const link = generateWhatsAppLink({
        phoneNumber,
        message,
      });

      window.open(link, '_blank');
      onShare(phoneNumber);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Send className="w-6 h-6 text-green-600" />

        <h3 className="text-lg font-semibold text-gray-800">
          Share via WhatsApp
        </h3>
      </div>

      <div className="space-y-4">
        <div className="flex gap-3">
          <button
            onClick={() => setIsBulk(false)}
            className={`flex-1 py-2 px-4 rounded-lg transition ${
              !isBulk
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Phone className="w-4 h-4 inline mr-2" />
            Single
          </button>

          <button
            onClick={() => setIsBulk(true)}
            className={`flex-1 py-2 px-4 rounded-lg transition ${
              isBulk
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Users className="w-4 h-4 inline mr-2" />
            Bulk
          </button>
        </div>

        {!isBulk ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Number (with country code)
            </label>

            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) =>
                setPhoneNumber(e.target.value)
              }
              placeholder="e.g., 255712345678"
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Phone Numbers (comma separated)
            </label>

            <textarea
              value={bulkNumbers}
              onChange={(e) =>
                setBulkNumbers(e.target.value)
              }
              placeholder="255712345678, 255798765432"
              rows={3}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Message
          </label>

          <textarea
            value={message}
            onChange={(e) =>
              setMessage(e.target.value)
            }
            rows={6}
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent font-mono text-sm"
          />
        </div>

        <button
          onClick={handleShare}
          className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg hover:from-green-600 hover:to-green-700 transition-all duration-200 shadow-md hover:shadow-lg"
        >
          <Send className="w-4 h-4 inline mr-2" />
          Send WhatsApp Message
        </button>
      </div>
    </div>
  );
};