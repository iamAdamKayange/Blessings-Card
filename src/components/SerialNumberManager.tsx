import React, { useState } from 'react';
import { generateBatchSerialNumbers, SerialNumberOptions } from '@/utils/serialNumber';
import { Copy, Download, RefreshCw, Users } from 'lucide-react';

interface SerialNumberManagerProps {
  onGenerate: (serials: string[]) => void;
  existingSerials?: string[];
}

export const SerialNumberManager: React.FC<SerialNumberManagerProps> = ({
  onGenerate,
  existingSerials = []
}) => {
  const [count, setCount] = useState(10);
  const [prefix, setPrefix] = useState('BTS');
  const [suffix, setSuffix] = useState('');
  const [generatedSerials, setGeneratedSerials] = useState<string[]>(existingSerials);

  const handleGenerate = () => {
    const options: SerialNumberOptions = {
      prefix: prefix || undefined,
      suffix: suffix || undefined,
      startNumber: generatedSerials.length + 1
    };
    
    const serials = generateBatchSerialNumbers(count, options);
    const allSerials = [...generatedSerials, ...serials];
    setGeneratedSerials(allSerials);
    onGenerate(allSerials);
  };

  const handleCopyAll = () => {
    navigator.clipboard.writeText(generatedSerials.join('\n'));
    alert('All serial numbers copied to clipboard!');
  };

  const handleExport = () => {
    const dataStr = JSON.stringify(generatedSerials, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'serial-numbers.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const handleReset = () => {
    setGeneratedSerials([]);
    onGenerate([]);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center gap-2 mb-4">
        <Users className="w-6 h-6 text-primary-600" />
        <h3 className="text-lg font-semibold text-gray-800">Serial Number Manager</h3>
      </div>
      
      <div className="space-y-4 mb-6">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Prefix</label>
            <input
              type="text"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value.toUpperCase())}
              placeholder="BTS"
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Suffix</label>
            <input
              type="text"
              value={suffix}
              onChange={(e) => setSuffix(e.target.value.toUpperCase())}
              placeholder="Optional"
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Count</label>
            <input
              type="number"
              min="1"
              max="100"
              value={count}
              onChange={(e) => setCount(Math.min(100, Math.max(1, parseInt(e.target.value) || 1)))}
              className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <button onClick={handleGenerate} className="w-full btn-primary">
          <RefreshCw className="w-4 h-4 inline mr-2" />
          Generate Serial Numbers
        </button>
      </div>
      
      {generatedSerials.length > 0 && (
        <>
          <div className="border-t border-gray-200 pt-4 mb-4">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-medium text-gray-700">
                Generated: {generatedSerials.length} numbers
              </span>
              <div className="flex gap-2">
                <button onClick={handleCopyAll} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
                  <Copy className="w-4 h-4" />
                </button>
                <button onClick={handleExport} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition">
                  <Download className="w-4 h-4" />
                </button>
                <button onClick={handleReset} className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition">
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="max-h-48 overflow-y-auto bg-gray-50 rounded-lg p-3">
              <div className="space-y-1">
                {generatedSerials.map((serial, index) => (
                  <div key={index} className="text-sm font-mono text-gray-700 py-1 border-b border-gray-200 last:border-0">
                    {serial}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};