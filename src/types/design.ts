// src/types/design.ts

export type ElementType = 'text' | 'shape' | 'image' | 'qr-placeholder';
export type ShapeType = 'circle' | 'rectangle' | 'triangle' | 'line';
export type TextAlignment = 'left' | 'center' | 'right';
export type FontWeight = 'normal' | 'bold';
export type FontStyle = 'normal' | 'italic';

export interface Position {
  x: number;
  y: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface TextElement {
  id: string;
  type: 'text';
  content: string;
  position: Position;
  size: Size;
  rotation: number;
  fontSize: number;
  fontFamily: string;
  fontWeight: FontWeight;
  fontStyle: FontStyle;
  color: string;
  alignment: TextAlignment;
  zIndex: number;
}

export interface ShapeElement {
  id: string;
  type: 'shape';
  shapeType: ShapeType;
  position: Position;
  size: Size;
  rotation: number;
  fillColor: string;
  strokeColor?: string;
  strokeWidth?: number;
  zIndex: number;
}

export interface ImageElement {
  id: string;
  type: 'image';
  imageUrl: string;
  position: Position;
  size: Size;
  rotation: number;
  opacity: number;
  zIndex: number;
}

export interface QRPlaceholderElement {
  id: string;
  type: 'qr-placeholder';
  position: Position;
  size: Size;
  rotation: number;
  zIndex: number;
}

export type CardElement = TextElement | ShapeElement | ImageElement | QRPlaceholderElement;

export interface CardDesignData {
  width: number;
  height: number;
  backgroundColor: string;
  backgroundImage?: string;
  backgroundGradient?: {
    start: string;
    end: string;
    angle: number;
  };
  elements: CardElement[];
}

export interface DesignerState {
  selectedElementId: string | null;
  isDragging: boolean;
  zoom: number;
  history: CardDesignData[];
  historyIndex: number;
}