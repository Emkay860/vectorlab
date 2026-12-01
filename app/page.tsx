'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { VectorDocument, VectorNode, ToolType, CommentPin } from '@/types/vectorlab';
import { INITIAL_DOCUMENT } from '@/lib/default-document';
import { TopNavbar } from '@/components/toolbar/TopNavbar';
import { ToolSelector } from '@/components/toolbar/ToolSelector';
import { LeftSidebar } from '@/components/sidebar/LeftSidebar';
import { RightInspector } from '@/components/inspector/RightInspector';
import { DesignCanvas } from '@/components/canvas/DesignCanvas';
import { VectorMakeModal } from '@/components/ai/VectorMakeModal';
import { PrototypeModal } from '@/components/prototype/PrototypeModal';
import { ExportModal } from '@/components/modals/ExportModal';

export default function VectorLabPage() {
  // VectorLab Document State
  const [doc, setDoc] = useState<VectorDocument>(INITIAL_DOCUMENT);
  const [history, setHistory] = useState<VectorDocument[]>([INITIAL_DOCUMENT]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);

  // Canvas UI State
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const [activeTool, setActiveTool] = useState<ToolType>('SELECT');
  const [zoom, setZoom] = useState<number>(1);
  const [gridVisible, setGridVisible] = useState<boolean>(true);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [comments, setComments] = useState<CommentPin[]>([]);

  // Modals State
  const [isMakeAIOpen, setIsMakeAIOpen] = useState<boolean>(false);
  const [isPrototypeOpen, setIsPrototypeOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  // Active page
  const activePage =
    doc.pages.find((p) => p.id === doc.activePageId) || doc.pages[0];

  // Commit changes to history stack for Undo/Redo
  const commitDocState = (newDoc: VectorDocument) => {
    const updatedHistory = history.slice(0, historyIdx + 1);
    updatedHistory.push(newDoc);
    setHistory(updatedHistory);
    setHistoryIdx(updatedHistory.length - 1);
    setDoc(newDoc);
  };

  const handleUndo = () => {
    if (historyIdx > 0) {
      setHistoryIdx(historyIdx - 1);
      setDoc(history[historyIdx - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIdx < history.length - 1) {
      setHistoryIdx(historyIdx + 1);
      setDoc(history[historyIdx + 1]);
    }
  };

  // Node Selection Handlers
  const handleSelectNode = (nodeId: string, isShiftPressed: boolean) => {
    if (isShiftPressed) {
      setSelectedNodeIds((prev) =>
        prev.includes(nodeId) ? prev.filter((id) => id !== nodeId) : [...prev, nodeId]
      );
    } else {
      setSelectedNodeIds([nodeId]);
    }
  };

  const handleClearSelection = () => {
    setSelectedNodeIds([]);
  };

  // Helper function to update node in nested tree
  const updateNodeInTree = (nodes: VectorNode[], nodeId: string, updates: Partial<VectorNode>): VectorNode[] => {
    return nodes.map((node) => {
      if (node.id === nodeId) {
        return { ...node, ...updates };
      }
      if (node.children) {
        return {
          ...node,
          children: updateNodeInTree(node.children, nodeId, updates),
        };
      }
      return node;
    });
  };

  const handleUpdateNode = (nodeId: string, updates: Partial<VectorNode>) => {
    const updatedChildren = updateNodeInTree(activePage.children, nodeId, updates);
    const newPages = doc.pages.map((p) =>
      p.id === activePage.id ? { ...p, children: updatedChildren } : p
    );
    commitDocState({ ...doc, pages: newPages, updatedAt: new Date().toISOString() });
  };

  // Add new Node
  const handleAddNode = (newNode: VectorNode) => {
    const updatedChildren = [...activePage.children, newNode];
    const newPages = doc.pages.map((p) =>
      p.id === activePage.id ? { ...p, children: updatedChildren } : p
    );
    commitDocState({ ...doc, pages: newPages, updatedAt: new Date().toISOString() });
    setSelectedNodeIds([newNode.id]);
    setActiveTool('SELECT');
  };

  // Delete Node recursively
  const deleteNodeFromTree = (nodes: VectorNode[], nodeId: string): VectorNode[] => {
    return nodes
      .filter((n) => n.id !== nodeId)
      .map((n) => ({
        ...n,
        children: n.children ? deleteNodeFromTree(n.children, nodeId) : undefined,
      }));
  };

  const handleDeleteNode = (nodeId: string) => {
    const updatedChildren = deleteNodeFromTree(activePage.children, nodeId);
    const newPages = doc.pages.map((p) =>
      p.id === activePage.id ? { ...p, children: updatedChildren } : p
    );
    commitDocState({ ...doc, pages: newPages, updatedAt: new Date().toISOString() });
    setSelectedNodeIds((prev) => prev.filter((id) => id !== nodeId));
  };

  // Duplicate Node
  const handleDuplicateNode = (nodeId: string) => {
    const findAndDuplicate = (nodes: VectorNode[]): VectorNode[] => {
      const result: VectorNode[] = [];
      nodes.forEach((n) => {
        result.push(n);
        if (n.id === nodeId) {
          const clone: VectorNode = JSON.parse(JSON.stringify(n));
          clone.id = `${n.type.toLowerCase()}-${Date.now()}`;
          clone.name = `${n.name} Copy`;
          clone.x = n.x + 20;
          clone.y = n.y + 20;
          result.push(clone);
        } else if (n.children) {
          n.children = findAndDuplicate(n.children);
        }
      });
      return result;
    };

    const updatedChildren = findAndDuplicate(activePage.children);
    const newPages = doc.pages.map((p) =>
      p.id === activePage.id ? { ...p, children: updatedChildren } : p
    );
    commitDocState({ ...doc, pages: newPages, updatedAt: new Date().toISOString() });
  };

  // Align selected nodes
  const handleAlignNodes = (alignment: 'LEFT' | 'CENTER' | 'RIGHT' | 'TOP' | 'MIDDLE' | 'BOTTOM') => {
    if (selectedNodeIds.length === 0) return;

    const selectedNodesList = activePage.children.filter((n) => selectedNodeIds.includes(n.id));
    if (selectedNodesList.length === 0) return;

    let targetValue = 0;

    if (alignment === 'LEFT') {
      targetValue = Math.min(...selectedNodesList.map((n) => n.x));
      selectedNodesList.forEach((n) => handleUpdateNode(n.id, { x: targetValue }));
    } else if (alignment === 'TOP') {
      targetValue = Math.min(...selectedNodesList.map((n) => n.y));
      selectedNodesList.forEach((n) => handleUpdateNode(n.id, { y: targetValue }));
    } else if (alignment === 'RIGHT') {
      targetValue = Math.max(...selectedNodesList.map((n) => n.x + n.width));
      selectedNodesList.forEach((n) => handleUpdateNode(n.id, { x: targetValue - n.width }));
    } else if (alignment === 'BOTTOM') {
      targetValue = Math.max(...selectedNodesList.map((n) => n.y + n.height));
      selectedNodesList.forEach((n) => handleUpdateNode(n.id, { y: targetValue - n.height }));
    }
  };

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        selectedNodeIds.forEach((id) => handleDeleteNode(id));
      }

      if (e.key.toLowerCase() === 'v') setActiveTool('SELECT');
      if (e.key.toLowerCase() === 'f') setActiveTool('FRAME');
      if (e.key.toLowerCase() === 'r') setActiveTool('RECTANGLE');
      if (e.key.toLowerCase() === 't') setActiveTool('TEXT');
      if (e.key.toLowerCase() === 'h') setActiveTool('HAND');
      if (e.key.toLowerCase() === 'c') setActiveTool('COMMENT');
      if (e.key.toLowerCase() === 'p') setActiveTool('PROTOTYPE');
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedNodeIds, historyIdx, history]);

  // Selected Nodes List
  const selectedNodes = activePage.children.filter((n) => selectedNodeIds.includes(n.id));
  const allFrames = activePage.children.filter((n) => n.type === 'FRAME');

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#121212] font-sans antialiased">
      {/* Top Navigation Bar */}
      <TopNavbar
        document={doc}
        onUpdateDocumentName={(name) => commitDocState({ ...doc, name })}
        zoom={zoom}
        setZoom={setZoom}
        onOpenMakeAI={() => setIsMakeAIOpen(true)}
        onOpenPrototype={() => setIsPrototypeOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        canUndo={historyIdx > 0}
        canRedo={historyIdx < history.length - 1}
        gridVisible={gridVisible}
        setGridVisible={setGridVisible}
      />

      {/* Main Studio Area */}
      <div className="flex flex-1 relative overflow-hidden">
        {/* Left Sidebar */}
        <LeftSidebar
          document={doc}
          selectedNodeIds={selectedNodeIds}
          onSelectNode={handleSelectNode}
          onUpdateNode={handleUpdateNode}
          onDeleteNode={handleDeleteNode}
          onDuplicateNode={handleDuplicateNode}
          onAddPresetNode={handleAddNode}
          onChangePage={(pageId) => setDoc({ ...doc, activePageId: pageId })}
          onAddPage={(pageName) => {
            const newPage = { id: `page-${Date.now()}`, name: pageName, children: [] };
            commitDocState({ ...doc, pages: [...doc.pages, newPage], activePageId: newPage.id });
          }}
        />

        {/* Center Infinite Design Canvas */}
        <div className="relative flex-1 flex flex-col overflow-hidden">
          {/* Floating Tool Selector Bar */}
          <ToolSelector
            activeTool={activeTool}
            setActiveTool={setActiveTool}
            onOpenMakeAI={() => setIsMakeAIOpen(true)}
          />

          <DesignCanvas
            nodes={activePage.children}
            selectedNodeIds={selectedNodeIds}
            activeTool={activeTool}
            zoom={zoom}
            setZoom={setZoom}
            onSelectNode={handleSelectNode}
            onClearSelection={handleClearSelection}
            onUpdateNode={handleUpdateNode}
            onAddNode={handleAddNode}
            editingTextId={editingTextId}
            setEditingTextId={setEditingTextId}
            comments={comments}
            onAddComment={(c) => setComments((prev) => [...prev, c])}
            gridVisible={gridVisible}
          />
        </div>

        {/* Right Inspector Panel */}
        <RightInspector
          document={doc}
          selectedNodes={selectedNodes}
          onUpdateNode={handleUpdateNode}
          onAlignNodes={handleAlignNodes}
          allFrames={allFrames}
        />
      </div>

      {/* VectorLab Make AI UI Generator Dialog */}
      <VectorMakeModal
        isOpen={isMakeAIOpen}
        onClose={() => setIsMakeAIOpen(false)}
        onGenerateSuccess={(node) => handleAddNode(node)}
        selectedNode={selectedNodes[0] || null}
      />

      {/* Interactive Prototype Presenter Modal */}
      <PrototypeModal
        isOpen={isPrototypeOpen}
        onClose={() => setIsPrototypeOpen(false)}
        frames={allFrames}
        initialFrameId={selectedNodes[0]?.id || allFrames[0]?.id}
      />

      {/* Code & Asset Export Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        document={doc}
        selectedNode={selectedNodes[0] || null}
      />
    </div>
  );
}
