// src/components/designer/Canvas.tsx

import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Text, Image, Circle, Line, Transformer, Group } from 'react-konva';
import useImage from 'use-image';
import { CardElement, TextElement, ShapeElement, ImageElement } from '@/types/design';

interface CanvasProps {
  width: number;
  height: number;
  backgroundColor: string;
  backgroundImage?: string;
  elements: CardElement[];
  selectedId: string | null;
  zoom: number;
  onSelect: (id: string | null) => void;
  onElementChange: (element: CardElement) => void;
  onElementDragEnd: (id: string, x: number, y: number) => void;
  onTransformEnd: (id: string, attrs: any) => void;
}

// Component for loading images
const URLImage: React.FC<{
  imageUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  onClick: () => void;
  onDragEnd: (e: any) => void;
  onTransformEnd: (e: any) => void;
  draggable: boolean;
}> = ({ imageUrl, x, y, width, height, rotation, opacity, onClick, onDragEnd, onTransformEnd, draggable }) => {
  const [image] = useImage(imageUrl);
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);

  useEffect(() => {
    if (shapeRef.current && trRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, []);

  if (!image) return null;
  
  return (
    <Group
      draggable={draggable}
      onClick={onClick}
      onTap={onClick}
      onDragEnd={onDragEnd}
    >
      <Image
        ref={shapeRef}
        image={image}
        x={x}
        y={y}
        width={width}
        height={height}
        rotation={rotation}
        opacity={opacity}
        onTransformEnd={onTransformEnd}
      />
      <Transformer
        ref={trRef}
        boundBoxFunc={(oldBox, newBox) => {
          if (newBox.width < 10 || newBox.height < 10) return oldBox;
          return newBox;
        }}
      />
    </Group>
  );
};

// ✅ ADD THIS - Editable Text Component
const EditableText: React.FC<{
  element: TextElement;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onDragEnd: (e: any) => void;
  onTransformEnd: (e: any) => void;
  onDoubleClick: () => void;
  onTextChange: (newText: string) => void;
  onEditingComplete: () => void;
}> = ({ 
  element, 
  isSelected, 
  isEditing, 
  onSelect, 
  onDragEnd, 
  onTransformEnd, 
  onDoubleClick,
  onTextChange,
  onEditingComplete 
}) => {
  const textRef = useRef<any>(null);
  const trRef = useRef<any>(null);
  const [tempText, setTempText] = useState(element.content);

  useEffect(() => {
    if (isSelected && textRef.current && trRef.current && !isEditing) {
      trRef.current.nodes([textRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected, isEditing]);

  // Handle text editing
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onTextChange(tempText);
      onEditingComplete();
    } else if (e.key === 'Escape') {
      setTempText(element.content);
      onEditingComplete();
    }
  };

  if (isEditing) {
    // Calculate position for textarea
    const stage = textRef.current?.getStage();
    const stageBox = stage?.container().getBoundingClientRect();
    const textBox = textRef.current?.getClientRect();
    
    if (stageBox && textBox) {
      const top = stageBox.top + textBox.y;
      const left = stageBox.left + textBox.x;
      
      return (
        <div
          style={{
            position: 'fixed',
            top: top,
            left: left,
            width: textBox.width,
            height: textBox.height,
            zIndex: 1000,
          }}
        >
          <textarea
            value={tempText}
            onChange={(e) => setTempText(e.target.value)}
            onBlur={() => {
              onTextChange(tempText);
              onEditingComplete();
            }}
            onKeyDown={handleKeyDown}
            style={{
              width: '100%',
              height: '100%',
              fontSize: element.fontSize,
              fontFamily: element.fontFamily,
              fontWeight: element.fontWeight,
              fontStyle: element.fontStyle,
              color: element.color,
              textAlign: element.alignment,
              border: '2px solid #8b5cf6',
              borderRadius: '4px',
              padding: '4px',
              margin: 0,
              resize: 'both',
              overflow: 'auto',
              backgroundColor: 'white',
              outline: 'none',
            }}
            autoFocus
          />
        </div>
      );
    }
  }

  return (
    <Group
      draggable
      onClick={onSelect}
      onTap={onSelect}
      onDragEnd={onDragEnd}
      onDblClick={onDoubleClick}
    >
      <Text
        ref={textRef}
        text={element.content}
        x={element.position.x}
        y={element.position.y}
        width={element.size.width}
        height={element.size.height}
        fontSize={element.fontSize}
        fontFamily={element.fontFamily}
        fontStyle={`${element.fontWeight} ${element.fontStyle}`}
        fill={element.color}
        align={element.alignment}
        rotation={element.rotation}
        draggable
        onTransformEnd={onTransformEnd}
      />
      {isSelected && !isEditing && (
        <Transformer
          ref={trRef}
          boundBoxFunc={(oldBox, newBox) => {
            if (newBox.width < 20 || newBox.height < 20) return oldBox;
            return newBox;
          }}
        />
      )}
    </Group>
  );
};

// Shape component
const DrawShape: React.FC<{
  element: ShapeElement;
  isSelected: boolean;
  onSelect: () => void;
  onDragEnd: (e: any) => void;
  onTransformEnd: (e: any) => void;
}> = ({ element, isSelected, onSelect, onDragEnd, onTransformEnd }) => {
  const shapeRef = useRef<any>(null);
  const trRef = useRef<any>(null);

  useEffect(() => {
    if (isSelected && shapeRef.current && trRef.current) {
      trRef.current.nodes([shapeRef.current]);
      trRef.current.getLayer()?.batchDraw();
    }
  }, [isSelected]);

  const renderShape = () => {
    switch (element.shapeType) {
      case 'circle':
        return (
          <Circle
            ref={shapeRef}
            x={element.position.x + element.size.width / 2}
            y={element.position.y + element.size.height / 2}
            radius={Math.min(element.size.width, element.size.height) / 2}
            fill={element.fillColor}
            stroke={element.strokeColor}
            strokeWidth={element.strokeWidth}
            rotation={element.rotation}
            draggable
            onDragEnd={onDragEnd}
            onTransformEnd={onTransformEnd}
          />
        );
      case 'rectangle':
        return (
          <Rect
            ref={shapeRef}
            x={element.position.x}
            y={element.position.y}
            width={element.size.width}
            height={element.size.height}
            fill={element.fillColor}
            stroke={element.strokeColor}
            strokeWidth={element.strokeWidth}
            rotation={element.rotation}
            draggable
            onDragEnd={onDragEnd}
            onTransformEnd={onTransformEnd}
          />
        );
      case 'triangle':
        return (
          <Line
            ref={shapeRef}
            points={[
              element.size.width / 2, 0,
              0, element.size.height,
              element.size.width, element.size.height
            ]}
            x={element.position.x}
            y={element.position.y}
            fill={element.fillColor}
            stroke={element.strokeColor}
            strokeWidth={element.strokeWidth}
            rotation={element.rotation}
            closed
            draggable
            onDragEnd={onDragEnd}
            onTransformEnd={onTransformEnd}
          />
        );
      default:
        return null;
    }
  };

  return (
    <Group onClick={onSelect} onTap={onSelect}>
      {renderShape()}
      {isSelected && <Transformer ref={trRef} />}
    </Group>
  );
};

export const Canvas: React.FC<CanvasProps> = ({
  width,
  height,
  backgroundColor,
  backgroundImage,
  elements,
  selectedId,
  zoom,
  onSelect,
  onElementChange,
  onElementDragEnd,
  onTransformEnd
}) => {
  const stageRef = useRef<any>(null);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [backgroundImg] = useImage(backgroundImage || '');

  const handleStageClick = (e: any) => {
    // Click on empty area deselects
    if (e.target === e.target.getStage()) {
      onSelect(null);
      setEditingTextId(null);
    }
  };

  const handleTextDoubleClick = (element: TextElement) => {
    setEditingTextId(element.id);
  };

  const handleTextChange = (element: TextElement, newText: string) => {
    const updatedElement = { ...element, content: newText };
    onElementChange(updatedElement);
  };

  const handleEditingComplete = () => {
    setEditingTextId(null);
  };

  // Sort elements by zIndex
  const sortedElements = [...elements].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div className="relative overflow-auto bg-gray-100 rounded-xl p-4" style={{ height: 'calc(100vh - 200px)' }}>
      <div 
        className="mx-auto shadow-2xl rounded-xl transition-transform"
        style={{ 
          transform: `scale(${zoom / 100})`,
          transformOrigin: 'top center',
          width: width,
          height: height
        }}
      >
        <Stage
          ref={stageRef}
          width={width}
          height={height}
          onClick={handleStageClick}
          onTap={handleStageClick}
          className="bg-white rounded-xl cursor-move"
        >
          <Layer>
            {/* Background */}
            {backgroundImage && backgroundImg ? (
              <Image
                image={backgroundImg}
                width={width}
                height={height}
                fit="cover"
              />
            ) : (
              <Rect
                x={0}
                y={0}
                width={width}
                height={height}
                fill={backgroundColor}
                shadowBlur={10}
                shadowColor="rgba(0,0,0,0.1)"
              />
            )}
            
            {/* Elements */}
            {sortedElements.map((element) => {
              const isSelected = selectedId === element.id;
              const isEditing = editingTextId === element.id;
              
              if (element.type === 'text') {
                const textElement = element as TextElement;
                return (
                  <EditableText
                    key={element.id}
                    element={textElement}
                    isSelected={isSelected}
                    isEditing={isEditing}
                    onSelect={() => onSelect(element.id)}
                    onDragEnd={(e) => onElementDragEnd(element.id, e.target.x(), e.target.y())}
                    onTransformEnd={(e) => onTransformEnd(element.id, {
                      x: e.target.x(),
                      y: e.target.y(),
                      width: e.target.width(),
                      height: e.target.height(),
                      rotation: e.target.rotation()
                    })}
                    onDoubleClick={() => handleTextDoubleClick(textElement)}
                    onTextChange={(newText) => handleTextChange(textElement, newText)}
                    onEditingComplete={handleEditingComplete}
                  />
                );
              }
              
              if (element.type === 'shape') {
                return (
                  <DrawShape
                    key={element.id}
                    element={element as ShapeElement}
                    isSelected={isSelected}
                    onSelect={() => onSelect(element.id)}
                    onDragEnd={(e) => onElementDragEnd(element.id, e.target.x(), e.target.y())}
                    onTransformEnd={(e) => onTransformEnd(element.id, {
                      x: e.target.x(),
                      y: e.target.y(),
                      width: e.target.width?.(),
                      height: e.target.height?.(),
                      rotation: e.target.rotation()
                    })}
                  />
                );
              }
              
              if (element.type === 'image') {
                const imgElement = element as ImageElement;
                return (
                  <URLImage
                    key={element.id}
                    imageUrl={imgElement.imageUrl}
                    x={imgElement.position.x}
                    y={imgElement.position.y}
                    width={imgElement.size.width}
                    height={imgElement.size.height}
                    rotation={imgElement.rotation}
                    opacity={imgElement.opacity}
                    draggable
                    onClick={() => onSelect(element.id)}
                    onDragEnd={(e) => onElementDragEnd(element.id, e.target.x(), e.target.y())}
                    onTransformEnd={(e) => onTransformEnd(element.id, {
                      x: e.target.x(),
                      y: e.target.y(),
                      width: e.target.width(),
                      height: e.target.height(),
                      rotation: e.target.rotation(),
                      opacity: e.target.opacity()
                    })}
                  />
                );
              }
              
              if (element.type === 'qr-placeholder') {
                return (
                  <Group
                    key={element.id}
                    x={element.position.x}
                    y={element.position.y}
                    draggable
                    onClick={() => onSelect(element.id)}
                    onDragEnd={(e) => onElementDragEnd(element.id, e.target.x(), e.target.y())}
                  >
                    <Rect
                      width={element.size.width}
                      height={element.size.height}
                      fill="#f0f0f0"
                      stroke="#ccc"
                      strokeWidth={2}
                      dash={[5, 5]}
                      cornerRadius={5}
                    />
                    <Text
                      x={element.size.width / 2 - 40}
                      y={element.size.height / 2 - 10}
                      text="QR CODE"
                      fontSize={12}
                      fill="#999"
                    />
                  </Group>
                );
              }
              
              return null;
            })}
          </Layer>
        </Stage>
      </div>
    </div>
  );
};