// src/components/invitations/MessageTemplateEditor.tsx

import React, { useState } from 'react';
import { Save, RotateCcw, Eye, Code } from 'lucide-react';

interface MessageTemplateEditorProps {
  initialTemplate: string;
  onSave: (template: string) => void;
  onPreview: (template: string) => void;
}

export const MessageTemplateEditor: React.FC<MessageTemplateEditorProps> = ({
  initialTemplate,
  onSave,
  onPreview
}) => {
  const [template, setTemplate] = useState(initialTemplate);
  const [showVariables, setShowVariables] = useState(false);

  const variables = [
    { name: '{name}', description: 'Guest full name' },
    { name: '{serialNumber}', description: 'Unique serial number' },
    { name: '{projectName}', description: 'Event/Project name' },
    { name: '{cardStatus}', description: 'Single or Double entry' },
    { name: '{phoneNumber}', description: 'Guest phone number' },
  ];

  const insertVariable = (variable: string) => {
    setTemplate(template + variable);
  };

  const resetTemplate = () => {
    setTemplate(initialTemplate);
  };

  const handleSave = () => {
    onSave(template);
  };

  const handlePreview = () => {
    onPreview(template);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-gray-800">Message Template</h3>
          <button
            onClick={() => setShowVariables(!showVariables)}
            className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            <Code className="w-3 h-3" />
            Variables
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={resetTemplate}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
            title="Reset to default"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={handlePreview}
            className="px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition flex items-center gap-1"
          >
            <Eye className="w-4 h-4" />
            Preview
          </button>
          <button
            onClick={handleSave}
            className="px-3 py-1.5 text-sm bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:from-primary-600 hover:to-primary-700 transition flex items-center gap-1"
          >
            <Save className="w-4 h-4" />
            Save Template
          </button>
        </div>
      </div>

      {/* Variables Panel */}
      {showVariables && (
        <div className="bg-blue-50 rounded-lg p-3">
          <p className="text-xs font-medium text-blue-800 mb-2">Available Variables:</p>
          <div className="flex flex-wrap gap-2">
            {variables.map((v) => (
              <button
                key={v.name}
                onClick={() => insertVariable(v.name)}
                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 transition"
                title={v.description}
              >
                {v.name}
              </button>
            ))}
          </div>
          <p className="text-xs text-blue-600 mt-2">
            Click on any variable to insert it into your message
          </p>
        </div>
      )}

      {/* Template Editor */}
      <textarea
        value={template}
        onChange={(e) => setTemplate(e.target.value)}
        rows={12}
        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
        placeholder="Write your invitation message here..."
      />

      <div className="bg-gray-50 rounded-lg p-3">
        <p className="text-xs text-gray-500">
          💡 Tip: Use variables to personalize each message. The message will be sent via WhatsApp Web/App.
        </p>
      </div>
    </div>
  );
};