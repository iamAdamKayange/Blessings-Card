// src/components/guests/QRCodeModal.tsx

import React, { useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Copy, User, Phone, Hash } from 'lucide-react';
import { Guest } from '@/types/guest';
import { generateQRData } from '@/services/qrCode';

interface QRCodeModalProps {
  isOpen: boolean;
  guest: Guest | null;
  projectName: string;
  onClose: () => void;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  guest,
  projectName,
  onClose
}) => {
  const qrRef = useRef<HTMLDivElement>(null);

  if (!isOpen || !guest) return null;

  const qrValue = generateQRData({
    id: guest.id,
    name: guest.name,
    serialNumber: guest.serialNumber,
    phoneNumber: guest.phoneNumber,
    projectId: guest.projectId,
    projectName: projectName
  });

  const handleDownload = () => {
    const svg = document.getElementById('guest-qr-code');
    if (svg) {
      const serializer = new XMLSerializer();
      const source = serializer.serializeToString(svg);
      const blob = new Blob([source], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${guest.name.replace(/\s/g, '_')}_QRCode.svg`;
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(qrValue);
    alert('QR code data copied to clipboard!');
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <h2 className="text-xl font-semibold text-gray-800">Guest QR Code</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 transition">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          {/* QR Code */}
          <div ref={qrRef} className="flex justify-center mb-4">
            <QRCodeSVG
              id="guest-qr-code"
              value={qrValue}
              size={200}
              level="H"
              includeMargin={true}
              className="border-2 border-gray-200 rounded-xl p-2"
            />
          </div>

          {/* Guest Info */}
          <div className="bg-gray-50 rounded-xl p-4 text-left space-y-2 mb-4">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-gray-400" />
              <span className="text-sm">
                <span className="text-gray-500">Name:</span>{' '}
                <span className="font-medium text-gray-800">{guest.name}</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400" />
              <span className="text-sm">
                <span className="text-gray-500">Phone:</span>{' '}
                <span className="font-medium text-gray-800">{guest.phoneNumber}</span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-gray-400" />
              <span className="text-sm">
                <span className="text-gray-500">Serial No:</span>{' '}
                <code className="font-mono text-sm bg-gray-200 px-2 py-0.5 rounded">
                  {guest.serialNumber}
                </code>
              </span>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 rounded-lg p-3 mb-4">
            <p className="text-xs text-blue-800">
              📱 This QR code contains guest information. Scan at the event entrance for quick check-in.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={handleCopy}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition flex items-center justify-center gap-2"
            >
              <Copy className="w-4 h-4" />
              Copy Data
            </button>
            <button
              onClick={handleDownload}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download QR
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};