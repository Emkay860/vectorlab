'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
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

const findNodesByIds = (nodes: VectorNode[], ids: string[]): VectorNode[] =>
  nodes.flatMap((node) => [
    ...(ids.includes(node.id) ? [node] : []),
    ...(node.children ? findNodesByIds(node.children, ids) : []),
  ]);

export default function VectorLabPage() {
  // VectorLab Document State
  const [doc, setDoc] = useState<VectorDocument>(INITIAL_DOCUMENT);
  const docRef = useRef(doc);
  const [history, setHistory] = useState<VectorDocument[]>([INITIAL_DOCUMENT]);
  const [historyIdx, setHistoryIdx] = useState<number>(0);

  // Canvas UI State
  const [selectedNodeIds, setSelectedNodeIds] = useState<string[]>([]);
  const [activeTool, setActiveTool] = useState<ToolType>('SELECT');
  const [zoom, setZoom] = useState<number>(1);
  const [gridVisible, setGridVisible] = useState<boolean>(true);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);
  const [comments, setComments] = useState<CommentPin[]>([]);
  const [documentReady, setDocumentReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

  // Restore the last working document before enabling autosave.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      try {
        const saved = window.localStorage.getItem('vectorlab-document-v1');
        if (saved) {
          const parsed = JSON.parse(saved) as VectorDocument;
          if (parsed && Array.isArray(parsed.pages) && parsed.pages.length > 0 &&
              parsed.pages.some((page) => page.id === parsed.activePageId)) {
            setDoc(parsed);
            docRef.current = parsed;
            setHistory([parsed]);
            setHistoryIdx(0);
          }
        }
      } catch (error) {
        console.warn('Could not restore the saved VectorLab document.', error);
      } finally {
        setDocumentReady(true);
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!documentReady) return;
    const timeout = window.setTimeout(() => {
      try {
        window.localStorage.setItem('vectorlab-document-v1', JSON.stringify(doc));
        setSaveStatus('saved');
      } catch (error) {
        console.warn('Could not autosave the VectorLab document in this browser.', error);
        setSaveStatus('error');
      }
    }, 200);
    return () => window.clearTimeout(timeout);
  }, [doc, documentReady]);

  // Modals State
  const [isMakeAIOpen, setIsMakeAIOpen] = useState<boolean>(false);
  const [isPrototypeOpen, setIsPrototypeOpen] = useState<boolean>(false);
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);

  // Active page
  const activePage =
    doc.pages.find((p) => p.id === doc.activePageId) || doc.pages[0];

  // Commit changes to history stack for Undo/Redo
  const commitDocState = useCallback((newDoc: VectorDocument) => {
    const updatedHistory = history.slice(0, historyIdx + 1);
    updatedHistory.push(newDoc);
    setHistory(updatedHistory);
    setHistoryIdx(updatedHistory.length - 1);
    docRef.current = newDoc;
    setSaveStatus('saving');
    setDoc(newDoc);
  }, [history, historyIdx]);

  const handleUndo = useCallback(() => {
    if (historyIdx > 0) {
      setHistoryIdx(historyIdx - 1);
      docRef.current = history[historyIdx - 1];
      setSaveStatus('saving');
      setDoc(history[historyIdx - 1]);
    }
  }, [historyIdx, history]);

  const handleRedo = useCallback(() => {
    if (historyIdx < history.length - 1) {
      setHistoryIdx(historyIdx + 1);
      docRef.current = history[historyIdx + 1];
      setSaveStatus('saving');
      setDoc(history[historyIdx + 1]);
    }
  }, [historyIdx, history]);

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

  const handlePreviewUpdateNode = (nodeId: string, updates: Partial<VectorNode>) => {
    const current = docRef.current;
    const page = current.pages.find((item) => item.id === activePage.id);
    if (!page) return;
    const updatedChildren = updateNodeInTree(page.children, nodeId, updates);
    const nextDoc = {
      ...current,
      pages: current.pages.map((item) => item.id === page.id ? { ...item, children: updatedChildren } : item),
      updatedAt: new Date().toISOString(),
    };
    docRef.current = nextDoc;
    setSaveStatus('saving');
    setDoc(nextDoc);
  };

  const handlePreviewMoveNodes = (updates: Record<string, Partial<VectorNode>>) => {
    const current = docRef.current;
    const page = current.pages.find((item) => item.id === activePage.id);
    if (!page) return;
    const updatedChildren = Object.entries(updates).reduce(
      (children, [nodeId, position]) => updateNodeInTree(children, nodeId, position),
      page.children
    );
    const nextDoc = {
      ...current,
      pages: current.pages.map((item) => item.id === page.id ? { ...item, children: updatedChildren } : item),
      updatedAt: new Date().toISOString(),
    };
    docRef.current = nextDoc;
    setSaveStatus('saving');
    setDoc(nextDoc);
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

  const handleDeleteSelection = useCallback(() => {
    if (selectedNodeIds.length === 0) return;
    const selectedIds = new Set(selectedNodeIds);
    const removeSelectedNodes = (nodes: VectorNode[]): VectorNode[] =>
      nodes.filter((node) => !selectedIds.has(node.id)).map((node) => ({
        ...node,
        children: node.children ? removeSelectedNodes(node.children) : undefined,
      }));
    const pages = doc.pages.map((page) => page.id === activePage.id
      ? { ...page, children: removeSelectedNodes(page.children) }
      : page
    );
    commitDocState({ ...doc, pages, updatedAt: new Date().toISOString() });
    setSelectedNodeIds([]);
  }, [selectedNodeIds, doc, activePage.id, commitDocState]);

  // Duplicate Node
  const handleDuplicateNode = (nodeId: string) => {
    const findAndDuplicate = (nodes: VectorNode[]): VectorNode[] => {
      return nodes.flatMap((node) => {
        const updated = node.children ? { ...node, children: findAndDuplicate(node.children) } : node;
        if (node.id !== nodeId) return [updated];
        const cloneNode = (item: VectorNode): VectorNode => ({
          ...item,
          id: `${item.type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          children: item.children?.map(cloneNode),
        });
        const clone = cloneNode(node);
        clone.name = `${node.name} Copy`;
        clone.x = node.x + 20;
        clone.y = node.y + 20;
        return [updated, clone];
      });
    };

    const updatedChildren = findAndDuplicate(activePage.children);
    const original = activePage.children.find((node) => node.id === nodeId);
    const duplicate = updatedChildren.find((node) => node.name === `${original?.name} Copy` && node.x === (original?.x ?? 0) + 20 && node.y === (original?.y ?? 0) + 20);
    const newPages = doc.pages.map((p) =>
      p.id === activePage.id ? { ...p, children: updatedChildren } : p
    );
    commitDocState({ ...doc, pages: newPages, updatedAt: new Date().toISOString() });
    if (duplicate) setSelectedNodeIds([duplicate.id]);
  };

  // Align selected nodes
  const handleAlignNodes = (alignment: 'LEFT' | 'CENTER' | 'RIGHT' | 'TOP' | 'MIDDLE' | 'BOTTOM') => {
    if (selectedNodeIds.length === 0) return;

    const selectedNodesList = findNodesByIds(activePage.children, selectedNodeIds);
    if (selectedNodesList.length === 0) return;

    let targetValue = 0;

    let updatesById: Record<string, Partial<VectorNode>> = {};
    if (alignment === 'LEFT') {
      targetValue = Math.min(...selectedNodesList.map((n) => n.x));
      updatesById = Object.fromEntries(selectedNodesList.map((n) => [n.id, { x: targetValue }]));
    } else if (alignment === 'CENTER') {
      const center = (Math.min(...selectedNodesList.map((n) => n.x)) + Math.max(...selectedNodesList.map((n) => n.x + n.width))) / 2;
      updatesById = Object.fromEntries(selectedNodesList.map((n) => [n.id, { x: center - n.width / 2 }]));
    } else if (alignment === 'TOP') {
      targetValue = Math.min(...selectedNodesList.map((n) => n.y));
      updatesById = Object.fromEntries(selectedNodesList.map((n) => [n.id, { y: targetValue }]));
    } else if (alignment === 'RIGHT') {
      targetValue = Math.max(...selectedNodesList.map((n) => n.x + n.width));
      updatesById = Object.fromEntries(selectedNodesList.map((n) => [n.id, { x: targetValue - n.width }]));
    } else if (alignment === 'BOTTOM') {
      targetValue = Math.max(...selectedNodesList.map((n) => n.y + n.height));
      updatesById = Object.fromEntries(selectedNodesList.map((n) => [n.id, { y: targetValue - n.height }]));
    } else if (alignment === 'MIDDLE') {
      const middle = (Math.min(...selectedNodesList.map((n) => n.y)) + Math.max(...selectedNodesList.map((n) => n.y + n.height))) / 2;
      updatesById = Object.fromEntries(selectedNodesList.map((n) => [n.id, { y: middle - n.height / 2 }]));
    }
    if (!Object.keys(updatesById).length) return;
    const updatedChildren = Object.entries(updatesById).reduce(
      (children, [nodeId, updates]) => updateNodeInTree(children, nodeId, updates),
      activePage.children
    );
    const pages = doc.pages.map((page) => page.id === activePage.id ? { ...page, children: updatedChildren } : page);
    commitDocState({ ...doc, pages, updatedAt: new Date().toISOString() });
  };

  const handleImportDocument = (imported: VectorDocument) => {
    commitDocState({ ...imported, updatedAt: new Date().toISOString() });
    setSelectedNodeIds([]);
  };

  // Keyboard Shortcuts Handler
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeElement = document.activeElement;
      if (
        isMakeAIOpen || isPrototypeOpen || isExportOpen ||
        activeElement?.closest('input, textarea, select, [contenteditable="true"], [role="textbox"]')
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
        if (selectedNodeIds.length > 0) {
          e.preventDefault();
          handleDeleteSelection();
        }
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
  }, [
    selectedNodeIds,
    historyIdx,
    history,
    isMakeAIOpen,
    isPrototypeOpen,
    isExportOpen,
    handleDeleteSelection,
    handleUndo,
    handleRedo,
  ]);

  // Selected Nodes List
  const selectedNodes = findNodesByIds(activePage.children, selectedNodeIds);
  const allFrames = activePage.children.filter((n) => n.type === 'FRAME');

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#121212] font-sans antialiased">
      {/* Top Navigation Bar */}
      <TopNavbar
        key={`${doc.id}-${doc.name}`}
        document={doc}
        saveStatus={saveStatus}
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
          onChangePage={(pageId) => {
            const nextDoc = { ...docRef.current, activePageId: pageId };
            docRef.current = nextDoc;
            setSaveStatus('saving');
            setDoc(nextDoc);
          }}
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
            onSelectNodes={setSelectedNodeIds}
            onClearSelection={handleClearSelection}
            onUpdateNode={handleUpdateNode}
            onMoveNodes={handlePreviewMoveNodes}
            onPreviewUpdateNode={handlePreviewUpdateNode}
            onCommitGeometry={() => commitDocState(docRef.current)}
            onAddNode={handleAddNode}
            editingTextId={editingTextId}
            setEditingTextId={setEditingTextId}
            comments={comments}
            onAddComment={(c) => setComments((prev) => [...prev, c])}
            gridVisible={gridVisible}
            keyboardShortcutsEnabled={!isMakeAIOpen && !isPrototypeOpen && !isExportOpen}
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
        onImportDocument={handleImportDocument}
      />
    </div>
  );
}
