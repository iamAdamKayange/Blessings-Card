// src/components/guests/GuestList.tsx

import React, { useState } from 'react';
import { Guest, CardStatus, InvitationStatus, AttendanceStatus } from '@/types/guest';
import { 
  Search, Download, QrCode, Mail, CheckCircle, 
  XCircle, Clock, Phone, MoreVertical, Trash2,
  ChevronLeft, ChevronRight, Users
} from 'lucide-react';

interface GuestListProps {
  guests: Guest[];
  loading: boolean;
  onViewQR: (guest: Guest) => void;
  onSendInvitation: (guest: Guest) => void;
  onDelete: (guest: Guest) => void;
  onBulkExport: (guests: Guest[]) => void;
}

export const GuestList: React.FC<GuestListProps> = ({
  guests,
  loading,
  onViewQR,
  onSendInvitation,
  onDelete,
  onBulkExport
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<CardStatus | 'all'>('all');
  const [attendanceFilter, setAttendanceFilter] = useState<AttendanceStatus | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedGuests, setSelectedGuests] = useState<string[]>([]);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);
  const itemsPerPage = 10;

  // Filter guests
  const filteredGuests = guests.filter(guest => {
    const matchesSearch = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          guest.phoneNumber.includes(searchTerm) ||
                          guest.serialNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || guest.cardStatus === statusFilter;
    const matchesAttendance = attendanceFilter === 'all' || guest.attendanceStatus === attendanceFilter;
    return matchesSearch && matchesStatus && matchesAttendance;
  });

  // Pagination
  const totalPages = Math.ceil(filteredGuests.length / itemsPerPage);
  const paginatedGuests = filteredGuests.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Stats
  const stats = {
    total: guests.length,
    single: guests.filter(g => g.cardStatus === 'Single').length,
    double: guests.filter(g => g.cardStatus === 'Double').length,
    invited: guests.filter(g => g.invitationStatus === 'sent').length,
    attended: guests.filter(g => g.attendanceStatus === 'attended').length
  };

  const getStatusBadge = (status: InvitationStatus | AttendanceStatus) => {
    switch (status) {
      case 'sent':
        return <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-green-100 text-green-700"><CheckCircle className="w-3 h-3" /> Sent</span>;
      case 'pending':
        return <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-700"><Clock className="w-3 h-3" /> Pending</span>;
      case 'attended':
        return <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-green-100 text-green-700"><CheckCircle className="w-3 h-3" /> Attended</span>;
      case 'declined':
        return <span className="inline-flex items-center gap-1 px-2 py-1 text-xs rounded-full bg-red-100 text-red-700"><XCircle className="w-3 h-3" /> Declined</span>;
      default:
        return null;
    }
  };

  const handleSelectAll = () => {
    if (selectedGuests.length === paginatedGuests.length) {
      setSelectedGuests([]);
    } else {
      setSelectedGuests(paginatedGuests.map(g => g.id));
    }
  };

  const handleSelectGuest = (id: string) => {
    if (selectedGuests.includes(id)) {
      setSelectedGuests(selectedGuests.filter(g => g !== id));
    } else {
      setSelectedGuests([...selectedGuests, id]);
    }
  };

  const handleBulkExport = () => {
    const selected = guests.filter(g => selectedGuests.includes(g.id));
    onBulkExport(selected);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl p-3 text-white">
          <p className="text-xs opacity-90">Total</p>
          <p className="text-xl font-bold">{stats.total}</p>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl p-3 text-white">
          <p className="text-xs opacity-90">Single</p>
          <p className="text-xl font-bold">{stats.single}</p>
        </div>
        <div className="bg-gradient-to-r from-pink-500 to-pink-600 rounded-xl p-3 text-white">
          <p className="text-xs opacity-90">Double</p>
          <p className="text-xl font-bold">{stats.double}</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl p-3 text-white">
          <p className="text-xs opacity-90">Invited</p>
          <p className="text-xl font-bold">{stats.invited}</p>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl p-3 text-white">
          <p className="text-xs opacity-90">Attended</p>
          <p className="text-xl font-bold">{stats.attended}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, phone, or serial number..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as CardStatus | 'all')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Status</option>
            <option value="Single">Single</option>
            <option value="Double">Double</option>
          </select>
          <select
            value={attendanceFilter}
            onChange={(e) => setAttendanceFilter(e.target.value as AttendanceStatus | 'all')}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
          >
            <option value="all">All Attendance</option>
            <option value="pending">Pending</option>
            <option value="attended">Attended</option>
          </select>
          
          {selectedGuests.length > 0 && (
            <button
              onClick={handleBulkExport}
              className="px-4 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg hover:from-green-600 hover:to-green-700 transition flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export ({selectedGuests.length})
            </button>
          )}
        </div>
      </div>

      {/* Guest Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={selectedGuests.length === paginatedGuests.length && paginatedGuests.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300"
                  />
                </th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Guest</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Serial Number</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Status</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Invitation</th>
                <th className="text-left px-4 py-3 text-sm font-semibold text-gray-600">Attendance</th>
                <th className="text-center px-4 py-3 text-sm font-semibold text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedGuests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400">
                    <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>No guests found</p>
                    <p className="text-sm">Add your first guest using the form above</p>
                  </td>
                </tr>
              ) : (
                paginatedGuests.map((guest) => (
                  <tr key={guest.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedGuests.includes(guest.id)}
                        onChange={() => handleSelectGuest(guest.id)}
                        className="rounded border-gray-300"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div>
                        <p className="font-medium text-gray-800">{guest.name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
                          <Phone className="w-3 h-3" /> {guest.phoneNumber}
                        </p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 px-2 py-1 rounded font-mono">
                        {guest.serialNumber}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex px-2 py-1 text-xs rounded-full font-medium ${
                        guest.cardStatus === 'Single' 
                          ? 'bg-blue-100 text-blue-700' 
                          : 'bg-purple-100 text-purple-700'
                      }`}>
                        {guest.cardStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(guest.invitationStatus)}
                    </td>
                    <td className="px-4 py-3">
                      {getStatusBadge(guest.attendanceStatus)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="relative flex justify-center">
                        <button
                          onClick={() => setMenuOpen(menuOpen === guest.id ? null : guest.id)}
                          className="p-1 rounded-lg hover:bg-gray-100"
                        >
                          <MoreVertical className="w-5 h-5 text-gray-500" />
                        </button>
                        
                        {menuOpen === guest.id && (
                          <div className="absolute right-0 top-full mt-1 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-10 min-w-32">
                            <button
                              onClick={() => {
                                onViewQR(guest);
                                setMenuOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                            >
                              <QrCode className="w-4 h-4" /> View QR
                            </button>
                            <button
                              onClick={() => {
                                onSendInvitation(guest);
                                setMenuOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                            >
                              <Mail className="w-4 h-4" /> Send Invite
                            </button>
                            <hr className="my-1" />
                            <button
                              onClick={() => {
                                onDelete(guest);
                                setMenuOpen(null);
                              }}
                              className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                            >
                              <Trash2 className="w-4 h-4" /> Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center px-4 py-3 border-t border-gray-200">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-sm text-gray-600">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};