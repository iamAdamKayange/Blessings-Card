// src/components/reports/ExportButtons.tsx

import React from 'react';
import { FileText, Printer, FileSpreadsheet } from 'lucide-react';

interface ExportButtonsProps {
  onExportCSV: () => void;
  onExportJSON: () => void;
  onPrint: () => void;
}

export const ExportButtons: React.FC<ExportButtonsProps> = ({ onExportCSV, onExportJSON, onPrint }) => {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        onClick={onExportCSV}
        className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
      >
        <FileSpreadsheet className="w-4 h-4" />
        Export CSV
      </button>
      <button
        onClick={onExportJSON}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
      >
        <FileText className="w-4 h-4" />
        Export JSON
      </button>
      <button
        onClick={onPrint}
        className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition flex items-center gap-2"
      >
        <Printer className="w-4 h-4" />
        Print Report
      </button>
    </div>
  );
};