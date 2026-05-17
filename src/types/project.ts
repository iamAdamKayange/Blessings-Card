// src/types/project.ts

import { CardDesignData } from './design';

export interface DesignElement {
  id: string;
  type: 'text' | 'shape' | 'image' | 'qr-placeholder';
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  // Text properties
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  color?: string;
  // Shape properties
  shapeType?: 'circle' | 'rectangle' | 'triangle';
  fillColor?: string;
  strokeColor?: string;
  // Image properties
  imageUrl?: string;
  // Common
  zIndex: number;
}

// Use CardDesignData from design.ts instead of redefining
export type CardDesign = CardDesignData;

export interface Project {
  id: string;
  userId: string;           // ✅ ADD THIS - Links project to user
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  design: CardDesignData;
  settings: {
    autoSave: boolean;
    whatsappEnabled: boolean;
    smsEnabled: boolean;
    defaultMessageTemplate: string;
  };
  stats: {
    totalGuests: number;
    invitedSent: number;
    attended: number;
  };
}

export interface CreateProjectDTO {
  name: string;
  description?: string;
  userId: string;           // ✅ ADD THIS - Required for creation
}