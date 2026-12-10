'use client';

import React, { useState, useRef, useEffect } from 'react';
import { VectorNode, ToolType, CommentPin } from '@/types/vectorlab';
import { NodeRenderer } from './NodeRenderer';
import { MessageSquare, Send, Check } from 'lucide-react';

interface DesignCanvasProps {
  nodes: VectorNode[];
  selectedNodeIds: string[];
  activeTool: ToolType;
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  onSelectNode: (nodeId: string, isShiftPressed: boolean) => void;
  onSelectNodes: (nodeIds: string[]) => void;
  onClearSelection: () => void;
  onUpdateNode: (nodeId: string, updates: Partial<VectorNode>) => void;
  onMoveNodes: (updates: Record<string, Partial<VectorNode>>) => void;
  onPreviewUpdateNode: (nodeId: string, updates: Partial<VectorNode>) => void;
  onCommitGeometry: () => void;
  onAddNode: (node: VectorNode) => void;
  editingTextId: string | null;
  setEditingTextId: (id: string | null) => void;
  comments: CommentPin[];
  onAddComment: (comment: CommentPin) => void;
  gridVisible: boolean;
  keyboardShortcutsEnabled: boolean;
}

export const DesignCanvas: React.FC<DesignCanvasProps> = ({
  nodes,
  selectedNodeIds,
  activeTool,
  zoom,
  setZoom,
  onSelectNode,
  onSelectNodes,
  onClearSelection,
  onUpdateNode,
  onMoveNodes,
  onPreviewUpdateNode,
  onCommitGeometry,
  onAddNode,
  editingTextId,
  setEditingTextId,
  comments,
  onAddComment,
  gridVisible,
  keyboardShortcutsEnabled,
}) => {
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [isSpacePressed, setIsSpacePressed] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });

  // Node Dragging State
  const [isDraggingNode, setIsDraggingNode] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialNodePos, setInitialNodePos] = useState<Record<string, { x: number; y: number }>>({});
  const dragNodeIdsRef = useRef<string[]>([]);
  const dragAbsolutePositionIdsRef = useRef<string[]>([]);
  const geometryChangedRef = useRef(false);

  // Node Resizing State
  const [isResizingNode, setIsResizingNode] = useState(false);
  const [resizingNodeId, setResizingNodeId] = useState<string | null>(null);
  const [resizingHandle, setResizingHandle] = useState<string | null>(null);
  const [resizeStartPos, setResizeStartPos] = useState({ x: 0, y: 0 });
  const [initialNodeRect, setInitialNodeRect] = useState<{ x: number; y: number; width: number; height: number }>({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });

  // Drawing Shape State
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState({ x: 0, y: 0 });
  const [currentDrawRect, setCurrentDrawRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [isSelectingMarquee, setIsSelectingMarquee] = useState(false);
  const [marqueeRect, setMarqueeRect] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const marqueeStartRef = useRef<{ x: number; y: number; clientX: number; clientY: number; shift: boolean; nested: boolean; initialSelection: string[] } | null>(null);

  // Active Comment Input
  const [commentInputPos, setCommentInputPos] = useState<{ x: number; y: number } | null>(null);
  const [newCommentText, setNewCommentText] = useState('');

  const containerRef = useRef<HTMLDivElement>(null);

  // Native wheel zoom & pan listener
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const zoomFactor = e.deltaY < 0 ? 1.08 : 0.92;
        const rect = container.getBoundingClientRect();
        const pointerX = e.clientX - rect.left;
        const pointerY = e.clientY - rect.top;
        const nextZoom = Math.min(5, Math.max(0.1, zoom * zoomFactor));
        const canvasX = (pointerX - pan.x) / zoom;
        const canvasY = (pointerY - pan.y) / zoom;
        setZoom(nextZoom);
        setPan({ x: pointerX - canvasX * nextZoom, y: pointerY - canvasY * nextZoom });
      } else {
        setPan((prev) => ({
          x: prev.x - e.deltaX,
          y: prev.y - e.deltaY,
        }));
      }
    };

    container.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheelNative);
    };
  }, [setZoom, zoom, pan]);

  // Hold Space to temporarily pan, matching the standard canvas navigation gesture.
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!keyboardShortcutsEnabled || e.code !== 'Space') return;
      const target = e.target instanceof HTMLElement ? e.target : null;
      if (target?.isContentEditable || target?.closest('input, textarea, select, button, a, [role="button"]')) return;
      e.preventDefault();
      setIsSpacePressed(true);
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setIsSpacePressed(false);
    };
    const releaseSpace = () => setIsSpacePressed(false);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', releaseSpace);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', releaseSpace);
    };
  }, [keyboardShortcutsEnabled]);

  // Handle Mouse Down on Node
  const handlePointerDownNode = (nodeId: string, e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if (activeTool === 'HAND') return;

    const isSelected = selectedNodeIds.includes(nodeId);
    let nextSelectedIds = selectedNodeIds;
    if (e.shiftKey) {
      onSelectNode(nodeId, true);
      nextSelectedIds = isSelected
        ? selectedNodeIds.filter((id) => id !== nodeId)
        : [...selectedNodeIds, nodeId];
    } else {
      if (!isSelected) {
        onSelectNode(nodeId, false);
        nextSelectedIds = [nodeId];
      }
    }

    if (e.shiftKey && isSelected) return;

    // Capture the pointer so a drag keeps tracking if the cursor leaves the canvas.
    if (activeTool === 'SELECT' && nextSelectedIds.length > 0) {
      if (containerRef.current?.setPointerCapture) {
        containerRef.current.setPointerCapture(e.pointerId);
      }
      setIsDraggingNode(true);
      geometryChangedRef.current = false;
      setDragStart({ x: e.clientX, y: e.clientY });
      const initialPos: Record<string, { x: number; y: number }> = {};
      const absolutePositionIds: string[] = [];
      const findPositions = (list: VectorNode[], parentLayoutMode?: string) => {
        list.forEach((n) => {
          if (nextSelectedIds.includes(n.id) && !n.locked) {
            const entersAutoLayout = !!parentLayoutMode && parentLayoutMode !== 'NONE' && !n.absolutePosition;
            const element = document.getElementById(`node-${n.id}`);
            initialPos[n.id] = entersAutoLayout && element
              ? { x: element.offsetLeft, y: element.offsetTop }
              : { x: n.x, y: n.y };
            if (entersAutoLayout) absolutePositionIds.push(n.id);
          }
          if (n.children) findPositions(n.children, n.layoutMode);
        });
      };
      findPositions(nodes);
      if (Object.keys(initialPos).length === 0) {
        setIsDraggingNode(false);
        dragNodeIdsRef.current = [];
        return;
      }
      setInitialNodePos(initialPos);
      dragNodeIdsRef.current = Object.keys(initialPos);
      dragAbsolutePositionIdsRef.current = absolutePositionIds;
    }
  };

  // Handle Mouse Down on Resize Handle
  const handlePointerDownResize = (nodeId: string, handle: string, e: React.PointerEvent) => {
    if (e.button !== 0) return;
    if (containerRef.current?.setPointerCapture) {
      containerRef.current.setPointerCapture(e.pointerId);
    }
    const findNode = (list: VectorNode[]): VectorNode | undefined => {
      for (const n of list) {
        if (n.id === nodeId) return n;
        if (n.children) {
          const res = findNode(n.children);
          if (res) return res;
        }
      }
    };

    const targetNode = findNode(nodes);
    if (!targetNode) return;

    setIsResizingNode(true);
    geometryChangedRef.current = false;
    setResizingNodeId(nodeId);
    setResizingHandle(handle);
    setResizeStartPos({ x: e.clientX, y: e.clientY });
    setInitialNodeRect({
      x: targetNode.x,
      y: targetNode.y,
      width: targetNode.width || 100,
      height: targetNode.height || 100,
    });
  };

  // Canvas Mouse Down
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button === 1 || activeTool === 'HAND' || isSpacePressed) {
      if (containerRef.current?.setPointerCapture) {
        containerRef.current.setPointerCapture(e.pointerId);
      }
      setIsPanning(true);
      setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      return;
    }

    // Comment placement
    if (activeTool === 'COMMENT') {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const canvasX = (e.clientX - rect.left - pan.x) / zoom;
        const canvasY = (e.clientY - rect.top - pan.y) / zoom;
        setCommentInputPos({ x: canvasX, y: canvasY });
      }
      return;
    }

    const target = e.target as Element;
    const isCanvasBackground = !target.closest('[id^="node-"], [data-canvas-overlay="true"]');

    if (activeTool === 'SELECT' && isCanvasBackground) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        if (containerRef.current?.setPointerCapture) {
          containerRef.current.setPointerCapture(e.pointerId);
        }
        const x = (e.clientX - rect.left - pan.x) / zoom;
        const y = (e.clientY - rect.top - pan.y) / zoom;
        marqueeStartRef.current = {
          x,
          y,
          clientX: e.clientX,
          clientY: e.clientY,
          shift: e.shiftKey,
          nested: e.ctrlKey || e.metaKey,
          initialSelection: selectedNodeIds,
        };
        setMarqueeRect({ x, y, width: 0, height: 0 });
        setIsSelectingMarquee(true);
        if (!e.shiftKey) onClearSelection();
      }
      return;
    }

    // Interactive Drawing tools (Frame, Rectangle, Ellipse)
    if (['FRAME', 'RECTANGLE', 'ELLIPSE', 'TEXT', 'LINE', 'STAR'].includes(activeTool)) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const startX = (e.clientX - rect.left - pan.x) / zoom;
        const startY = (e.clientY - rect.top - pan.y) / zoom;
        setIsDrawing(true);
        setDrawStart({ x: startX, y: startY });
      }
      return;
    }

    // Click background clears selection if select tool
    if (activeTool === 'SELECT' && e.target === containerRef.current) {
      onClearSelection();
    }
  };

  // Canvas Mouse Move
  const handlePointerMove = (e: React.PointerEvent) => {
    if (isPanning) {
      setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      return;
    }

    if (isSelectingMarquee && marqueeStartRef.current) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const start = marqueeStartRef.current;
        const currentX = (e.clientX - rect.left - pan.x) / zoom;
        const currentY = (e.clientY - rect.top - pan.y) / zoom;
        setMarqueeRect({
          x: Math.min(start.x, currentX),
          y: Math.min(start.y, currentY),
          width: Math.abs(currentX - start.x),
          height: Math.abs(currentY - start.y),
        });
      }
      return;
    }

    if (isDrawing && drawStart) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const currentX = (e.clientX - rect.left - pan.x) / zoom;
        const currentY = (e.clientY - rect.top - pan.y) / zoom;

        const x = Math.min(drawStart.x, currentX);
        const y = Math.min(drawStart.y, currentY);
        const width = Math.abs(currentX - drawStart.x);
        const height = Math.abs(currentY - drawStart.y);

        setCurrentDrawRect({ x, y, width, height });
      }
      return;
    }

    // Node Resizing
    if (isResizingNode && resizingNodeId && resizingHandle) {
      const dx = (e.clientX - resizeStartPos.x) / zoom;
      const dy = (e.clientY - resizeStartPos.y) / zoom;

      let newX = initialNodeRect.x;
      let newY = initialNodeRect.y;
      let newWidth = initialNodeRect.width;
      let newHeight = initialNodeRect.height;

      if (resizingHandle.includes('E')) {
        newWidth = Math.max(20, Math.round(initialNodeRect.width + dx));
      }
      if (resizingHandle.includes('S')) {
        newHeight = Math.max(20, Math.round(initialNodeRect.height + dy));
      }
      if (resizingHandle.includes('W')) {
        const calcW = Math.max(20, Math.round(initialNodeRect.width - dx));
        newX = Math.round(initialNodeRect.x + (initialNodeRect.width - calcW));
        newWidth = calcW;
      }
      if (resizingHandle.includes('N')) {
        const calcH = Math.max(20, Math.round(initialNodeRect.height - dy));
        newY = Math.round(initialNodeRect.y + (initialNodeRect.height - calcH));
        newHeight = calcH;
      }

      if (newX !== initialNodeRect.x || newY !== initialNodeRect.y ||
          newWidth !== initialNodeRect.width || newHeight !== initialNodeRect.height) {
        geometryChangedRef.current = true;
        onPreviewUpdateNode(resizingNodeId, {
          x: newX,
          y: newY,
          width: newWidth,
          height: newHeight,
        });
      }
      return;
    }

    // Node Dragging
    if (isDraggingNode && dragNodeIdsRef.current.length > 0) {
      const dx = (e.clientX - dragStart.x) / zoom;
      const dy = (e.clientY - dragStart.y) / zoom;

      const positions: Record<string, Partial<VectorNode>> = {};
      dragNodeIdsRef.current.forEach((id) => {
        const initial = initialNodePos[id];
        if (initial) {
          positions[id] = {
            x: Math.round(initial.x + dx),
            y: Math.round(initial.y + dy),
          };
          if (dragAbsolutePositionIdsRef.current.includes(id)) {
            positions[id].absolutePosition = true;
          }
        }
      });
      if (Object.keys(positions).length > 0) {
        geometryChangedRef.current = true;
        onMoveNodes(positions);
      }
    }
  };

  // Canvas Pointer Up
  const handlePointerUp = (e: React.PointerEvent) => {
    setIsPanning(false);

    if (geometryChangedRef.current) onCommitGeometry();
    geometryChangedRef.current = false;

    if (isSelectingMarquee && marqueeStartRef.current) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        const start = marqueeStartRef.current;
        const selectionBounds = {
          left: Math.min(start.clientX, e.clientX),
          right: Math.max(start.clientX, e.clientX),
          top: Math.min(start.clientY, e.clientY),
          bottom: Math.max(start.clientY, e.clientY),
        };
        const candidates: VectorNode[] = [];
        const collect = (list: VectorNode[]) => {
          list.forEach((node) => {
            if (node.visible && !node.locked && !(node.type === 'FRAME' && node.children?.length)) {
              candidates.push(node);
            }
            if (node.children) collect(node.children);
          });
        };
        if (start.nested) collect(nodes);
        else candidates.push(...nodes.filter((node) => node.visible && !node.locked));

        const hitIds = candidates.filter((node) => {
          const element = document.getElementById(`node-${node.id}`);
          if (!element) return false;
          const bounds = element.getBoundingClientRect();
          return bounds.left < selectionBounds.right && bounds.right > selectionBounds.left &&
            bounds.top < selectionBounds.bottom && bounds.bottom > selectionBounds.top;
        }).map((node) => node.id);

        const nextSelection = start.shift
          ? [...new Set([...start.initialSelection.filter((id) => !hitIds.includes(id)), ...hitIds.filter((id) => !start.initialSelection.includes(id))])]
          : hitIds;
        onSelectNodes(nextSelection);
      }
      setIsSelectingMarquee(false);
      setMarqueeRect(null);
      marqueeStartRef.current = null;
    }

    if (isDrawing && currentDrawRect && (activeTool === 'LINE' ? currentDrawRect.width + currentDrawRect.height > 4 : currentDrawRect.width > 10)) {
      const id = `${activeTool.toLowerCase()}-${Date.now()}`;
      const newNode: VectorNode = {
        id,
        name: `${activeTool} ${nodes.length + 1}`,
        type: activeTool as any,
        x: Math.round(currentDrawRect.x),
        y: Math.round(currentDrawRect.y),
        width: Math.round(currentDrawRect.width),
        height: Math.round(currentDrawRect.height),
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fill:
          activeTool === 'FRAME'
            ? '#1e293b'
            : activeTool === 'RECTANGLE'
            ? '#3b82f6'
            : activeTool === 'ELLIPSE'
            ? '#8b5cf6'
            : 'transparent',
        stroke: activeTool === 'LINE' ? '#3b82f6' : undefined,
        strokeWidth: activeTool === 'LINE' ? 2 : undefined,
        cornerRadius: activeTool === 'FRAME' ? 12 : activeTool === 'RECTANGLE' ? 8 : 0,
        textContent: activeTool === 'TEXT' ? 'Click to edit text...' : undefined,
        color: activeTool === 'TEXT' ? '#ffffff' : undefined,
        fontSize: activeTool === 'TEXT' ? 16 : undefined,
      };

      onAddNode(newNode);
      setIsDrawing(false);
      setCurrentDrawRect(null);
    }

    setIsDraggingNode(false);
    dragNodeIdsRef.current = [];
    dragAbsolutePositionIdsRef.current = [];
    setIsResizingNode(false);
    setResizingNodeId(null);
    setResizingHandle(null);
  };

  // HTML5 Drag & Drop from UI Kit Sidebar
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const presetJson = e.dataTransfer.getData('application/vectorlab-preset');
    if (presetJson && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const dropX = Math.round((e.clientX - rect.left - pan.x) / zoom);
      const dropY = Math.round((e.clientY - rect.top - pan.y) / zoom);

      try {
        const rawPreset: VectorNode = JSON.parse(presetJson);
        const clonePreset = (node: VectorNode): VectorNode => ({
          ...node,
          id: `${node.type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          children: node.children ? node.children.map(clonePreset) : undefined,
        });

        const newPreset = clonePreset(rawPreset);
        newPreset.x = dropX;
        newPreset.y = dropY;

        onAddNode(newPreset);
      } catch (err) {
        console.error('Failed to parse dropped preset:', err);
      }
    }
  };

  // Submit new comment pin
  const handleSendComment = () => {
    if (!commentInputPos || !newCommentText.trim()) return;
    onAddComment({
      id: `comment-${Date.now()}`,
      x: commentInputPos.x,
      y: commentInputPos.y,
      author: 'Design Lead',
      avatar: 'https://picsum.photos/40/40',
      text: newCommentText.trim(),
      createdAt: 'Just now',
      resolved: false,
    });
    setCommentInputPos(null);
    setNewCommentText('');
  };

  // Collect prototype reactions for drawing animated arrows
  const prototypeLinks: Array<{ fromNode: VectorNode; toNode: VectorNode }> = [];
  nodes.forEach((n) => {
    if (n.prototypeReaction?.targetNodeId) {
      const target = nodes.find((tn) => tn.id === n.prototypeReaction?.targetNodeId);
      if (target) {
        prototypeLinks.push({ fromNode: n, toNode: target });
      }
    }
  });

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      className={`relative flex-1 h-[calc(100vh-3rem)] overflow-hidden select-none bg-[#F3F4F6] ${
        activeTool === 'HAND' || isSpacePressed || isPanning ? 'cursor-grab active:cursor-grabbing' : 'cursor-crosshair'
      }`}
      style={{ touchAction: 'none' }}
    >
      {/* Canvas Infinite Matrix Grid */}
      {gridVisible && (
        <div
          className="absolute inset-0 pointer-events-none opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle, #9ca3af 1px, transparent 1px), radial-gradient(circle, #9ca3af 1px, transparent 1px)',
            backgroundSize: `${20 * zoom}px ${20 * zoom}px`,
            backgroundPosition: `${pan.x}px ${pan.y}px`,
          }}
        />
      )}

      {/* Canvas Viewport Transformer */}
      <div
        className="absolute top-0 left-0 origin-top-left w-full h-full"
        style={{
          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
        }}
      >
        {isSelectingMarquee && marqueeRect && (
          <div
            className="absolute border border-blue-500 bg-blue-500/15 pointer-events-none z-40"
            style={{ left: marqueeRect.x, top: marqueeRect.y, width: marqueeRect.width, height: marqueeRect.height }}
          />
        )}
        {/* Render Canvas Nodes */}
        {nodes.map((node) => (
          <NodeRenderer
            key={node.id}
            node={node}
            selectedNodeIds={selectedNodeIds}
            activeTool={isSpacePressed ? 'HAND' : activeTool}
            zoom={zoom}
            onSelectNode={onSelectNode}
            onPointerDownNode={handlePointerDownNode}
            onPointerDownResize={handlePointerDownResize}
            onUpdateNodeText={(id, text) => onUpdateNode(id, { textContent: text })}
            editingTextId={editingTextId}
            setEditingTextId={setEditingTextId}
          />
        ))}

        {/* Live Drawing Marquee Box */}
        {isDrawing && currentDrawRect && (
          <div
            className="absolute border-2 border-blue-500 bg-blue-500/20 rounded pointer-events-none z-40"
            style={{
              left: `${currentDrawRect.x}px`,
              top: `${currentDrawRect.y}px`,
              width: `${currentDrawRect.width}px`,
              height: `${currentDrawRect.height}px`,
            }}
          />
        )}

        {/* Prototype Connection Vector Arrows */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-30">
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="10"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#38bdf8" />
            </marker>
          </defs>
          {prototypeLinks.map((link, idx) => {
            const x1 = link.fromNode.x + link.fromNode.width;
            const y1 = link.fromNode.y + link.fromNode.height / 2;
            const x2 = link.toNode.x;
            const y2 = link.toNode.y + link.toNode.height / 2;

            const dx = Math.abs(x2 - x1) / 2;
            const pathData = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;

            return (
              <g key={idx}>
                <path
                  d={pathData}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                  markerEnd="url(#arrowhead)"
                  className="animate-pulse"
                />
              </g>
            );
          })}
        </svg>

        {/* Render Comment Pins */}
        {comments.map((comment) => (
          <div
            key={comment.id}
            data-canvas-overlay="true"
            style={{ left: `${comment.x}px`, top: `${comment.y}px` }}
            className="absolute z-50 transform -translate-x-1/2 -translate-y-1/2 group"
          >
            <div className="w-7 h-7 bg-purple-600 border-2 border-white rounded-full flex items-center justify-center text-white font-bold text-xs shadow-lg cursor-pointer">
              <MessageSquare className="w-3.5 h-3.5" />
            </div>

            {/* Comment Popover */}
            <div className="hidden group-hover:block absolute left-8 top-0 bg-white border border-gray-200 p-2.5 rounded-lg shadow-xl w-52 z-50 text-gray-800 text-xs">
              <div className="font-semibold text-purple-600 text-[11px]">{comment.author}</div>
              <div className="text-gray-700 my-1">{comment.text}</div>
              <div className="text-[9px] text-gray-400">{comment.createdAt}</div>
            </div>
          </div>
        ))}

        {/* Comment Input Modal at Click Pos */}
        {commentInputPos && (
          <div
            data-canvas-overlay="true"
            style={{ left: `${commentInputPos.x}px`, top: `${commentInputPos.y}px` }}
            className="absolute z-50 bg-white border border-purple-500/80 p-2 rounded-xl shadow-2xl w-60 text-gray-800 flex gap-2 items-center transform -translate-x-1/2 -translate-y-1/2"
          >
            <input
              type="text"
              placeholder="Leave a design comment..."
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendComment()}
              autoFocus
              className="bg-gray-50 border border-gray-200 text-xs px-2 py-1.5 rounded-md text-gray-800 outline-none w-full"
            />
            <button
              onClick={handleSendComment}
              className="bg-purple-600 hover:bg-purple-500 p-1.5 rounded-md text-white"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
