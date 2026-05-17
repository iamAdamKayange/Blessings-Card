// src/pages/Guests.tsx

import React, { useState, useEffect } from 'react';
import { Plus, Upload } from 'lucide-react';
import { GuestList } from '@/components/guests/GuestList';
import { GuestForm } from '@/components/guests/GuestForm';
import { QRCodeModal } from '@/components/guests/QRCodeModal';
import { BulkImportModal } from '@/components/guests/BulkImportModal';
import { Project } from '@/types/project';
import { Guest, CreateGuestDTO } from '@/types/guest';
import { useDatabase } from '@/hooks/useDatabase';

interface GuestsProps {
  project: Project;
  onUpdate: (project: Project) => void;
}

export const Guests: React.FC<GuestsProps> = ({ project, onUpdate }) => {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null);
  
  const { getGuestsByProject, addGuest, bulkAddGuests, deleteGuest, updateGuest } = useDatabase();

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

  const handleAddGuest = async (guestData: CreateGuestDTO) => {
    const newGuest = await addGuest(project.id, guestData);
    if (newGuest) {
      // Generate QR code for the guest
      const qrData = JSON.stringify({
        guestId: newGuest.id,
        name: newGuest.name,
        serialNumber: newGuest.serialNumber,
        phoneNumber: newGuest.phoneNumber,
        eventId: project.id,
        eventName: project.name
      });
      
      const updatedGuest = { ...newGuest, qrCodeData: qrData };
      await updateGuest(updatedGuest);
      
      await loadGuests();
      
      // Update project stats
      const updatedProject = {
        ...project,
        stats: {
          ...project.stats,
          totalGuests: guests.length + 1
        }
      };
      onUpdate(updatedProject);
    }
  };

  const handleBulkImport = async (guestsData: CreateGuestDTO[]) => {
    const newGuests = await bulkAddGuests(project.id, guestsData);
    if (newGuests && newGuests.length > 0) {
      // Generate QR codes for all new guests
      for (const guest of newGuests) {
        const qrData = JSON.stringify({
          guestId: guest.id,
          name: guest.name,
          serialNumber: guest.serialNumber,
          phoneNumber: guest.phoneNumber,
          eventId: project.id,
          eventName: project.name
        });
        await updateGuest({ ...guest, qrCodeData: qrData });
      }
      
      await loadGuests();
      
      const updatedProject = {
        ...project,
        stats: {
          ...project.stats,
          totalGuests: guests.length + newGuests.length
        }
      };
      onUpdate(updatedProject);
    }
  };

  const handleDeleteGuest = async (guest: Guest) => {
    if (confirm(`Are you sure you want to delete ${guest.name}?`)) {
      await deleteGuest(guest.id);
      await loadGuests();
      
      const updatedProject = {
        ...project,
        stats: {
          ...project.stats,
          totalGuests: guests.length - 1
        }
      };
      onUpdate(updatedProject);
    }
  };

  const handleViewQR = (guest: Guest) => {
    setSelectedGuest(guest);
    setShowQRModal(true);
  };

  const handleSendInvitation = (guest: Guest) => {
    // Will implement in Phase 5
    alert(`Send invitation to ${guest.name} via WhatsApp - Coming in Phase 5!`);
  };

  const handleBulkExport = (selectedGuests: Guest[]) => {
    const exportData = selectedGuests.map(g => ({
      name: g.name,
      phoneNumber: g.phoneNumber,
      serialNumber: g.serialNumber,
      cardStatus: g.cardStatus,
      invitationStatus: g.invitationStatus,
      attendanceStatus: g.attendanceStatus
    }));
    
    const dataStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${project.name}_guests_export.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      <div className="p-6 lg:p-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Guest Management</h1>
            <p className="text-gray-500 text-sm mt-1">
              Project: <span className="font-medium text-gray-700">{project.name}</span>
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => setShowBulkModal(true)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition flex items-center gap-2"
            >
              <Upload className="w-4 h-4" />
              Bulk Import
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition shadow-md flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Add Guest
            </button>
          </div>
        </div>

        {/* Guest List */}
        <GuestList
          guests={guests}
          loading={loading}
          onViewQR={handleViewQR}
          onSendInvitation={handleSendInvitation}
          onDelete={handleDeleteGuest}
          onBulkExport={handleBulkExport}
        />
      </div>

      {/* Modals */}
      <GuestForm
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddGuest}
        title="Add New Guest"
      />

      <BulkImportModal
        isOpen={showBulkModal}
        onClose={() => setShowBulkModal(false)}
        onImport={handleBulkImport}
      />

      <QRCodeModal
        isOpen={showQRModal}
        guest={selectedGuest}
        projectName={project.name}
        onClose={() => {
          setShowQRModal(false);
          setSelectedGuest(null);
        }}
      />
    </div>
  );
};