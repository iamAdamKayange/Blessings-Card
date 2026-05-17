// src/components/invitations/WhatsAppSender.tsx

import React, { useState } from 'react';
import { Send, CheckCircle, XCircle, Clock, Users, AlertCircle, Loader } from 'lucide-react';
import { Guest } from '@/types/guest';
import { Project } from '@/types/project';
import { sendBulkWhatsApp, openWhatsApp } from '@/services/whatsapp';

interface WhatsAppSenderProps {
  guests: Guest[];
  project: Project;
  messageTemplate: string;
  onSendComplete: (guestIds: string[]) => void;
  onSendStatus: (guestId: string, status: 'sent' | 'failed') => void;
}

export const WhatsAppSender: React.FC<WhatsAppSenderProps> = ({
  guests,
  project,
  messageTemplate,
  onSendComplete,
  onSendStatus
}) => {
  const [selectedGuests, setSelectedGuests] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [currentProgress, setCurrentProgress] = useState(0);
  const [currentGuest, setCurrentGuest] = useState('');
  const [sendResults, setSendResults] = useState<Record<string, 'sent' | 'failed' | 'pending'>>({});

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

  const getSelectedGuestsList = () => {
    return guests.filter(g => selectedGuests.includes(g.id));
  };

  const handleSendAll = async () => {
    const selected = getSelectedGuestsList();
    if (selected.length === 0) {
      alert('Please select at least one guest to send invitations');
      return;
    }

    const confirmed = confirm(
      `You are about to send ${selected.length} invitation(s) via WhatsApp.\n\n` +
      `WhatsApp will open for each guest. You will need to click Send manually in WhatsApp.\n\n` +
      `Continue?`
    );

    if (!confirmed) return;

    setSending(true);
    setSendResults({});
    setCurrentProgress(0);
    
    const { success, failed } = await sendBulkWhatsApp(
      selected,
      messageTemplate,
      project,
      (current, _total, guestName) => {
        setCurrentProgress(current);
        setCurrentGuest(guestName);
        setSendResults(prev => ({ ...prev, [selected[current - 1].id]: 'sent' }));
        onSendStatus(selected[current - 1].id, 'sent');
      }
    );
    
    // Mark failed ones
    failed.forEach(guestId => {
      setSendResults(prev => ({ ...prev, [guestId]: 'failed' }));
      onSendStatus(guestId, 'failed');
    });
    
    setSending(false);
    onSendComplete(success);
    
    if (failed.length > 0) {
      alert(`Sent ${success.length} invitation(s). Failed: ${failed.length}. Check WhatsApp to complete sending.`);
    } else {
      alert(`Sent ${success.length} invitation(s) successfully!`);
    }
  };

  const handleSendSingle = (guest: Guest) => {
    const message = messageTemplate
      .replace(/{name}/g, guest.name)
      .replace(/{serialNumber}/g, guest.serialNumber)
      .replace(/{projectName}/g, project.name)
      .replace(/{cardStatus}/g, guest.cardStatus);
    
    openWhatsApp(guest.phoneNumber, message);
    onSendStatus(guest.id, 'sent');
    alert(`WhatsApp opened for ${guest.name}. Click Send to complete.`);
  };

  const selectedCount = selectedGuests.length;
  const sentCount = Object.values(sendResults).filter(r => r === 'sent').length;
  const failedCount = Object.values(sendResults).filter(r => r === 'failed').length;
  const totalSelected = getSelectedGuestsList().length;

  return (
    <div className="space-y-4">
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
            className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {sending ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Sending ({currentProgress}/{totalSelected}) - {currentGuest}
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Send to {selectedCount} Guest(s)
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
                className="bg-green-600 h-2 rounded-full transition-all duration-300"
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
              <span className="text-sm">{sentCount} Sent</span>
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

      {/* Guest List for Sending */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
              <tr>
                <th className="w-10 px-4 py-3"></th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Guest</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Serial Number</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600 dark:text-gray-300">Status</th>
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
                        <div>
                          <p className="font-medium text-gray-800 dark:text-white">{guest.name}</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">{guest.phoneNumber}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <code className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded font-mono">
                          {guest.serialNumber}
                        </code>
                      </td>
                      <td className="px-4 py-3">
                        {result === 'sent' && (
                          <span className="inline-flex items-center gap-1 text-green-600 text-sm">
                            <CheckCircle className="w-4 h-4" /> Sent
                          </span>
                        )}
                        {result === 'failed' && (
                          <span className="inline-flex items-center gap-1 text-red-600 text-sm">
                            <XCircle className="w-4 h-4" /> Failed
                          </span>
                        )}
                        {result === 'pending' && (
                          <span className="inline-flex items-center gap-1 text-yellow-600 text-sm">
                            <Clock className="w-4 h-4 animate-spin" /> Sending...
                          </span>
                        )}
                        {!result && guest.invitationStatus === 'sent' && (
                          <span className="inline-flex items-center gap-1 text-green-600 text-sm">
                            <CheckCircle className="w-4 h-4" /> Previously Sent
                          </span>
                        )}
                        {!result && guest.invitationStatus !== 'sent' && (
                          <span className="text-gray-400 text-sm">Not sent</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <button
                          onClick={() => handleSendSingle(guest)}
                          disabled={sending}
                          className="px-3 py-1 text-sm bg-green-500 text-white rounded-lg hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 mx-auto"
                        >
                          <Send className="w-3 h-3" />
                          Send
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Warning Note */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-800 dark:text-yellow-300">
          <p className="font-medium">Important:</p>
          <p>WhatsApp will open for each selected guest. You need to manually click Send in WhatsApp. The app works with WhatsApp Web or WhatsApp desktop app.</p>
          <p className="text-xs mt-1">💡 Tip: For best experience, use WhatsApp Desktop on PC or WhatsApp app on mobile.</p>
        </div>
      </div>
    </div>
  );
};