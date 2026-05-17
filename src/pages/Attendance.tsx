// src/pages/Attendance.tsx

import React, { useState, useEffect } from 'react';
import { Hash, RefreshCw, Camera } from 'lucide-react';
import { QRScanner } from '@/components/attendance/QRScanner';
import { SerialNumberInput } from '@/components/attendance/SerialNumberInput';
import { AttendanceList } from '@/components/attendance/AttendanceList';
import { CheckInSuccess } from '@/components/attendance/CheckInSuccess';
import { Project } from '@/types/project';
import { Guest } from '@/types/guest';
import { useDatabase } from '@/hooks/useDatabase';
import { parseQRData } from '@/services/qrCode';

interface AttendanceProps {
  project: Project;
  onUpdate: (project: Project) => void;
}

type CheckInMethod = 'scan' | 'manual';

export const Attendance: React.FC<AttendanceProps> = ({ project, onUpdate }) => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkInMethod, setCheckInMethod] = useState<CheckInMethod>('scan');
  const [showScanner, setShowScanner] = useState(false);
  const [checkInLoading, setCheckInLoading] = useState(false);
  const [successGuest, setSuccessGuest] = useState<Guest | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const { getGuestsByProject, checkIn } = useDatabase();

  // Load guests
  useEffect(() => {
    loadGuests();
  }, [project.id]);

  const loadGuests = async () => {
    setLoading(true);
    const guestsList = await getGuestsByProject(project.id);
    setGuests(guestsList);
    setLoading(false);
  };

  const handleQRScanSuccess = async (decodedText: string) => {
    setShowScanner(false);
    setCheckInLoading(true);
    setError(null);
    
    try {
      // Parse QR data
      const qrData = parseQRData(decodedText);
      
      if (!qrData) {
        setError('Invalid QR code format');
        setCheckInLoading(false);
        return;
      }
      
      // Verify this QR belongs to current project
      if (qrData.eventId !== project.id) {
        setError(`This QR code belongs to "${qrData.eventName}". Please scan QR codes for "${project.name}" only.`);
        setCheckInLoading(false);
        return;
      }
      
      // Find guest
      const guest = guests.find(g => g.id === qrData.guestId);
      
      if (!guest) {
        setError('Guest not found in this project');
        setCheckInLoading(false);
        return;
      }
      
      if (guest.attendanceStatus === 'attended') {
        setError(`${guest.name} has already checked in at ${new Date(guest.attendedAt!).toLocaleTimeString()}`);
        setCheckInLoading(false);
        return;
      }
      
      // Perform check-in
      const result = await checkIn({
        projectId: project.id,
        identifier: guest.serialNumber,
        method: 'qr',
        scannedBy: 'scanner'
      });
      
      if (result) {
        setSuccessGuest(guest);
        await loadGuests();
        
        // Update project stats
        const updatedGuests = await getGuestsByProject(project.id);
        const attended = updatedGuests.filter(g => g.attendanceStatus === 'attended').length;
        const updatedProject = {
          ...project,
          stats: {
            ...project.stats,
            attended
          }
        };
        onUpdate(updatedProject);
      } else {
        setError('Failed to check in guest');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process check-in');
    } finally {
      setCheckInLoading(false);
    }
  };

  const handleManualCheckIn = async (serialNumber: string) => {
    setCheckInLoading(true);
    setError(null);
    
    try {
      // Find guest by serial number
      const guest = guests.find(g => g.serialNumber === serialNumber);
      
      if (!guest) {
        setError(`No guest found with serial number: ${serialNumber}`);
        setCheckInLoading(false);
        return;
      }
      
      if (guest.attendanceStatus === 'attended') {
        setError(`${guest.name} has already checked in`);
        setCheckInLoading(false);
        return;
      }
      
      // Perform check-in
      const result = await checkIn({
        projectId: project.id,
        identifier: serialNumber,
        method: 'serial',
        scannedBy: 'manual'
      });
      
      if (result) {
        setSuccessGuest(guest);
        await loadGuests();
        
        // Update project stats
        const updatedGuests = await getGuestsByProject(project.id);
        const attended = updatedGuests.filter(g => g.attendanceStatus === 'attended').length;
        const updatedProject = {
          ...project,
          stats: {
            ...project.stats,
            attended
          }
        };
        onUpdate(updatedProject);
      } else {
        setError('Failed to check in guest');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to process check-in');
    } finally {
      setCheckInLoading(false);
    }
  };

  const handleRefresh = () => {
    loadGuests();
  };

  const attendedCount = guests.filter(g => g.attendanceStatus === 'attended').length;
  const attendanceRate = guests.length > 0 ? (attendedCount / guests.length) * 100 : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Attendance Management</h1>
            <p className="text-gray-500 text-sm mt-1">
              Project: <span className="font-medium text-gray-700">{project.name}</span>
            </p>
          </div>
          <button
            onClick={handleRefresh}
            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        {/* Stats Overview */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-2xl p-6 mb-6 text-white">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <p className="text-sm opacity-90">Total Guests</p>
              <p className="text-3xl font-bold">{guests.length}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Checked In</p>
              <p className="text-3xl font-bold">{attendedCount}</p>
            </div>
            <div>
              <p className="text-sm opacity-90">Attendance Rate</p>
              <p className="text-3xl font-bold">{Math.round(attendanceRate)}%</p>
            </div>
          </div>
        </div>

        {/* Method Selection Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setCheckInMethod('scan')}
            className={`flex-1 py-3 rounded-xl font-medium transition flex items-center justify-center gap-2 ${
              checkInMethod === 'scan'
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Camera className="w-5 h-5" />
            Scan QR Code
          </button>
          <button
            onClick={() => setCheckInMethod('manual')}
            className={`flex-1 py-3 rounded-xl font-medium transition flex items-center justify-center gap-2 ${
              checkInMethod === 'manual'
                ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Hash className="w-5 h-5" />
            Enter Serial Number
          </button>
        </div>

        {/* Check-in Area */}
        <div className="mb-8">
          {checkInMethod === 'scan' ? (
            <div className="bg-white rounded-xl shadow-lg p-6 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-24 h-24 bg-purple-100 rounded-full flex items-center justify-center">
                  <Camera className="w-10 h-10 text-purple-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-800">Scan QR Code</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    Open camera to scan guest QR code
                  </p>
                </div>
                <button
                  onClick={() => setShowScanner(true)}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition shadow-md flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  Open Scanner
                </button>
              </div>
            </div>
          ) : (
            <SerialNumberInput
              onCheckIn={handleManualCheckIn}
              loading={checkInLoading}
            />
          )}
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        {/* Attendance List */}
        <AttendanceList
          guests={guests}
          loading={loading}
          onRefresh={handleRefresh}
        />
      </div>

      {/* QR Scanner Modal */}
      {showScanner && (
        <QRScanner
          onScanSuccess={handleQRScanSuccess}
          onScanError={(err) => console.error('Scan error:', err)}
          onClose={() => setShowScanner(false)}
        />
      )}

      {/* Success Modal */}
      {successGuest && (
        <CheckInSuccess
          guest={successGuest}
          onClose={() => setSuccessGuest(null)}
        />
      )}
    </div>
  );
};