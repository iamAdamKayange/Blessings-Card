import React, { useState } from 'react';
import { exportCardToPDF } from '@/utils/pdfExport';
import { Download, FileText, Loader } from 'lucide-react';

interface ExportPDFProps {
  cardId: string;
  cardName: string;
}

export const ExportPDF: React.FC<ExportPDFProps> = ({ cardId, cardName }) => {
  const [exporting, setExporting] = useState(false);
  const [format, setFormat] = useState<'a4' | 'letter'>('a4');
  const [quality, setQuality] = useState<'standard' | 'high'>('high');

  const handleExport = async () => {
    setExporting(true);
    try {
      const filename = `${cardName.toLowerCase().replace(/\s+/g, '-')}-invitation.pdf`;
      await exportCardToPDF(cardId, filename);
    } catch (error) {
      console.error('Export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-6 h-6 text-primary-600" />
        <h3 className="text-lg font-semibold text-gray-800">Export Settings</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Paper Size</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setFormat('a4')}
              className={`py-2 px-4 rounded-lg transition ${
                format === 'a4'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              A4 (210 x 297mm)
            </button>
            <button
              onClick={() => setFormat('letter')}
              className={`py-2 px-4 rounded-lg transition ${
                format === 'letter'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Letter (8.5 x 11")
            </button>
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Quality</label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setQuality('standard')}
              className={`py-2 px-4 rounded-lg transition ${
                quality === 'standard'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Standard (Faster)
            </button>
            <button
              onClick={() => setQuality('high')}
              className={`py-2 px-4 rounded-lg transition ${
                quality === 'high'
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              High Quality (Slower)
            </button>
          </div>
        </div>
        
        <button
          onClick={handleExport}
          disabled={exporting}
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {exporting ? (
            <>
              <Loader className="w-4 h-4 inline mr-2 animate-spin" />
              Exporting...
            </>
          ) : (
            <>
              <Download className="w-4 h-4 inline mr-2" />
              Export as PDF
            </>
          )}
        </button>
        
        <p className="text-xs text-gray-500 text-center mt-4">
          Your card will be exported as a high-quality PDF file ready for printing or digital sharing.
        </p>
      </div>
    </div>
  );
};