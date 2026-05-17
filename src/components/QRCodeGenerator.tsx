import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Copy, Download } from 'lucide-react';

interface QRCodeGeneratorProps {
  value: string;
  onClose: () => void;
  onSave: (qrData: string) => void;
}

export const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({
  value,
  onClose,
  onSave
}) => {
  const [size, setSize] = useState(128);
  const [fgColor, setFgColor] = useState('#000000');
  const [bgColor, setBgColor] = useState('#ffffff');

  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    alert('QR Code value copied to clipboard!');
  };

  const handleDownload = () => {
    const svg = document.getElementById('qr-code-svg');
    if (svg) {
      const serializer = new XMLSerializer();
      const source = serializer.serializeToString(svg);
      const blob = new Blob([source], { type: 'image/svg+xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'qrcode.svg';
      link.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full mx-4">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-semibold text-gray-800">Generate QR Code</h3>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-lg transition">
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>
        
        <div className="flex justify-center mb-4">
          <QRCodeSVG
            id="qr-code-svg"
            value={value}
            size={size}
            fgColor={fgColor}
            bgColor={bgColor}
            level="H"
            includeMargin={true}
          />
        </div>
        
        <div className="space-y-3 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Size</label>
            <input
              type="range"
              min="64"
              max="256"
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Foreground Color</label>
            <input
              type="color"
              value={fgColor}
              onChange={(e) => setFgColor(e.target.value)}
              className="w-full h-10 rounded border border-gray-300"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Background Color</label>
            <input
              type="color"
              value={bgColor}
              onChange={(e) => setBgColor(e.target.value)}
              className="w-full h-10 rounded border border-gray-300"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Value</label>
            <div className="flex gap-2">
              <input
                type="text"
                value={value}
                readOnly
                className="flex-1 p-2 border border-gray-300 rounded-lg bg-gray-50 text-sm"
              />
              <button
                onClick={handleCopy}
                className="p-2 bg-gray-100 rounded-lg hover:bg-gray-200 transition"
              >
                <Copy className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>
        </div>
        
        <div className="flex gap-3">
          <button onClick={handleDownload} className="flex-1 btn-primary">
            <Download className="w-4 h-4 inline mr-2" />
            Download
          </button>
          <button onClick={() => onSave(value)} className="flex-1 btn-secondary">
            Add to Card
          </button>
        </div>
      </div>
    </div>
  );
};