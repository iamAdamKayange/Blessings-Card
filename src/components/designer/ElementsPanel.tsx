// src/components/designer/ElementsPanel.tsx

import React from 'react';
import { Layers, EyeOff, Lock, Trash2 } from 'lucide-react';
import { CardElement } from '@/types/design';

interface ElementsPanelProps {
  elements: CardElement[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleVisibility?: (id: string) => void;
  onToggleLock?: (id: string) => void;
}

export const ElementsPanel: React.FC<ElementsPanelProps> = ({
  elements,
  selectedId,
  onSelect,
  onDelete,
  onToggleVisibility,
  onToggleLock
}) => {
  const getElementIcon = (type: string) => {
    switch (type) {
      case 'text': return '📝';
      case 'shape': return '🔷';
      case 'image': return '🖼️';
      case 'qr-placeholder': return '📱';
      default: return '📄';
    }
  };

  const getElementPreview = (element: CardElement) => {
    if (element.type === 'text') {
      return element.content.substring(0, 30) + (element.content.length > 30 ? '...' : '');
    }
    if (element.type === 'shape') {
      return `${element.shapeType} shape`;
    }
    if (element.type === 'image') {
      return 'Image';
    }
    return 'QR Code Placeholder';
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-4">
      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-gray-100">
        <Layers className="w-5 h-5 text-primary-600" />
        <h3 className="font-semibold text-gray-800">Layers</h3>
        <span className="text-xs text-gray-400 ml-auto">{elements.length} items</span>
      </div>

      <div className="space-y-1 max-h-96 overflow-y-auto">
        {elements.length === 0 ? (
          <div className="text-center py-8 text-gray-400">
            <Layers className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No elements yet</p>
            <p className="text-xs mt-1">Add elements from toolbar</p>
          </div>
        ) : (
          elements.map((element) => (
            <div
              key={element.id}
              className={`
                flex items-center gap-2 p-2 rounded-lg cursor-pointer transition group
                ${selectedId === element.id 
                  ? 'bg-gradient-to-r from-primary-50 to-primary-100 border-l-4 border-primary-500' 
                  : 'hover:bg-gray-50'
                }
              `}
              onClick={() => onSelect(element.id)}
            >
              <span className="text-lg">{getElementIcon(element.type)}</span>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-700 truncate">
                  {getElementPreview(element)}
                </p>
                <p className="text-xs text-gray-400">
                  {element.type} • z-index: {element.zIndex}
                </p>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                {onToggleVisibility && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleVisibility(element.id); }}
                    className="p-1 rounded hover:bg-gray-200"
                  >
                    <EyeOff className="w-3 h-3 text-gray-500" />
                  </button>
                )}
                {onToggleLock && (
                  <button
                    onClick={(e) => { e.stopPropagation(); onToggleLock(element.id); }}
                    className="p-1 rounded hover:bg-gray-200"
                  >
                    <Lock className="w-3 h-3 text-gray-500" />
                  </button>
                )}
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(element.id); }}
                  className="p-1 rounded hover:bg-red-100"
                >
                  <Trash2 className="w-3 h-3 text-red-500" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Order hint */}
      {elements.length > 1 && (
        <div className="mt-4 pt-3 border-t border-gray-100">
          <p className="text-xs text-gray-400 text-center">
            Tip: Elements with higher z-index appear on top
          </p>
        </div>
      )}
    </div>
  );
};