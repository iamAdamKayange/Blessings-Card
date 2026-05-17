// src/pages/Invitations.tsx

import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, Settings, Users, Loader, Smartphone } from 'lucide-react';
import { Project } from '@/types/project';
import { Guest } from '@/types/guest';
import { MessageTemplateEditor } from '@/components/invitations/MessageTemplateEditor';
import { WhatsAppSender } from '@/components/invitations/WhatsAppSender';
import { SMSSender } from '@/components/invitations/SMSSender';
import { useDatabase } from '@/hooks/useDatabase';

interface InvitationsProps {
  project: Project;
  onUpdate: (project: Project) => void;
}

type SendMethod = 'whatsapp' | 'sms';

export const Invitations: React.FC<InvitationsProps> = ({ project, onUpdate }) => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [sendMethod, setSendMethod] = useState<SendMethod>('whatsapp');
  const [messageTemplate, setMessageTemplate] = useState(project.settings.defaultMessageTemplate);
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  
  const { getGuestsByProject, updateGuest } = useDatabase();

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

  const handleSaveTemplate = async (template: string) => {
    setMessageTemplate(template);
    const updatedProject = {
      ...project,
      settings: {
        ...project.settings,
        defaultMessageTemplate: template
      }
    };
    await onUpdate(updatedProject);
    setShowTemplateEditor(false);
    alert('Message template saved successfully!');
  };

  const handleSendComplete = async (guestIds: string[]) => {
    // Update invitation status for sent guests
    for (const guestId of guestIds) {
      const guest = guests.find(g => g.id === guestId);
      if (guest && guest.invitationStatus !== 'sent') {
        const updatedGuest = { ...guest, invitationStatus: 'sent' as const, invitationSentAt: new Date().toISOString() };
        await updateGuest(updatedGuest);
      }
    }
    await loadGuests();
    
    // Update project stats
    const updatedGuests = await getGuestsByProject(project.id);
    const invitedSent = updatedGuests.filter(g => g.invitationStatus === 'sent').length;
    const updatedProject = {
      ...project,
      stats: {
        ...project.stats,
        invitedSent
      }
    };
    onUpdate(updatedProject);
  };

  const handleSendStatus = async (guestId: string, status: 'sent' | 'failed') => {
    if (status === 'sent') {
      const guest = guests.find(g => g.id === guestId);
      if (guest && guest.invitationStatus !== 'sent') {
        const updatedGuest = { ...guest, invitationStatus: 'sent' as const, invitationSentAt: new Date().toISOString() };
        await updateGuest(updatedGuest);
      }
    }
  };

  const getInvitedCount = () => {
    return guests.filter(g => g.invitationStatus === 'sent').length;
  };

  const getPendingCount = () => {
    return guests.filter(g => g.invitationStatus === 'pending').length;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="w-8 h-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Send Invitations</h1>
            <p className="text-gray-500 text-sm mt-1">
              Project: <span className="font-medium text-gray-700">{project.name}</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowTemplateEditor(true)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition flex items-center gap-2"
            >
              <Settings className="w-4 h-4" />
              Edit Template
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Total Guests</p>
                <p className="text-2xl font-bold">{guests.length}</p>
              </div>
              <Users className="w-8 h-8 opacity-80" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Invitations Sent</p>
                <p className="text-2xl font-bold">{getInvitedCount()}</p>
              </div>
              <Send className="w-8 h-8 opacity-80" />
            </div>
          </div>
          <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl p-4 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm opacity-90">Pending</p>
                <p className="text-2xl font-bold">{getPendingCount()}</p>
              </div>
              <MessageSquare className="w-8 h-8 opacity-80" />
            </div>
          </div>
        </div>

        {/* Method Selection Tabs */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => setSendMethod('whatsapp')}
            className={`px-6 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
              sendMethod === 'whatsapp'
                ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Send className="w-4 h-4" />
            WhatsApp
          </button>
          <button
            onClick={() => setSendMethod('sms')}
            className={`px-6 py-2 rounded-lg font-medium transition flex items-center gap-2 ${
              sendMethod === 'sms'
                ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            SMS
          </button>
        </div>

        {/* Sender Component */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          {sendMethod === 'whatsapp' ? (
            <WhatsAppSender
              guests={guests}
              project={project}
              messageTemplate={messageTemplate}
              onSendComplete={handleSendComplete}
              onSendStatus={handleSendStatus}
            />
          ) : (
            <SMSSender
              guests={guests}
              project={project}
              onSendComplete={handleSendComplete}
            />
          )}
        </div>
      </div>

      {/* Template Editor Modal */}
      {showTemplateEditor && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Edit Message Template</h2>
                <button
                  onClick={() => setShowTemplateEditor(false)}
                  className="p-1 rounded-lg hover:bg-gray-100"
                >
                  ✕
                </button>
              </div>
              <MessageTemplateEditor
                initialTemplate={messageTemplate}
                onSave={handleSaveTemplate}
                onPreview={(template) => {
                  const preview = template
                    .replace(/{name}/g, 'John Doe')
                    .replace(/{serialNumber}/g, 'BTS-123456')
                    .replace(/{projectName}/g, project.name)
                    .replace(/{cardStatus}/g, 'Single');
                  alert('Preview:\n\n' + preview);
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};