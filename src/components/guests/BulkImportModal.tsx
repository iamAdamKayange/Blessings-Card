// src/components/guests/BulkImportModal.tsx

import React, { useState } from 'react';
import { X, Upload, FileSpreadsheet, Download, AlertCircle } from 'lucide-react';
import { CreateGuestDTO } from '@/types/guest';

interface BulkImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImport: (guests: CreateGuestDTO[]) => void;
}

export const BulkImportModal: React.FC<BulkImportModalProps> = ({
  isOpen,
  onClose,
  onImport
}) => {
  const [, setCsvData] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<CreateGuestDTO[]>([]);

  if (!isOpen) return null;

  const parseCSV = (content: string): CreateGuestDTO[] => {
    const lines = content.trim().split('\n');
    const headers = lines[0].toLowerCase().split(',');
    
    const nameIndex = headers.findIndex(h => h.includes('name'));
    const phoneIndex = headers.findIndex(h => h.includes('phone'));
    const emailIndex = headers.findIndex(h => h.includes('email'));
    const statusIndex = headers.findIndex(h => h.includes('status') || h.includes('card'));
    
    const guests: CreateGuestDTO[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      if (values.length >= 2 && values[0].trim()) {
        guests.push({
          name: nameIndex >= 0 ? values[nameIndex]?.trim() : values[0]?.trim(),
          phoneNumber: phoneIndex >= 0 ? values[phoneIndex]?.trim() : values[1]?.trim(),
          email: emailIndex >= 0 ? values[emailIndex]?.trim() : undefined,
          cardStatus: statusIndex >= 0 && values[statusIndex]?.toLowerCase().includes('double') ? 'Double' : 'Single',
          notes: ''
        });
      }
    }
    
    return guests;
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      setCsvData(content);
      
      try {
        const guests = parseCSV(content);
        setPreview(guests);
        setError(null);
      } catch (err) {
        setError('Failed to parse CSV file. Please check format.');
        setPreview([]);
      }
    };
    reader.readAsText(file);
  };

  const handleImport = () => {
    if (preview.length > 0) {
      onImport(preview);
      onClose();
      setCsvData('');
      setPreview([]);
    }
  };

  const downloadTemplate = () => {
    const template = 'Name,Phone Number,Email,Card Status\nJohn Doe,255712345678,john@example.com,Single\nJane Smith,255798765432,jane@example.com,Double';
    const blob = new Blob([template], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'guest_import_template.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100 sticky top-0 bg-white">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-2 rounded-lg">
              <Upload className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Bulk Import Guests</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 transition">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Template Download */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <FileSpreadsheet className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-medium text-blue-800">CSV Template</p>
                <p className="text-xs text-blue-600 mt-1">
                  Download the template to see the correct format. Include headers: Name, Phone Number, Email, Card Status
                </p>
                <button
                  onClick={downloadTemplate}
                  className="mt-2 text-sm text-blue-700 hover:underline flex items-center gap-1"
                >
                  <Download className="w-3 h-3" /> Download Template
                </button>
              </div>
            </div>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload CSV File
            </label>
            <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-primary-400 transition">
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
                id="csv-upload"
              />
              <label
                htmlFor="csv-upload"
                className="cursor-pointer flex flex-col items-center gap-2"
              >
                <Upload className="w-8 h-8 text-gray-400" />
                <span className="text-sm text-gray-600">Click to upload CSV file</span>
                <span className="text-xs text-gray-400">or drag and drop</span>
              </label>
            </div>
          </div>

          {/* Preview */}
          {preview.length > 0 && (
            <div>
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-medium text-gray-800">Preview ({preview.length} guests)</h3>
                {error && (
                  <div className="flex items-center gap-1 text-red-600 text-sm">
                    <AlertCircle className="w-4 h-4" />
                    {error}
                  </div>
                )}
              </div>
              <div className="border rounded-lg overflow-hidden max-h-64 overflow-y-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-2 text-left">Name</th>
                      <th className="px-3 py-2 text-left">Phone</th>
                      <th className="px-3 py-2 text-left">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preview.slice(0, 10).map((guest, idx) => (
                      <tr key={idx} className="border-t border-gray-100">
                        <td className="px-3 py-2">{guest.name}</td>
                        <td className="px-3 py-2">{guest.phoneNumber}</td>
                        <td className="px-3 py-2">
                          <span className={`text-xs px-2 py-0.5 rounded ${
                            guest.cardStatus === 'Double' 
                              ? 'bg-purple-100 text-purple-700' 
                              : 'bg-blue-100 text-blue-700'
                          }`}>
                            {guest.cardStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 10 && (
                  <p className="text-xs text-gray-400 text-center py-2">
                    +{preview.length - 10} more guests
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 pt-4">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={preview.length === 0}
              className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Import {preview.length} Guests
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};