// src/components/designer/Toolbar.tsx - Add scroll on mobile

import React, { useState, useEffect } from 'react';
import { 
  Type, Square, Circle, Triangle, Image as ImageIcon, 
  QrCode, Palette, Undo, Redo, Trash2, Copy, 
  BringToFront, SendToBack, Download, Save,
  ChevronLeft, ChevronRight
} from 'lucide-react';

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
  const [] = useState(0);
  const [showLeftArrow, setShowLeftArrow] = useState(false);
  const [showRightArrow, setShowRightArrow] = useState(false);
  const toolbarRef = React.useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkScroll = () => {
      if (toolbarRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = toolbarRef.current;
        setShowLeftArrow(scrollLeft > 0);
        setShowRightArrow(scrollLeft < scrollWidth - clientWidth - 10);
      }
    };
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (toolbarRef.current) {
      const scrollAmount = 200;
      toolbarRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative">
      {/* Left scroll arrow */}
      {showLeftArrow && (
        <button
          onClick={() => scroll('left')}
          className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white dark:bg-gray-800 shadow-md rounded-full p-1 md:hidden"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
      )}

      {/* Toolbar container - scrollable on mobile */}
      <div 
        ref={toolbarRef}
        className="flex items-center gap-1 overflow-x-auto scrollbar-hide px-2 md:px-0 md:overflow-visible md:flex-wrap"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {/* Add Elements Group */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-gray-700 pr-2 mr-2">
          <button
            onClick={onAddText}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
            title="Add Text"
          >
            <Type className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddRectangle}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
            title="Add Rectangle"
          >
            <Square className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddCircle}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
            title="Add Circle"
          >
            <Circle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddTriangle}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
            title="Add Triangle"
          >
            <Triangle className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddImage}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
            title="Add Image"
          >
            <ImageIcon className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
          <button
            onClick={onAddQRPlaceholder}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
            title="Add QR Placeholder"
          >
            <QrCode className="w-5 h-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Color Picker */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-gray-700 pr-2 mr-2">
          <div className="relative">
            <input
              type="color"
              onChange={(e) => onColorChange(e.target.value)}
              className="w-8 h-8 rounded-lg cursor-pointer border-2 border-gray-200 dark:border-gray-600 tap-target"
              title="Color Picker"
            />
            <Palette className="w-3 h-3 absolute bottom-0 right-0 text-gray-500" />
          </div>
        </div>

        {/* Edit Actions */}
        <div className="flex items-center gap-1 border-r border-gray-200 dark:border-gray-700 pr-2 mr-2">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className={`p-2 rounded-lg transition tap-target ${canUndo ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600' : 'opacity-40 cursor-not-allowed'}`}
            title="Undo"
          >
            <Undo className="w-5 h-5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className={`p-2 rounded-lg transition tap-target ${canRedo ? 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600' : 'opacity-40 cursor-not-allowed'}`}
            title="Redo"
          >
            <Redo className="w-5 h-5" />
          </button>
        </div>

        {/* Selection Actions */}
        {hasSelection && (
          <div className="flex items-center gap-1 border-r border-gray-200 dark:border-gray-700 pr-2 mr-2">
            <button
              onClick={onDuplicate}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
              title="Duplicate"
            >
              <Copy className="w-5 h-5" />
            </button>
            <button
              onClick={onBringToFront}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
              title="Bring to Front"
            >
              <BringToFront className="w-5 h-5" />
            </button>
            <button
              onClick={onSendToBack}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition tap-target"
              title="Send to Back"
            >
              <SendToBack className="w-5 h-5" />
            </button>
            <button
              onClick={onDelete}
              className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/20 transition text-red-500 tap-target"
              title="Delete"
            >
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* Save & Export */}
        <div className="flex items-center gap-1">
          <button
            onClick={onSave}
            className="px-3 py-2 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg shadow-md text-sm font-medium flex items-center gap-2 tap-target"
          >
            <Save className="w-4 h-4" />
            <span className="hidden sm:inline">Save</span>
          </button>
          <button
            onClick={onExport}
            className="px-3 py-2 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg shadow-md text-sm font-medium flex items-center gap-2 tap-target"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export</span>
          </button>
        </div>
      </div>

      {/* Right scroll arrow */}
      {showRightArrow && (
        <button
          onClick={() => scroll('right')}
          className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white dark:bg-gray-800 shadow-md rounded-full p-1 md:hidden"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};