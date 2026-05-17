// src/components/designer/Toolbar.tsx - Professional Design

import React from 'react';
import { 
  Type, Square, Circle, Triangle, Image as ImageIcon, 
  QrCode, Palette, Undo, Redo, Trash2, Copy, 
  BringToFront, SendToBack, Download, Save} from 'lucide-react';

interface ToolbarProps {
  onAddText: () => void;
  onAddRectangle: () => void;
  onAddCircle: () => void;
  onAddTriangle: () => void;
  onAddImage: () => void;
  onAddQRPlaceholder: () => void;
  onColorChange: (color: string) => void;
  onUndo: () => void;
  onRedo: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onBringToFront: () => void;
  onSendToBack: () => void;
  onSave: () => void;
  onExport: () => void;
  canUndo: boolean;
  canRedo: boolean;
  hasSelection: boolean;
  selectedElementType?: string;
}

export const Toolbar: React.FC<ToolbarProps> = ({
  onAddText,
  onAddRectangle,
  onAddCircle,
  onAddTriangle,
  onAddImage,
  onAddQRPlaceholder,
  onColorChange,
  onUndo,
  onRedo,
  onDelete,
  onDuplicate,
  onBringToFront,
  onSendToBack,
  onSave,
  onExport,
  canUndo,
  canRedo,
  hasSelection}) => {
  return (
    <div className="flex items-center justify-between">
      {/* Left - Insert Tools */}
      <div className="flex items-center gap-1">
        <div className="flex items-center gap-0.5 border-r border-gray-200 dark:border-gray-700 pr-2 mr-2">
          <button
            onClick={onAddText}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition group"
            title="Add Text"
          >
            <Type className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddRectangle}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title="Add Rectangle"
          >
            <Square className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddCircle}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title="Add Circle"
          >
            <Circle className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddTriangle}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title="Add Triangle"
          >
            <Triangle className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddImage}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title="Add Image"
          >
            <ImageIcon className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddQRPlaceholder}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            title="Add QR Code"
          >
            <QrCode className="w-4 h-4 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Color Picker */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-gray-700 pr-2 mr-2">
          <div className="relative">
            <input
              type="color"
              onChange={(e) => onColorChange(e.target.value)}
              className="w-7 h-7 rounded cursor-pointer border border-gray-300 dark:border-gray-600"
              title="Background Color"
            />
            <Palette className="w-3 h-3 absolute -bottom-1 -right-1 text-gray-500" />
          </div>
        </div>

        {/* Edit Actions */}
        <div className="flex items-center gap-0.5 border-r border-gray-200 dark:border-gray-700 pr-2 mr-2">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`p-2 rounded-lg transition ${
              canUndo ? 'hover:bg-gray-100 dark:hover:bg-gray-700' : 'opacity-40 cursor-not-allowed'
            }`}
            title="Undo"
          >
            <Undo className="w-4 h-4" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`p-2 rounded-lg transition ${
              canRedo ? 'hover:bg-gray-100 dark:hover:bg-gray-700' : 'opacity-40 cursor-not-allowed'
            }`}
            title="Redo"
          >
            <Redo className="w-4 h-4" />
          </button>
        </div>

        {/* Selection Actions */}
        {hasSelection && (
          <div className="flex items-center gap-0.5 border-r border-gray-200 dark:border-gray-700 pr-2 mr-2">
            <button
              onClick={onDuplicate}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title="Duplicate"
            >
              <Copy className="w-4 h-4" />
            </button>
            <button
              onClick={onBringToFront}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title="Bring to Front"
            >
              <BringToFront className="w-4 h-4" />
            </button>
            <button
              onClick={onSendToBack}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title="Send to Back"
            >
              <SendToBack className="w-4 h-4" />
            </button>
            <button
              onClick={onDelete}
              className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition text-red-500"
              title="Delete"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Right - Save & Export */}
      <div className="flex items-center gap-2">
        <button
          onClick={onSave}
          className="px-3 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-medium flex items-center gap-2"
        >
          <Save className="w-3 h-3" />
          Save
        </button>
        <button
          onClick={onExport}
          className="px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-sm font-medium flex items-center gap-2"
        >
          <Download className="w-3 h-3" />
          Export
        </button>
      </div>
    </div>
  );
};