// src/components/invitations/SMSSender.tsx

import React, { useState } from 'react';
import { Send, CheckCircle, XCircle, Clock, Users, AlertCircle, Loader, Smartphone } from 'lucide-react';
import { Guest } from '@/types/guest';
import { Project } from '@/types/project';
import { sendBulkSMS, openSMS } from '@/services/sms';

interface SMSSenderProps {
  guests: Guest[];
  project: Project;
  onSendComplete: (guestIds: string[]) => void;
}

export const SMSSender: React.FC<SMSSenderProps> = ({
  guests,
  project,
  onSendComplete
}) => {
  const [selectedGuests, setSelectedGuests] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentGuest, setCurrentGuest] = useState('');
  const [sendResults, setSendResults] = useState<Record<string, 'sent' | 'failed' | 'pending'>>({});
  const [message, setMessage] = useState(
    `INVITATION: {projectName}\nGuest: {name}\nSerial: {serialNumber}\n- Blessings Tech`
  );

  const getSelectedGuestsList = () => {
    return guests.filter(g => selectedGuests.includes(g.id));
  };

  const handleSendAll = async () => {
    const selected = getSelectedGuestsList();
    if (selected.length === 0) {
      alert('Please select at least one guest');
      return;
    }

    const confirmed = confirm(
      `You are about to send ${selected.length} SMS invitation(s).\n\n` +
      `SMS will open for each guest. You need to manually send each message.\n\n` +
      `Continue?`
    );

    if (!confirmed) return;

    setSending(true);
    setSendResults({});
    setCurrentProgress(0);
    
    const customMessage = message
      .replace(/{projectName}/g, project.name);
    
    const { success, failed } = await sendBulkSMS(
      selected,
      customMessage,
      project,
      (current, _total, guestName) => {
        setCurrentProgress(current);
        setCurrentGuest(guestName);
        setSendResults(prev => ({ ...prev, [selected[current - 1].id]: 'sent' }));
      }
    );
    
    // Mark failed ones
    failed.forEach(guestId => {
      setSendResults(prev => ({ ...prev, [guestId]: 'failed' }));
    });
    
    setSending(false);
    onSendComplete(success);
    
    if (failed.length > 0) {
      alert(`Opened SMS for ${success.length} guest(s). Failed: ${failed.length}. Complete sending on your device.`);
    } else {
      alert(`Opened SMS for ${success.length} guest(s). Complete sending on your device.`);
    }
  };

  const handleSendSingle = (guest: Guest) => {
    const smsMessage = message
      .replace(/{name}/g, guest.name)
      .replace(/{serialNumber}/g, guest.serialNumber)
      .replace(/{projectName}/g, project.name);
    
    openSMS(guest.phoneNumber, smsMessage);
    setSendResults(prev => ({ ...prev, [guest.id]: 'sent' }));
    alert(`SMS opened for ${guest.name}. Send to complete.`);
  };

  const handleSelectAll = () => {
    if (selectedGuests.length === guests.length) {
      setSelectedGuests([]);
    } else {
      setSelectedGuests(guests.map(g => g.id));
    }
  };

  const handleSelectGuest = (id: string) => {
    if (selectedGuests.includes(id)) {
      setSelectedGuests(selectedGuests.filter(g => g !== id));
    } else {
      setSelectedGuests([...selectedGuests, id]);
    }
  };

  const selectedCount = selectedGuests.length;
  const sentCount = Object.values(sendResults).filter(r => r === 'sent').length;
  const failedCount = Object.values(sendResults).filter(r => r === 'failed').length;
  const totalSelected = getSelectedGuestsList().length;

  return (
    <div className="space-y-4">
      {/* Message Input */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          SMS Message Template
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-800 dark:text-white"
          placeholder="Write your SMS message here..."
        />
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          Use {'{name}'} for guest name, {'{serialNumber}'} for serial number, {'{projectName}'} for event name
        </p>
      </div>

      {/* Selection Controls */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={selectedGuests.length === guests.length && guests.length > 0}
                onChange={handleSelectAll}
                disabled={sending}
                className="rounded border-gray-300 dark:border-gray-600"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Select All</span>
            </label>
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {selectedCount} of {guests.length} selected
            </span>
          </div>
          
          <button
            onClick={handleSendAll}
            disabled={sending || selectedCount === 0}
            className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {sending ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Sending ({currentProgress}/{totalSelected}) - {currentGuest}
              </>
            ) : (
              <>
                <Smartphone className="w-4 h-4" />
                Send SMS ({selectedCount})
              </>
            )}
          </button>
        </div>

        {/* Progress Bar */}
        {sending && totalSelected > 0 && (
          <div className="mb-4">
            <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
              <span>Progress</span>
              <span>{Math.round((currentProgress / totalSelected) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentProgress / totalSelected) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Progress Stats */}
        {(sentCount > 0 || failedCount > 0) && !sending && (
          <div className="flex gap-4 pt-3 border-t border-gray-100 dark:border-gray-700">
            <div className="flex items-center gap-1 text-green-600">
              <CheckCircle className="w-4 h-4" />
              <span className="text-sm">{sentCount} Opened</span>
            </div>
            {failedCount > 0 && (
              <div className="flex items-center gap-1 text-red-600">
                <XCircle className="w-4 h-4" />
                <span className="text-sm">{failedCount} Failed</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Guest List */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="w-10 px-4 py-3"></th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Guest</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Phone</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Serial</th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Action</th>
              </tr>
            </thead>
            <tbody>
              {guests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-gray-400">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No guests added yet</p>
                    <p className="text-sm">Add guests in the Guest Management tab first</p>
                  </td>
                </tr>
              ) : (
                guests.map((guest) => {
                  const result = sendResults[guest.id];
                  return (
                    <tr key={guest.id} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                      <td className="px-4 py-3">
                        <input
                          type="checkbox"
                          checked={selectedGuests.includes(guest.id)}
                          onChange={() => handleSelectGuest(guest.id)}
                          disabled={sending}
                          className="rounded border-gray-300 dark:border-gray-600"
                        />
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800 dark:text-white">{guest.name}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-gray-500 dark:text-gray-400">{guest.phoneNumber}</p>
                      </td>
                      <td className="px-4 py-3">
                        <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded font-mono">
                          {guest.serialNumber}
                        </code>
                      </td>
                      <td className="px-4 py-3 text-center">
                        {result === 'sent' ? (
                          <span className="inline-flex items-center gap-1 text-green-600 text-sm">
                            <CheckCircle className="w-4 h-4" /> Sent
                          </span>
                        ) : result === 'pending' ? (
                          <span className="inline-flex items-center gap-1 text-yellow-600 text-sm">
                            <Clock className="w-4 h-4 animate-spin" /> Sending...
                          </span>
                        ) : (
                          <button
                            onClick={() => handleSendSingle(guest)}
                            disabled={sending}
                            className="px-3 py-1 text-sm bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 mx-auto"
                          >
                            <Send className="w-3 h-3" />
                            Send SMS
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Info Note */}
      <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-blue-600 dark:text-blue-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-blue-800 dark:text-blue-300">
          <p>SMS will open in your default messaging app. You need to manually send each message.</p>
          <p className="text-xs mt-1">Note: Standard SMS rates may apply based on your carrier.</p>
          <p className="text-xs mt-1">💡 Tip: For bulk SMS, consider using Africa's Talking API for automated sending.</p>
        </div>
      </div>
    </div>
  );
};