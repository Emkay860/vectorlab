'use client';

import React from 'react';
import { VectorNode, ToolType, LayoutMode } from '@/types/vectorlab';

interface NodeRendererProps {
  node: VectorNode;
  selectedNodeIds: string[];
  activeTool: ToolType;
  zoom: number;
  onSelectNode: (nodeId: string, isShiftPressed: boolean) => void;
  onPointerDownNode?: (nodeId: string, e: React.PointerEvent) => void;
  onPointerDownResize?: (nodeId: string, handle: string, e: React.PointerEvent) => void;
  onUpdateNodeText?: (nodeId: string, newText: string) => void;
  editingTextId: string | null;
  setEditingTextId: (id: string | null) => void;
  parentLayoutMode?: LayoutMode;
}

export const NodeRenderer: React.FC<NodeRendererProps> = ({
  node,
  selectedNodeIds,
  activeTool,
  zoom,
  onSelectNode,
  onPointerDownNode,
  onPointerDownResize,
  onUpdateNodeText,
  editingTextId,
  setEditingTextId,
  parentLayoutMode,
}) => {
  if (!node.visible) return null;

  const isSelected = selectedNodeIds.includes(node.id);
  const isEditing = editingTextId === node.id;
  const isInsideAutoLayout = parentLayoutMode && parentLayoutMode !== 'NONE' && !node.absolutePosition;

  // Build inline CSS styles from VectorNode properties
  const styles: React.CSSProperties = {
    position: isInsideAutoLayout ? 'relative' : 'absolute',
    left: isInsideAutoLayout ? undefined : `${node.x}px`,
    top: isInsideAutoLayout ? undefined : `${node.y}px`,
    width: node.width ? `${node.width}px` : 'auto',
    height: node.height ? `${node.height}px` : 'auto',
    flexShrink: isInsideAutoLayout ? 0 : undefined,
    transform: node.rotation ? `rotate(${node.rotation}deg)` : undefined,
    opacity: node.opacity !== undefined ? node.opacity : 1,
    boxSizing: 'border-box',
    cursor: activeTool === 'HAND' ? 'grab' : node.locked ? 'not-allowed' : 'pointer',
    userSelect: 'none',
  };

  // Border / Corner radius
  if (node.cornerRadius) {
    styles.borderRadius = `${node.cornerRadius}px`;
  }

  // Clip content for Frames
  if (node.clipContent && node.type === 'FRAME') {
    styles.overflow = 'hidden';
  }

  // Fill Background
  if (node.fill && node.fill !== 'transparent') {
    styles.background = node.fill;
  }

  // Stroke / Border
  if (node.stroke && node.strokeWidth) {
    styles.border = `${node.strokeWidth}px ${node.strokeStyle || 'solid'} ${node.stroke}`;
  }

  // Auto Layout Flexbox Properties
  if (node.type === 'FRAME' && node.layoutMode && node.layoutMode !== 'NONE') {
    styles.display = 'flex';
    styles.flexDirection = node.layoutMode === 'HORIZONTAL' ? 'row' : 'column';

    // Alignment
    if (node.primaryAxisAlignItems === 'SPACE_BETWEEN') styles.justifyContent = 'space-between';
    else if (node.primaryAxisAlignItems === 'CENTER') styles.justifyContent = 'center';
    else if (node.primaryAxisAlignItems === 'MAX') styles.justifyContent = 'flex-end';
    else styles.justifyContent = 'flex-start';

    if (node.counterAxisAlignItems === 'CENTER') styles.alignItems = 'center';
    else if (node.counterAxisAlignItems === 'MAX') styles.alignItems = 'flex-end';
    else if (node.counterAxisAlignItems === 'BASELINE') styles.alignItems = 'baseline';
    else styles.alignItems = 'flex-start';

    // Padding & Gap
    styles.padding = `${node.paddingTop || 0}px ${node.paddingRight || 0}px ${node.paddingBottom || 0}px ${node.paddingLeft || 0}px`;
    styles.gap = `${node.itemSpacing || 0}px`;
  }

  // Effects (Shadows & Blur)
  if (node.effects && node.effects.length > 0) {
    const activeEffects = node.effects.filter((e) => e.active);
    const dropShadows = activeEffects
      .filter((e) => e.type === 'DROP_SHADOW')
      .map(
        (e) =>
          `${e.x || 0}px ${e.y || 0}px ${e.blur || 8}px ${e.spread || 0}px ${e.color || 'rgba(0,0,0,0.25)'}`
      );
    if (dropShadows.length) {
      styles.boxShadow = dropShadows.join(', ');
    }

    const blurFx = activeEffects.find((e) => e.type === 'BLUR');
    if (blurFx) {
      styles.filter = `blur(${blurFx.blur || 4}px)`;
    }
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    if (activeTool === 'HAND' || e.button === 1) return;
    e.stopPropagation();
    if (onPointerDownNode) {
      onPointerDownNode(node.id, e);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === 'TEXT') {
      setEditingTextId(node.id);
    }
  };

  // Selection outline styling
  const outlineClass = isSelected
    ? 'ring-2 ring-blue-500 ring-offset-0 z-20'
    : 'hover:ring-1 hover:ring-blue-400/60';

  // Render shapes & content based on node type
  if (node.type === 'ELLIPSE') {
    styles.borderRadius = '50%';
  }
  if (node.type === 'LINE') {
    styles.background = 'transparent';
    styles.border = 'none';
    styles.overflow = 'visible';
  }
  if (node.type === 'STAR') {
    styles.clipPath = 'polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 93%, 50% 71%, 21% 93%, 32% 57%, 2% 35%, 39% 35%)';
  }

  const renderResizeHandles = () => {
    if (!isSelected || activeTool !== 'SELECT' || isInsideAutoLayout) return null;

    const handles = [
      { id: 'NW', pos: '-top-1.5 -left-1.5 cursor-nwse-resize' },
      { id: 'N', pos: '-top-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize' },
      { id: 'NE', pos: '-top-1.5 -right-1.5 cursor-nesw-resize' },
      { id: 'E', pos: 'top-1/2 -translate-y-1/2 -right-1.5 cursor-ew-resize' },
      { id: 'SE', pos: '-bottom-1.5 -right-1.5 cursor-nwse-resize' },
      { id: 'S', pos: '-bottom-1.5 left-1/2 -translate-x-1/2 cursor-ns-resize' },
      { id: 'SW', pos: '-bottom-1.5 -left-1.5 cursor-nesw-resize' },
      { id: 'W', pos: 'top-1/2 -translate-y-1/2 -left-1.5 cursor-ew-resize' },
    ];

    return (
      <>
        {handles.map((h) => (
          <div
            key={h.id}
            onPointerDown={(e) => {
              e.stopPropagation();
              if (onPointerDownResize) onPointerDownResize(node.id, h.id, e);
            }}
            className={`absolute w-3 h-3 bg-white border-2 border-blue-600 rounded-sm z-30 shadow-xs ${h.pos}`}
          />
        ))}
      </>
    );
  };

  if (node.type === 'TEXT') {
    styles.color = node.color || '#ffffff';
    styles.fontSize = `${node.fontSize || 14}px`;
    styles.fontWeight = node.fontWeight || 400;
    styles.fontFamily = node.fontFamily || 'Inter, sans-serif';
    styles.textAlign = node.textAlign || 'left';
    styles.lineHeight = node.lineHeight ? `${node.lineHeight}px` : 'normal';

    return (
      <div
        id={`node-${node.id}`}
        style={styles}
        className={`${outlineClass} transition-shadow duration-100 flex items-center relative`}
        onPointerDown={handlePointerDown}
        onDoubleClick={handleDoubleClick}
      >
        {isEditing ? (
          <input
            type="text"
            value={node.textContent || ''}
            onChange={(e) => onUpdateNodeText && onUpdateNodeText(node.id, e.target.value)}
            onBlur={() => setEditingTextId(null)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') setEditingTextId(null);
            }}
            autoFocus
            className="bg-blue-900/60 text-white outline-none ring-1 ring-blue-400 rounded px-1 w-full h-full"
            style={{
              fontSize: `${node.fontSize || 14}px`,
              fontWeight: node.fontWeight || 400,
              fontFamily: node.fontFamily || 'Inter, sans-serif',
            }}
          />
        ) : (
          <span className="whitespace-pre-wrap break-words pointer-events-none w-full">
            {node.textContent || 'Text'}
          </span>
        )}
        {renderResizeHandles()}
      </div>
    );
  }

  if (node.type === 'IMAGE') {
    return (
      <div
        id={`node-${node.id}`}
        style={styles}
        className={`${outlineClass} overflow-hidden relative`}
        onPointerDown={handlePointerDown}
      >
        <img
          src={node.imageUrl || 'https://picsum.photos/400/300'}
          alt={node.name}
          className="w-full h-full object-cover pointer-events-none"
        />
        {renderResizeHandles()}
      </div>
    );
  }

  if (node.type === 'LINE') {
    const angle = Math.atan2(node.height, node.width) * 180 / Math.PI;
    const length = Math.hypot(node.width, node.height);
    return (
      <div id={`node-${node.id}`} style={styles} className={`${outlineClass} relative`} onPointerDown={handlePointerDown}>
        <div style={{ position: 'absolute', left: 0, top: 0, width: `${length}px`, borderTop: `${node.strokeWidth || 2}px ${node.strokeStyle || 'solid'} ${node.stroke || node.fill || '#000'}`, transform: `rotate(${angle}deg)`, transformOrigin: 'top left' }} />
        {renderResizeHandles()}
      </div>
    );
  }

  return (
    <div
      id={`node-${node.id}`}
      style={styles}
      className={`${outlineClass} group relative`}
      onPointerDown={handlePointerDown}
      onDoubleClick={handleDoubleClick}
    >
      {/* Frame Title Label on Top Outside Canvas */}
      {!parentLayoutMode && node.type === 'FRAME' && (
        <div
          className="absolute -top-6 left-0 text-[11px] font-medium text-slate-400 bg-slate-900/80 px-2 py-0.5 rounded backdrop-blur border border-slate-700/50 pointer-events-none flex items-center gap-1 z-10"
          style={{ transform: `scale(${1 / Math.max(0.4, zoom)})`, transformOrigin: 'top left' }}
        >
          <span>{node.name}</span>
          {node.prototypeReaction && (
            <span className="text-blue-400 text-[10px]" title="Has Prototype Interaction">
              ➔
            </span>
          )}
        </div>
      )}

      {/* Render Children Recursively */}
      {node.children &&
        node.children.map((child) => (
          <NodeRenderer
            key={child.id}
            node={child}
            selectedNodeIds={selectedNodeIds}
            activeTool={activeTool}
            zoom={zoom}
            onSelectNode={onSelectNode}
            onPointerDownNode={onPointerDownNode}
            onPointerDownResize={onPointerDownResize}
            onUpdateNodeText={onUpdateNodeText}
            editingTextId={editingTextId}
            setEditingTextId={setEditingTextId}
            parentLayoutMode={node.layoutMode}
          />
        ))}

      {renderResizeHandles()}
    </div>
  );
};
