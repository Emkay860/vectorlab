'use client';

import React, { useState } from 'react';
import { X, RotateCcw, Smartphone, Monitor, ArrowLeft, ChevronDown } from 'lucide-react';
import { VectorNode, LayoutMode } from '@/types/vectorlab';

interface PrototypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  frames: VectorNode[];
  initialFrameId?: string;
}

interface PrototypeNodeProps {
  node: VectorNode;
  isRoot?: boolean;
  onNavigate: (targetId: string) => void;
  parentLayoutMode?: LayoutMode;
}

const PrototypeNodeItem: React.FC<PrototypeNodeProps> = ({
  node,
  isRoot,
  onNavigate,
  parentLayoutMode,
}) => {
  if (!node.visible) return null;

  const hasLink = !!node.prototypeReaction?.targetNodeId;
  const isInsideAutoLayout = !isRoot && parentLayoutMode && parentLayoutMode !== 'NONE';

  const styles: React.CSSProperties = {
    position: isRoot ? 'relative' : isInsideAutoLayout ? 'relative' : 'absolute',
    left: isRoot || isInsideAutoLayout ? undefined : `${node.x}px`,
    top: isRoot || isInsideAutoLayout ? undefined : `${node.y}px`,
    width: isRoot ? '100%' : node.width ? `${node.width}px` : 'auto',
    height: isRoot ? '100%' : node.height ? `${node.height}px` : 'auto',
    flexShrink: isInsideAutoLayout ? 0 : undefined,
    transform: node.rotation ? `rotate(${node.rotation}deg)` : undefined,
    opacity: node.opacity !== undefined ? node.opacity : 1,
    boxSizing: 'border-box',
    cursor: hasLink ? 'pointer' : 'default',
    userSelect: 'none',
  };

  if (node.cornerRadius) {
    styles.borderRadius = `${node.cornerRadius}px`;
  }
  if (node.clipContent && node.type === 'FRAME') {
    styles.overflow = 'hidden';
  }
  if (node.fill && node.fill !== 'transparent') {
    styles.background = node.fill;
  }
  if (node.stroke && node.strokeWidth) {
    styles.border = `${node.strokeWidth}px ${node.strokeStyle || 'solid'} ${node.stroke}`;
  }

  // Auto Layout Flexbox Properties
  if (node.type === 'FRAME' && node.layoutMode && node.layoutMode !== 'NONE') {
    styles.display = 'flex';
    styles.flexDirection = node.layoutMode === 'HORIZONTAL' ? 'row' : 'column';

    if (node.primaryAxisAlignItems === 'SPACE_BETWEEN') styles.justifyContent = 'space-between';
    else if (node.primaryAxisAlignItems === 'CENTER') styles.justifyContent = 'center';
    else if (node.primaryAxisAlignItems === 'MAX') styles.justifyContent = 'flex-end';
    else styles.justifyContent = 'flex-start';

    if (node.counterAxisAlignItems === 'CENTER') styles.alignItems = 'center';
    else if (node.counterAxisAlignItems === 'MAX') styles.alignItems = 'flex-end';
    else if (node.counterAxisAlignItems === 'BASELINE') styles.alignItems = 'baseline';
    else styles.alignItems = 'flex-start';

    styles.padding = `${node.paddingTop || 0}px ${node.paddingRight || 0}px ${node.paddingBottom || 0}px ${node.paddingLeft || 0}px`;
    styles.gap = `${node.itemSpacing || 0}px`;
  }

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
  }

  const handleClick = (e: React.MouseEvent) => {
    if (hasLink) {
      e.stopPropagation();
      onNavigate(node.prototypeReaction!.targetNodeId);
    }
  };

  if (node.type === 'ELLIPSE') {
    styles.borderRadius = '50%';
  }

  if (node.type === 'TEXT') {
    styles.color = node.color || '#ffffff';
    styles.fontSize = `${node.fontSize || 14}px`;
    styles.fontWeight = node.fontWeight || 400;
    styles.fontFamily = node.fontFamily || 'Inter, sans-serif';
    styles.textAlign = node.textAlign || 'left';
    styles.lineHeight = node.lineHeight ? `${node.lineHeight}px` : 'normal';

    return (
      <div
        style={styles}
        onClick={handleClick}
        className={`flex items-center ${hasLink ? 'ring-2 ring-blue-400 ring-offset-1 cursor-pointer animate-pulse' : ''}`}
      >
        <span className="whitespace-pre-wrap break-words pointer-events-none w-full">
          {node.textContent || 'Text'}
        </span>
      </div>
    );
  }

  if (node.type === 'IMAGE') {
    return (
      <div
        style={styles}
        onClick={handleClick}
        className={`overflow-hidden ${hasLink ? 'ring-2 ring-blue-400 cursor-pointer' : ''}`}
      >
        <img
          src={node.imageUrl || 'https://picsum.photos/400/300'}
          alt={node.name}
          className="w-full h-full object-cover pointer-events-none"
        />
      </div>
    );
  }

  return (
    <div
      style={styles}
      onClick={handleClick}
      className={`group ${hasLink ? 'hover:ring-2 hover:ring-blue-400 hover:ring-offset-1 cursor-pointer transition-all relative' : ''}`}
    >
      {hasLink && (
        <div className="hidden group-hover:flex absolute top-1 right-1 bg-blue-600 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow z-50 items-center gap-1 pointer-events-none">
          Click ➔
        </div>
      )}
      {node.children &&
        node.children.map((child) => (
          <PrototypeNodeItem
            key={child.id}
            node={child}
            onNavigate={onNavigate}
            parentLayoutMode={node.layoutMode}
          />
        ))}
    </div>
  );
};

export const PrototypeModal: React.FC<PrototypeModalProps> = ({
  isOpen,
  onClose,
  frames,
  initialFrameId,
}) => {
  const [device, setDevice] = useState<'DESKTOP' | 'MOBILE'>('DESKTOP');
  const [activeFrameId, setActiveFrameId] = useState<string>(
    initialFrameId || (frames[0]?.id || '')
  );
  const [history, setHistory] = useState<string[]>([]);

  if (!isOpen || frames.length === 0) return null;

  const currentFrame = frames.find((f) => f.id === activeFrameId) || frames[0];

  const handleNavigate = (targetId: string) => {
    setHistory((prev) => [...prev, activeFrameId]);
    setActiveFrameId(targetId);
  };

  const handleBack = () => {
    if (history.length > 0) {
      const prevId = history[history.length - 1];
      setHistory((prev) => prev.slice(0, -1));
      setActiveFrameId(prevId);
    }
  };

  const handleReset = () => {
    setHistory([]);
    setActiveFrameId(frames[0]?.id || '');
  };

  return (
    <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-between z-50 p-4 select-none animate-in fade-in duration-200">
      {/* Top Header Controls */}
      <div className="w-full max-w-5xl flex items-center justify-between text-slate-100 bg-slate-900 border border-slate-800 px-4 py-2.5 rounded-xl shadow-2xl">
        <div className="flex items-center gap-3">
          <button
            onClick={handleBack}
            disabled={history.length === 0}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-30 text-slate-300 cursor-pointer transition-colors"
            title="Go Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer transition-colors"
            title="Reset Prototype"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Active Frame Selector Dropdown */}
          <div className="relative flex items-center gap-2 pl-2 border-l border-slate-800">
            <span className="text-xs text-slate-400 font-medium">Screen:</span>
            <select
              value={currentFrame.id}
              onChange={(e) => setActiveFrameId(e.target.value)}
              className="bg-slate-800 text-xs font-semibold text-blue-400 border border-slate-700 rounded-md px-2 py-1 outline-none cursor-pointer"
            >
              {frames.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Device Wrapper Toggle */}
        <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700/80 gap-1">
          <button
            onClick={() => setDevice('MOBILE')}
            className={`p-1.5 rounded text-xs flex items-center gap-1 cursor-pointer font-medium ${
              device === 'MOBILE' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Mobile (375x680)</span>
          </button>
          <button
            onClick={() => setDevice('DESKTOP')}
            className={`p-1.5 rounded text-xs flex items-center gap-1 cursor-pointer font-medium ${
              device === 'DESKTOP' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Desktop (960x600)</span>
          </button>
        </div>

        <button
          onClick={onClose}
          className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Prototype Screen Area */}
      <div className="flex-1 flex items-center justify-center w-full my-4 overflow-auto">
        <div
          className={`relative bg-[#0f172a] shadow-2xl transition-all duration-300 overflow-hidden ${
            device === 'MOBILE'
              ? 'w-[375px] h-[680px] rounded-[40px] border-[12px] border-slate-800 shadow-slate-900/50'
              : 'w-[960px] h-[600px] rounded-2xl border-4 border-slate-800 shadow-slate-900/50'
          }`}
        >
          {/* Render Active Frame Content */}
          <div className="relative w-full h-full overflow-y-auto">
            {currentFrame && (
              <PrototypeNodeItem
                node={currentFrame}
                isRoot={true}
                onNavigate={handleNavigate}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
