// src/components/dashboard/NewProjectModal.tsx

import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';

interface NewProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (name: string, description: string) => void;
}

export const NewProjectModal: React.FC<NewProjectModalProps> = ({ isOpen, onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [eventType, setEventType] = useState('wedding');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onCreate(name.trim(), description);
      setName('');
      setDescription('');
      onClose();
    }
  };

  const eventTypes = [
    { id: 'wedding', label: 'Wedding', icon: '💒', color: 'from-pink-500 to-rose-500' },
    { id: 'birthday', label: 'Birthday', icon: '🎂', color: 'from-blue-500 to-cyan-500' },
    { id: 'corporate', label: 'Corporate', icon: '🏢', color: 'from-indigo-500 to-blue-500' },
    { id: 'graduation', label: 'Graduation', icon: '🎓', color: 'from-green-500 to-emerald-500' },
    { id: 'religious', label: 'Religious', icon: '⛪', color: 'from-purple-500 to-violet-500' },
    { id: 'other', label: 'Other', icon: '🎉', color: 'from-gray-500 to-gray-600' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-r from-primary-500 to-primary-600 p-2 rounded-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Create New Project</h2>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 transition">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Name *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Smith & Jane Wedding"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Event Type
            </label>
            <div className="grid grid-cols-3 gap-2">
              {eventTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setEventType(type.id)}
                  className={`
                    py-2 px-3 rounded-lg text-sm font-medium transition-all
                    ${eventType === type.id 
                      ? `bg-gradient-to-r ${type.color} text-white shadow-md` 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  <span className="mr-1">{type.icon}</span> {type.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your event..."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition resize-none"
            />
          </div>

          {/* Quick Tips */}
          <div className="bg-gradient-to-r from-primary-50 to-pink-50 rounded-lg p-3">
            <p className="text-xs text-gray-600 mb-2">✨ Quick Tips:</p>
            <ul className="text-xs text-gray-500 space-y-1">
              <li className="flex items-center gap-2">• You can always edit this later</li>
              <li className="flex items-center gap-2">• Add guests after creating the project</li>
              <li className="flex items-center gap-2">• Design your card in the Card Designer tab</li>
            </ul>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg hover:from-primary-700 hover:to-primary-800 transition shadow-md"
            >
              Create Project
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};