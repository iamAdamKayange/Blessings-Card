// src/pages/Designer.tsx - Professional Redesign

import React, { useState, useEffect } from 'react';
import { Canvas } from '@/components/designer/Canvas';
import { Toolbar } from '@/components/designer/Toolbar';
import { ElementsPanel } from '@/components/designer/ElementsPanel';
import { PropertiesPanel } from '@/components/designer/PropertiesPanel';
import { Project } from '@/types/project';
import { CardElement, CardDesignData, TextElement, ShapeElement, ImageElement } from '@/types/design';
import { useDatabase } from '@/hooks/useDatabase';
import { v4 as uuidv4 } from 'uuid';
import jsPDF from 'jspdf';
import { 
  Layers, Sliders, Maximize2, Minimize2, 
  ZoomIn, ZoomOut, RotateCcw, ChevronLeft, ChevronRight,
  Monitor, Smartphone, Tablet
} from 'lucide-react';

interface DesignerProps {
  project: Project;
  onUpdate: (project: Project) => void;
}

export const Designer: React.FC<DesignerProps> = ({ project, onUpdate }) => {
  const [design, setDesign] = useState<CardDesignData>(project.design);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(100);
  const [history, setHistory] = useState<CardDesignData[]>([project.design]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [showLeftPanel, setShowLeftPanel] = useState(true);
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [devicePreview, setDevicePreview] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const { updateProject } = useDatabase();


  // Get preview dimensions
  const getPreviewDimensions = () => {
    switch (devicePreview) {
      case 'mobile':
        return { width: 375, height: 667 };
      case 'tablet':
        return { width: 768, height: 1024 };
      default:
        return { width: design.width, height: design.height };
    }
  };

  // Auto-save design
  useEffect(() => {
    const saveTimeout = setTimeout(async () => {
      if (JSON.stringify(design) !== JSON.stringify(project.design)) {
        const updatedProject = { ...project, design };
        await updateProject(updatedProject);
        onUpdate(updatedProject);
      }
    }, 500);
    return () => clearTimeout(saveTimeout);
  }, [design, project, updateProject, onUpdate]);

  const addToHistory = (newDesign: CardDesignData) => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newDesign);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  };

  const saveToDatabase = async (newDesign: CardDesignData) => {
    try {
      const updatedProject = { ...project, design: newDesign };
      await updateProject(updatedProject);
      onUpdate(updatedProject);
    } catch (error) {
      console.error('Save failed:', error);
    }
  };

  const handleElementChange = (element: CardElement) => {
    const newElements = design.elements.map(el => 
      el.id === element.id ? element : el
    );
    const newDesign = { ...design, elements: newElements };
    setDesign(newDesign);
    addToHistory(newDesign);
  };

  const handleElementDragEnd = async (id: string, x: number, y: number) => {
    const element = design.elements.find(el => el.id === id);
    if (element) {
      const updatedElement = { ...element, position: { x, y } };
      const newElements = design.elements.map(el => 
        el.id === id ? updatedElement : el
      );
      const newDesign = { ...design, elements: newElements };
      setDesign(newDesign);
      addToHistory(newDesign);
      await saveToDatabase(newDesign);
    }
  };

  const handleTransformEnd = async (id: string, attrs: any) => {
    const element = design.elements.find(el => el.id === id);
    if (element) {
      const updatedElement = {
        ...element,
        position: { x: attrs.x, y: attrs.y },
        size: { width: attrs.width, height: attrs.height },
        rotation: attrs.rotation
      };
      const newElements = design.elements.map(el => 
        el.id === id ? updatedElement : el
      );
      const newDesign = { ...design, elements: newElements };
      setDesign(newDesign);
      addToHistory(newDesign);
      await saveToDatabase(newDesign);
    }
  };

  const addElement = async (type: string) => {
    let newElement: CardElement;
    const basePosition = { x: 100, y: 100 };
    const baseSize = { width: 200, height: 50 };
    const maxZIndex = design.elements.length > 0 
      ? Math.max(...design.elements.map(el => el.zIndex)) 
      : 0;

    switch (type) {
      case 'text':
        newElement = {
          id: uuidv4(),
          type: 'text',
          content: 'Double-click to edit',
          position: basePosition,
          size: baseSize,
          rotation: 0,
          fontSize: 24,
          fontFamily: 'Arial',
          fontWeight: 'normal',
          fontStyle: 'normal',
          color: '#000000',
          alignment: 'center',
          zIndex: maxZIndex + 1
        } as TextElement;
        break;
      case 'rectangle':
        newElement = {
          id: uuidv4(),
          type: 'shape',
          shapeType: 'rectangle',
          position: basePosition,
          size: { width: 100, height: 100 },
          rotation: 0,
          fillColor: '#3b82f6',
          strokeColor: '#2563eb',
          strokeWidth: 2,
          zIndex: maxZIndex + 1
        } as ShapeElement;
        break;
      case 'circle':
        newElement = {
          id: uuidv4(),
          type: 'shape',
          shapeType: 'circle',
          position: basePosition,
          size: { width: 100, height: 100 },
          rotation: 0,
          fillColor: '#ef4444',
          strokeColor: '#dc2626',
          strokeWidth: 2,
          zIndex: maxZIndex + 1
        } as ShapeElement;
        break;
      case 'triangle':
        newElement = {
          id: uuidv4(),
          type: 'shape',
          shapeType: 'triangle',
          position: basePosition,
          size: { width: 100, height: 100 },
          rotation: 0,
          fillColor: '#10b981',
          strokeColor: '#059669',
          strokeWidth: 2,
          zIndex: maxZIndex + 1
        } as ShapeElement;
        break;
      case 'qr-placeholder':
        newElement = {
          id: uuidv4(),
          type: 'qr-placeholder',
          position: { x: design.width - 150, y: design.height - 150 },
          size: { width: 100, height: 100 },
          rotation: 0,
          zIndex: maxZIndex + 1
        };
        break;
      default:
        return;
    }

    const newDesign = {
      ...design,
      elements: [...design.elements, newElement]
    };
    setDesign(newDesign);
    addToHistory(newDesign);
    setSelectedId(newElement.id);
    await saveToDatabase(newDesign);
  };

  const handleAddImage = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/gif,image/webp';
    input.onchange = async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      if (file.size > 5 * 1024 * 1024) {
        alert('Image too large! Please upload image less than 5MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageUrl = event.target?.result as string;
        const maxZIndex = design.elements.length > 0
          ? Math.max(...design.elements.map(el => el.zIndex))
          : 0;
        const newElement: ImageElement = {
          id: uuidv4(),
          type: 'image',
          imageUrl: imageUrl,
          position: { x: 100, y: 100 },
          size: { width: 200, height: 200 },
          rotation: 0,
          opacity: 1,
          zIndex: maxZIndex + 1
        };
        const newDesign = {
          ...design,
          elements: [...design.elements, newElement]
        };
        setDesign(newDesign);
        addToHistory(newDesign);
        setSelectedId(newElement.id);
        await saveToDatabase(newDesign);
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleDelete = async () => {
    if (selectedId) {
      const newDesign = {
        ...design,
        elements: design.elements.filter(el => el.id !== selectedId)
      };
      setDesign(newDesign);
      addToHistory(newDesign);
      setSelectedId(null);
      await saveToDatabase(newDesign);
    }
  };

  const handleDuplicate = async () => {
    if (selectedId) {
      const element = design.elements.find(el => el.id === selectedId);
      if (element) {
        const maxZIndex = design.elements.length > 0
          ? Math.max(...design.elements.map(el => el.zIndex))
          : 0;
        const newElement = {
          ...element,
          id: uuidv4(),
          position: {
            x: element.position.x + 20,
            y: element.position.y + 20
          },
          zIndex: maxZIndex + 1
        };
        const newDesign = {
          ...design,
          elements: [...design.elements, newElement]
        };
        setDesign(newDesign);
        addToHistory(newDesign);
        setSelectedId(newElement.id);
        await saveToDatabase(newDesign);
      }
    }
  };

  const handleBringToFront = async () => {
    if (selectedId) {
      const maxZIndex = design.elements.length > 0
        ? Math.max(...design.elements.map(el => el.zIndex))
        : 0;
      const newElements = design.elements.map(el =>
        el.id === selectedId ? { ...el, zIndex: maxZIndex + 1 } : el
      );
      const newDesign = { ...design, elements: newElements };
      setDesign(newDesign);
      addToHistory(newDesign);
      await saveToDatabase(newDesign);
    }
  };

  const handleSendToBack = async () => {
    if (selectedId) {
      const minZIndex = design.elements.length > 0
        ? Math.min(...design.elements.map(el => el.zIndex))
        : 0;
      const newElements = design.elements.map(el =>
        el.id === selectedId ? { ...el, zIndex: minZIndex - 1 } : el
      );
      const newDesign = { ...design, elements: newElements };
      setDesign(newDesign);
      addToHistory(newDesign);
      await saveToDatabase(newDesign);
    }
  };

  const handleColorChange = async (color: string) => {
    if (selectedId) {
      const element = design.elements.find(el => el.id === selectedId);
      if (element && element.type === 'text') {
        handleElementChange({ ...element, color });
      } else if (element && element.type === 'shape') {
        handleElementChange({ ...element, fillColor: color });
      }
    } else {
      const newDesign = { ...design, backgroundColor: color };
      setDesign(newDesign);
      addToHistory(newDesign);
      await saveToDatabase(newDesign);
    }
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setDesign(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setDesign(history[historyIndex + 1]);
    }
  };

  const handleSave = async () => {
    const updatedProject = { ...project, design };
    await updateProject(updatedProject);
    onUpdate(updatedProject);
    alert('✅ Design saved successfully!');
  };

  const handleExportAsPNG = () => {
    let canvasElement = document.querySelector('.react-konva-canvas') as HTMLCanvasElement;
    if (!canvasElement) {
      const allCanvas = document.querySelectorAll('canvas');
      if (allCanvas.length > 0) canvasElement = allCanvas[0] as HTMLCanvasElement;
    }
    if (!canvasElement) {
      alert('❌ Canvas not found.');
      return;
    }
    try {
      const dataURL = canvasElement.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `${project.name.replace(/\s/g, '_')}_card.png`;
      link.href = dataURL;
      link.click();
      alert('✅ Exported as PNG!');
    } catch (error) {
      alert('❌ Export failed.');
    }
  };

  const handleExportAsPDF = () => {
    let canvasElement = document.querySelector('.react-konva-canvas') as HTMLCanvasElement;
    if (!canvasElement) {
      const allCanvas = document.querySelectorAll('canvas');
      if (allCanvas.length > 0) canvasElement = allCanvas[0] as HTMLCanvasElement;
    }
    if (!canvasElement) {
      alert('❌ Canvas not found.');
      return;
    }
    try {
      const dataURL = canvasElement.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: design.width > design.height ? 'landscape' : 'portrait',
        unit: 'mm',
      });
      const imgWidth = 190;
      const imgHeight = (canvasElement.height * imgWidth) / canvasElement.width;
      pdf.addImage(dataURL, 'PNG', 10, 10, imgWidth, imgHeight);
      pdf.save(`${project.name.replace(/\s/g, '_')}_card.pdf`);
      alert('✅ Exported as PDF!');
    } catch (error) {
      alert('❌ Export failed.');
    }
  };

  const handleExport = () => {
    const choice = window.confirm('Export as PNG? OK for PNG, Cancel for PDF');
    if (choice) handleExportAsPNG();
    else handleExportAsPDF();
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const previewDimensions = getPreviewDimensions();
  const selectedElement = design.elements.find(el => el.id === selectedId) || null;

  return (
    <div className="h-screen flex flex-col bg-gray-100 dark:bg-gray-900">
      {/* Top Toolbar */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2">
        <div className="flex items-center justify-between">
          {/* Left - Project Info */}
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-primary-500 to-primary-600 w-8 h-8 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">BT</span>
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-800 dark:text-white">{project.name}</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">Editing Card Design</p>
            </div>
          </div>

          {/* Center - Device Preview */}
          <div className="hidden md:flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
            <button
              onClick={() => setDevicePreview('desktop')}
              className={`px-3 py-1.5 rounded-md text-sm transition flex items-center gap-2 ${
                devicePreview === 'desktop'
                  ? 'bg-white dark:bg-gray-600 text-primary-600 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <Monitor className="w-4 h-4" /> Desktop
            </button>
            <button
              onClick={() => setDevicePreview('tablet')}
              className={`px-3 py-1.5 rounded-md text-sm transition flex items-center gap-2 ${
                devicePreview === 'tablet'
                  ? 'bg-white dark:bg-gray-600 text-primary-600 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <Tablet className="w-4 h-4" /> Tablet
            </button>
            <button
              onClick={() => setDevicePreview('mobile')}
              className={`px-3 py-1.5 rounded-md text-sm transition flex items-center gap-2 ${
                devicePreview === 'mobile'
                  ? 'bg-white dark:bg-gray-600 text-primary-600 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              <Smartphone className="w-4 h-4" /> Mobile
            </button>
          </div>

          {/* Right - Actions */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              title="Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm font-medium"
            >
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* LEFT PANEL - Elements & Layers */}
        <div className={`
          ${showLeftPanel ? 'w-72' : 'w-12'}
          transition-all duration-300 border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col
        `}>
          {showLeftPanel ? (
            <>
              <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  <Layers className="w-4 h-4" /> Layers
                </h3>
                <button
                  onClick={() => setShowLeftPanel(false)}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                <ElementsPanel
                  elements={design.elements}
                  selectedId={selectedId}
                  onSelect={setSelectedId}
                  onDelete={handleDelete}
                />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-4">
              <button
                onClick={() => setShowLeftPanel(true)}
                className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                title="Open Layers"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
              <Layers className="w-5 h-5 mt-4 text-gray-400" />
            </div>
          )}
        </div>

        {/* CENTER - Canvas Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Toolbar */}
          <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-2">
            <Toolbar
              onAddText={() => addElement('text')}
              onAddRectangle={() => addElement('rectangle')}
              onAddCircle={() => addElement('circle')}
              onAddTriangle={() => addElement('triangle')}
              onAddImage={handleAddImage}
              onAddQRPlaceholder={() => addElement('qr-placeholder')}
              onColorChange={handleColorChange}
              onUndo={handleUndo}
              onRedo={handleRedo}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onBringToFront={handleBringToFront}
              onSendToBack={handleSendToBack}
              onSave={handleSave}
              onExport={handleExport}
              canUndo={historyIndex > 0}
              canRedo={historyIndex < history.length - 1}
              hasSelection={!!selectedId}
              selectedElementType={selectedElement?.type}
            />
          </div>

          {/* Canvas with Zoom Controls */}
          <div className="flex-1 overflow-auto bg-gray-100 dark:bg-gray-900 p-4 relative">
            <div className="flex justify-center items-center min-h-full">
              <div 
                className="relative shadow-2xl rounded-xl overflow-hidden bg-white transition-all duration-300"
                style={{
                  width: previewDimensions.width,
                  height: previewDimensions.height,
                }}
              >
                <Canvas
                  width={design.width}
                  height={design.height}
                  backgroundColor={design.backgroundColor}
                  backgroundImage={design.backgroundImage}
                  elements={design.elements}
                  selectedId={selectedId}
                  zoom={zoom}
                  onSelect={setSelectedId}
                  onElementChange={handleElementChange}
                  onElementDragEnd={handleElementDragEnd}
                  onTransformEnd={handleTransformEnd}
                />
              </div>
            </div>

            {/* Zoom Controls */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-1 flex gap-1">
              <button
                onClick={() => setZoom(Math.max(50, zoom - 10))}
                className="px-3 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="px-3 py-1.5 text-sm min-w-[60px] text-center">{zoom}%</span>
              <button
                onClick={() => setZoom(Math.min(200, zoom + 10))}
                className="px-3 py-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                onClick={() => setZoom(100)}
                className="px-3 py-1.5 text-sm rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL - Properties */}
        <div className={`
          ${showRightPanel ? 'w-80' : 'w-12'}
          transition-all duration-300 border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex flex-col
        `}>
          {showRightPanel ? (
            <>
              <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
                <h3 className="font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  <Sliders className="w-4 h-4" /> Properties
                </h3>
                <button
                  onClick={() => setShowRightPanel(false)}
                  className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-3">
                <PropertiesPanel
                  element={selectedElement}
                  onUpdate={handleElementChange}
                />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center py-4">
              <button
                onClick={() => setShowRightPanel(true)}
                className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                title="Open Properties"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <Sliders className="w-5 h-5 mt-4 text-gray-400" />
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-4 py-1.5 text-xs text-gray-500 dark:text-gray-400 flex justify-between">
        <div className="flex items-center gap-4">
          <span>📐 Canvas: {design.width} x {design.height}px</span>
          <span>🎨 Elements: {design.elements.length}</span>
          {selectedElement && (
            <span>✨ Selected: {selectedElement.type}</span>
          )}
        </div>
        <div>
          <span>💾 Auto-save enabled</span>
        </div>
      </div>
    </div>
  );
};