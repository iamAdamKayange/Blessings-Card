import { useState, useCallback, useRef } from 'react';

interface Position {
  x: number;
  y: number;
}

interface DragItem {
  id: string;
  type: string;
  element: HTMLElement;
}

export function useDragAndDrop() {
  const [isDragging, setIsDragging] = useState(false);
  const [dragPosition, setDragPosition] = useState<Position>({ x: 0, y: 0 });
  const dragItemRef = useRef<DragItem | null>(null);
  const startPositionRef = useRef<Position>({ x: 0, y: 0 });

  const handleDragStart = useCallback((e: React.DragEvent, item: DragItem) => {
    dragItemRef.current = item;
    startPositionRef.current = { x: e.clientX, y: e.clientY };
    e.dataTransfer.setData('text/plain', JSON.stringify(item));
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    if (dragItemRef.current) {
      setIsDragging(true);
      setDragPosition({
        x: e.clientX - startPositionRef.current.x,
        y: e.clientY - startPositionRef.current.y
      });
    }
  }, []);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
    dragItemRef.current = null;
  }, []);

  const handleDrop = useCallback((e: React.DragEvent, onDrop: (data: any, position: Position) => void) => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    const position = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
    
    onDrop(data, position);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  return {
    isDragging,
    dragPosition,
    handleDragStart,
    handleDrag,
    handleDragEnd,
    handleDrop,
    handleDragOver
  };
}