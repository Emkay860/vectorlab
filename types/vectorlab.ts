export type NodeType =
  | 'FRAME'
  | 'RECTANGLE'
  | 'ELLIPSE'
  | 'TEXT'
  | 'LINE'
  | 'STAR'
  | 'IMAGE'
  | 'PATH'
  | 'GROUP'
  | 'COMPONENT';

export type LayoutMode = 'NONE' | 'HORIZONTAL' | 'VERTICAL';
export type PrimaryAxisAlign = 'MIN' | 'MAX' | 'CENTER' | 'SPACE_BETWEEN';
export type CounterAxisAlign = 'MIN' | 'MAX' | 'CENTER' | 'BASELINE';
export type LayoutSizing = 'FIXED' | 'HUG' | 'FILL';

export interface Effect {
  id: string;
  type: 'DROP_SHADOW' | 'INNER_SHADOW' | 'BLUR';
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  active: boolean;
}

export interface PrototypeReaction {
  trigger: 'ON_CLICK' | 'ON_HOVER';
  action: 'NAVIGATE_TO';
  targetNodeId: string;
  transition: 'INSTANT' | 'DISSOLVE' | 'SLIDE_LEFT' | 'SLIDE_RIGHT';
}

export interface VectorNode {
  id: string;
  name: string;
  type: NodeType;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number; // in degrees
  opacity: number; // 0 to 1
  visible: boolean;
  locked: boolean;

  // Fill & Stroke
  fill: string; // HEX, RGBA, or gradient e.g. "linear-gradient(135deg, #3b82f6, #8b5cf6)"
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  strokeAlign?: 'inside' | 'center' | 'outside';
  strokeStyle?: 'solid' | 'dashed';

  // Frame / Box styling
  cornerRadius?: number; // unified
  clipContent?: boolean;

  // Auto Layout Frame properties
  layoutMode?: LayoutMode;
  primaryAxisAlignItems?: PrimaryAxisAlign;
  counterAxisAlignItems?: CounterAxisAlign;
  paddingTop?: number;
  paddingRight?: number;
  paddingBottom?: number;
  paddingLeft?: number;
  itemSpacing?: number;
  layoutSizingHorizontal?: LayoutSizing;
  layoutSizingVertical?: LayoutSizing;
  /** Removes a child from its parent's auto-layout flow and positions it manually. */
  absolutePosition?: boolean;

  // Text Specific
  textContent?: string;
  fontSize?: number;
  fontFamily?: string;
  fontWeight?: string | number;
  textAlign?: 'left' | 'center' | 'right' | 'justify';
  lineHeight?: number | string;
  letterSpacing?: number;
  color?: string;

  // Image / Vector specific
  imageUrl?: string;
  svgPath?: string;

  // Effects
  effects?: Effect[];

  // Hierarchy
  children?: VectorNode[];

  // Prototype Link
  prototypeReaction?: PrototypeReaction;
}

export interface VectorPage {
  id: string;
  name: string;
  children: VectorNode[];
}

export interface VectorDocument {
  id: string;
  name: string;
  pages: VectorPage[];
  activePageId: string;
  updatedAt: string;
}

export interface CommentPin {
  id: string;
  x: number;
  y: number;
  author: string;
  avatar: string;
  text: string;
  createdAt: string;
  resolved: boolean;
}

export type ToolType =
  | 'SELECT'
  | 'FRAME'
  | 'RECTANGLE'
  | 'ELLIPSE'
  | 'TEXT'
  | 'LINE'
  | 'STAR'
  | 'IMAGE'
  | 'HAND'
  | 'COMMENT'
  | 'PROTOTYPE';
