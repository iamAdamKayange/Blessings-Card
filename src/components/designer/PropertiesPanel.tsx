// src/components/designer/PropertiesPanel.tsx

import React, { useState } from 'react';
import { CardElement, TextElement, ShapeElement, ImageElement } from '@/types/design';
import { 
  Type, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  Bold, 
  Italic,
  Move,
  Circle,
  Triangle,
  Sun,
  SendToBack,
  BringToFront,
  Square
} from 'lucide-react';

interface PropertiesPanelProps {
  element: CardElement | null;
  onUpdate: (element: CardElement) => void;
}

export const PropertiesPanel: React.FC<PropertiesPanelProps> = ({ element, onUpdate }) => {
  const [showAdvanced, setShowAdvanced] = useState(false);

  if (!element) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
        <div className="text-center text-gray-400 dark:text-gray-500 py-8">
          <Move className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No element selected</p>
          <p className="text-xs mt-1">Click on an element to edit its properties</p>
        </div>
      </div>
    );
  }

  const handleChange = (field: string, value: any) => {
    onUpdate({ ...element, [field]: value });
  };

  const handlePositionChange = (axis: 'x' | 'y', value: number) => {
    onUpdate({
      ...element,
      position: { ...element.position, [axis]: value }
    });
  };

  const handleSizeChange = (dimension: 'width' | 'height', value: number) => {
    onUpdate({
      ...element,
      size: { ...element.size, [dimension]: value }
    });
  };

  // Adobe-like color presets
  const colorPresets = [
    '#000000', '#FFFFFF', '#FF0000', '#00FF00', '#0000FF', 
    '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500', '#800080',
    '#FFC0CB', '#A52A2A', '#808080', '#008080', '#FF6B6B'
  ];

  // Font options
  const fontOptions = [
    'Arial', 'Helvetica', 'Times New Roman', 'Georgia', 
    'Verdana', 'Courier New', 'Great Vibes', 'Inter', 
    'Poppins', 'Roboto', 'Open Sans', 'Lato'
  ];

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-4 max-h-full overflow-y-auto">
      <div className="space-y-4">
        {/* Element Type Badge */}
        <div className="flex items-center justify-between pb-2 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2">
            {element.type === 'text' && <Type className="w-4 h-4 text-primary-600" />}
            {element.type === 'shape' && <Square className="w-4 h-4 text-primary-600" />}
            {element.type === 'image' && <Sun className="w-4 h-4 text-primary-600" />}
            <span className="text-sm font-semibold text-gray-700 dark:text-gray-300 uppercase">
              {element.type} Properties
            </span>
          </div>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="text-xs text-primary-600 hover:text-primary-700"
          >
            {showAdvanced ? 'Basic' : 'Advanced'}
          </button>
        </div>

        {/* ===== POSITION & SIZE ===== */}
        <div className="space-y-3">
          <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
            Transform
          </label>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400">X Position</label>
              <input
                type="number"
                value={Math.round(element.position.x)}
                onChange={(e) => handlePositionChange('x', parseInt(e.target.value) || 0)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400">Y Position</label>
              <input
                type="number"
                value={Math.round(element.position.y)}
                onChange={(e) => handlePositionChange('y', parseInt(e.target.value) || 0)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400">Width</label>
              <input
                type="number"
                value={Math.round(element.size.width)}
                onChange={(e) => handleSizeChange('width', parseInt(e.target.value) || 0)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 dark:text-gray-400">Height</label>
              <input
                type="number"
                value={Math.round(element.size.height)}
                onChange={(e) => handleSizeChange('height', parseInt(e.target.value) || 0)}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Rotation</label>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="360"
                value={element.rotation}
                onChange={(e) => handleChange('rotation', parseInt(e.target.value))}
                className="flex-1"
              />
              <span className="text-sm text-gray-600 dark:text-gray-400 w-12">{element.rotation}°</span>
            </div>
          </div>
        </div>

        {/* ===== TEXT PROPERTIES ===== */}
        {element.type === 'text' && (
          <>
            <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
            
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Text Content
              </label>
              <textarea
                value={(element as TextElement).content}
                onChange={(e) => handleChange('content', e.target.value)}
                rows={3}
                className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg resize-none bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
              />
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Typography
              </label>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400">Font Family</label>
                  <select
                    value={(element as TextElement).fontFamily}
                    onChange={(e) => handleChange('fontFamily', e.target.value)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
                  >
                    {fontOptions.map(font => (
                      <option key={font} value={font}>{font}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400">Font Size</label>
                  <input
                    type="number"
                    value={(element as TextElement).fontSize}
                    onChange={(e) => handleChange('fontSize', parseInt(e.target.value) || 12)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const current = (element as TextElement).fontWeight;
                    handleChange('fontWeight', current === 'bold' ? 'normal' : 'bold');
                  }}
                  className={`p-2 rounded-lg transition ${
                    (element as TextElement).fontWeight === 'bold' 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Bold className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    const current = (element as TextElement).fontStyle;
                    handleChange('fontStyle', current === 'italic' ? 'normal' : 'italic');
                  }}
                  className={`p-2 rounded-lg transition ${
                    (element as TextElement).fontStyle === 'italic' 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Italic className="w-4 h-4" />
                </button>
                <div className="flex-1"></div>
                <button
                  onClick={() => handleChange('alignment', 'left')}
                  className={`p-2 rounded-lg transition ${
                    (element as TextElement).alignment === 'left' 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <AlignLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleChange('alignment', 'center')}
                  className={`p-2 rounded-lg transition ${
                    (element as TextElement).alignment === 'center' 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <AlignCenter className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleChange('alignment', 'right')}
                  className={`p-2 rounded-lg transition ${
                    (element as TextElement).alignment === 'right' 
                      ? 'bg-primary-600 text-white' 
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <AlignRight className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Text Color</label>
                <div className="flex gap-2 flex-wrap">
                  <input
                    type="color"
                    value={(element as TextElement).color}
                    onChange={(e) => handleChange('color', e.target.value)}
                    className="w-10 h-10 rounded-lg border cursor-pointer"
                  />
                  <div className="flex gap-1 flex-wrap flex-1">
                    {colorPresets.slice(0, 8).map(color => (
                      <button
                        key={color}
                        onClick={() => handleChange('color', color)}
                        className="w-6 h-6 rounded-full border border-gray-300"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ===== SHAPE PROPERTIES ===== */}
        {element.type === 'shape' && (
          <>
            <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
            
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Shape Type
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => handleChange('shapeType', 'rectangle')}
                  className={`flex-1 p-2 rounded-lg transition flex items-center justify-center gap-2 ${
                    (element as ShapeElement).shapeType === 'rectangle'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Square className="w-4 h-4" /> Rectangle
                </button>
                <button
                  onClick={() => handleChange('shapeType', 'circle')}
                  className={`flex-1 p-2 rounded-lg transition flex items-center justify-center gap-2 ${
                    (element as ShapeElement).shapeType === 'circle'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Circle className="w-4 h-4" /> Circle
                </button>
                <button
                  onClick={() => handleChange('shapeType', 'triangle')}
                  className={`flex-1 p-2 rounded-lg transition flex items-center justify-center gap-2 ${
                    (element as ShapeElement).shapeType === 'triangle'
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Triangle className="w-4 h-4" /> Triangle
                </button>
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Colors
              </label>
              
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Fill Color</label>
                <div className="flex gap-2 flex-wrap">
                  <input
                    type="color"
                    value={(element as ShapeElement).fillColor}
                    onChange={(e) => handleChange('fillColor', e.target.value)}
                    className="w-10 h-10 rounded-lg border cursor-pointer"
                  />
                  <div className="flex gap-1 flex-wrap flex-1">
                    {colorPresets.map(color => (
                      <button
                        key={color}
                        onClick={() => handleChange('fillColor', color)}
                        className="w-6 h-6 rounded-full border border-gray-300"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Stroke Color</label>
                <input
                  type="color"
                  value={(element as ShapeElement).strokeColor || '#000000'}
                  onChange={(e) => handleChange('strokeColor', e.target.value)}
                  className="w-full h-8 rounded-lg border cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Stroke Width</label>
                <input
                  type="range"
                  min="0"
                  max="20"
                  value={(element as ShapeElement).strokeWidth || 0}
                  onChange={(e) => handleChange('strokeWidth', parseInt(e.target.value))}
                  className="w-full"
                />
              </div>
            </div>
          </>
        )}

        {/* ===== IMAGE PROPERTIES ===== */}
        {element.type === 'image' && (
          <>
            <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
            
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Image Adjustment
              </label>
              
              <div>
                <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Opacity: {Math.round((element as ImageElement).opacity * 100)}%</label>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={(element as ImageElement).opacity * 100}
                  onChange={(e) => handleChange('opacity', parseInt(e.target.value) / 100)}
                  className="w-full"
                />
              </div>
            </div>
          </>
        )}

        {/* ===== ADVANCED PROPERTIES (Adobe-like) ===== */}
        {showAdvanced && (
          <>
            <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
            
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wide">
                Advanced
              </label>
              
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400">Z-Index (Layer)</label>
                  <input
                    type="number"
                    value={element.zIndex}
                    onChange={(e) => handleChange('zIndex', parseInt(e.target.value) || 0)}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 dark:text-gray-400">Opacity</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={element.type === 'image' ? (element as ImageElement).opacity * 100 : 100}
                    onChange={(e) => {
                      if (element.type === 'image') {
                        handleChange('opacity', parseInt(e.target.value) / 100);
                      }
                    }}
                    disabled={element.type !== 'image'}
                    className="w-full px-2 py-1.5 text-sm border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-gray-800 dark:text-white disabled:opacity-50"
                  />
                </div>
              </div>

              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3">
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                  💡 Tip: Use the transform handles on the canvas to resize, rotate, and move elements directly!
                </p>
              </div>
            </div>
          </>
        )}

        {/* Action Buttons */}
        <div className="border-t border-gray-200 dark:border-gray-700 pt-3 flex gap-2">
          <button
            onClick={() => {
              const newElement = { ...element, zIndex: element.zIndex + 1 };
              onUpdate(newElement);
            }}
            className="flex-1 px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition flex items-center justify-center gap-1"
          >
            <BringToFront className="w-3 h-3" /> Bring Forward
          </button>
          <button
            onClick={() => {
              const newElement = { ...element, zIndex: Math.max(0, element.zIndex - 1) };
              onUpdate(newElement);
            }}
            className="flex-1 px-3 py-1.5 text-xs bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition flex items-center justify-center gap-1"
          >
            <SendToBack className="w-3 h-3" /> Send Backward
          </button>
        </div>
      </div>
    </div>
  );
};