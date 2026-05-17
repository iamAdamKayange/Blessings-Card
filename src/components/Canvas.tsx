import React, { useRef, useEffect, useState } from 'react';
import { Stage, Layer, Rect, Text, Image, Transformer } from 'react-konva';
import useImage from 'use-image';
import { CardElement } from '@/types';

interface CanvasProps {
  width: number;
  height: number;
  background: string;
  elements: CardElement[];
  onElementsChange: (elements: CardElement[]) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

const URLImage: React.FC<{ imageUrl: string; x: number; y: number; width: number; height: number; onClick: () => void }> = ({ imageUrl, x, y, width, height, onClick }) => {
  const [image] = useImage(imageUrl);
  return image ? (
    <Image
      image={image}
      x={x}
      y={y}
      width={width}
      height={height}
      onClick={onClick}
      onTap={onClick}
    />
  ) : null;
};

export const Canvas: React.FC<CanvasProps> = ({
  width,
  height,
  background,
  elements,
  onElementsChange,
  selectedId,
  onSelect
}) => {
  const stageRef = useRef<any>(null);
  const transformerRef = useRef<any>(null);
  const [stageScale, setStageScale] = useState(1);

  useEffect(() => {
    if (selectedId && transformerRef.current) {
      const node = stageRef.current?.findOne(`#${selectedId}`);
      if (node) {
        transformerRef.current.nodes([node]);
        transformerRef.current.getLayer()?.batchDraw();
      }
    } else if (transformerRef.current) {
      transformerRef.current.nodes([]);
    }
  }, [selectedId]);

  const handleDragEnd = (e: any, id: string) => {
    const updatedElements = elements.map(el => {
      if (el.id === id) {
        return {
          ...el,
          x: e.target.x(),
          y: e.target.y()
        };
      }
      return el;
    });
    onElementsChange(updatedElements);
  };

  const handleTransformEnd = (e: any, id: string) => {
    const node = e.target;
    const updatedElements = elements.map(el => {
      if (el.id === id) {
        return {
          ...el,
          x: node.x(),
          y: node.y(),
          width: node.width() * node.scaleX(),
          height: node.height() * node.scaleY(),
          rotation: node.rotation()
        };
      }
      return el;
    });
    onElementsChange(updatedElements);
  };

  const handleWheel = (e: any) => {
    e.evt.preventDefault();
    const scaleBy = 1.05;
    const stage = stageRef.current;
    const oldScale = stage.scaleX();
    const pointer = stage.getPointerPosition();
    const mousePointTo = {
      x: (pointer.x - stage.x()) / oldScale,
      y: (pointer.y - stage.y()) / oldScale,
    };
    const newScale = e.evt.deltaY > 0 ? oldScale / scaleBy : oldScale * scaleBy;
    stage.scale({ x: newScale, y: newScale });
    const newPos = {
      x: pointer.x - mousePointTo.x * newScale,
      y: pointer.y - mousePointTo.y * newScale,
    };
    stage.position(newPos);
    stage.batchDraw();
  };

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden shadow-2xl">
      <Stage
        ref={stageRef}
        width={window.innerWidth * 0.7}
        height={window.innerHeight * 0.8}
        onWheel={handleWheel}
        draggable
        className="cursor-move"
      >
        <Layer>
          <Rect
            x={0}
            y={0}
            width={width}
            height={height}
            fill={background}
            shadowBlur={10}
            shadowColor="rgba(0,0,0,0.3)"
            cornerRadius={10}
          />
          
          {elements.map((element) => {
            if (element.type === 'text') {
              return (
                <Text
                  key={element.id}
                  id={element.id}
                  text={element.content}
                  x={element.x}
                  y={element.y}
                  width={element.width}
                  height={element.height}
                  fontSize={element.fontSize || 16}
                  fontFamily={element.fontFamily || 'Arial'}
                  fill={element.color || '#000000'}
                  draggable
                  onClick={() => onSelect(element.id)}
                  onTap={() => onSelect(element.id)}
                  onDragEnd={(e) => handleDragEnd(e, element.id)}
                  onTransformEnd={(e) => handleTransformEnd(e, element.id)}
                />
              );
            } else if (element.type === 'qr') {
              return (
                <Text
                  key={element.id}
                  id={element.id}
                  text="[QR Code Placeholder]"
                  x={element.x}
                  y={element.y}
                  width={element.width}
                  height={element.height}
                  fontSize={12}
                  fill="#000000"
                  draggable
                  onClick={() => onSelect(element.id)}
                  onTap={() => onSelect(element.id)}
                  onDragEnd={(e) => handleDragEnd(e, element.id)}
                  onTransformEnd={(e) => handleTransformEnd(e, element.id)}
                />
              );
            }
            return null;
          })}
          
          <Transformer
            ref={transformerRef}
            rotateEnabled
            borderStroke="#3b82f6"
            borderStrokeWidth={2}
            anchorStroke="#3b82f6"
            anchorFill="#ffffff"
            anchorSize={8}
          />
        </Layer>
      </Stage>
    </div>
  );
};