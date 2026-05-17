// src/components/attendance/CheckInSuccess.tsx

import React from 'react';
import { CheckCircle, User, Hash, Calendar } from 'lucide-react';
import { Guest } from '@/types/guest';

interface CheckInSuccessProps {
  guest: Guest;
  onClose: () => void;
}

export const CheckInSuccess: React.FC<CheckInSuccessProps> = ({ guest, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="text-center pt-8 pb-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Check-in Successful!</h2>
          <p className="text-gray-500 mt-1">Guest has been marked as attended</p>
        </div>

        {/* Guest Info */}
        <div className="bg-gray-50 mx-6 rounded-xl p-4 space-y-2">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-gray-400" />
            <span className="text-sm">
              <span className="text-gray-500">Name:</span>{' '}
              <span className="font-medium text-gray-800">{guest.name}</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4 text-gray-400" />
            <span className="text-sm">
              <span className="text-gray-500">Serial Number:</span>{' '}
              <code className="font-mono text-sm bg-gray-200 px-2 py-0.5 rounded">
                {guest.serialNumber}
              </code>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-sm">
              <span className="text-gray-500">Card Status:</span>{' '}
              <span className={`font-medium ${
                guest.cardStatus === 'Single' ? 'text-blue-600' : 'text-purple-600'
              }`}>
                {guest.cardStatus} Entry
              </span>
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-6">
          <button
            onClick={onClose}
            className="w-full py-3 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
};