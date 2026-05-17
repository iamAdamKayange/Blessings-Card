// src/components/attendance/SerialNumberInput.tsx

import React, { useState } from 'react';
import { Hash, AlertCircle, Send } from 'lucide-react';

interface SerialNumberInputProps {
  onCheckIn: (serialNumber: string) => void;
  loading: boolean;
}

export const SerialNumberInput: React.FC<SerialNumberInputProps> = ({ onCheckIn, loading }) => {
  const [serialNumber, setSerialNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!serialNumber.trim()) {
      setError('Please enter a serial number');
      return;
    }
    setError(null);
    onCheckIn(serialNumber.trim());
    setSerialNumber('');
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Hash className="w-5 h-5 text-purple-600" />
        <h3 className="font-semibold text-gray-800">Manual Check-in</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Enter Serial Number
          </label>
          <input
            type="text"
            value={serialNumber}
            onChange={(e) => setSerialNumber(e.target.value.toUpperCase())}
            placeholder="e.g., BTS-123456-ABC7"
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
            autoFocus
          />
          {error && (
            <div className="flex items-center gap-1 mt-1 text-red-600 text-xs">
              <AlertCircle className="w-3 h-3" />
              {error}
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-lg hover:from-purple-600 hover:to-purple-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Processing...
            </>
          ) : (
            <>
              <Send className="w-4 h-4" />
              Check In
            </>
          )}
        </button>
      </form>

      <div className="mt-4 pt-4 border-t border-gray-100">
        <p className="text-xs text-gray-500 text-center">
          Serial numbers are unique identifiers sent to each guest via invitation
        </p>
      </div>
    </div>
  );
};