'use client';

import React, { useState } from 'react';
import {
  Layers,
  Box,
  FileText,
  Palette,
  Eye,
  EyeOff,
  Lock,
  Unlock,
  Trash2,
  Copy,
  FolderPlus,
  ChevronRight,
  ChevronDown,
  Plus,
  Frame as FrameIcon,
  Square,
  Circle,
  Type as TypeIcon,
  Image as ImageIcon,
  Component,
  Sparkles,
} from 'lucide-react';
import { VectorDocument, VectorNode } from '@/types/vectorlab';

interface LeftSidebarProps {
  document: VectorDocument;
  selectedNodeIds: string[];
  onSelectNode: (nodeId: string, isShiftPressed: boolean) => void;
  onUpdateNode: (nodeId: string, updates: Partial<VectorNode>) => void;
  onDeleteNode: (nodeId: string) => void;
  onDuplicateNode: (nodeId: string) => void;
  onAddPresetNode: (preset: VectorNode) => void;
  onChangePage: (pageId: string) => void;
  onAddPage: (pageName: string) => void;
}

const cloneNodeWithNewIds = (node: VectorNode): VectorNode => {
  const newId = `${node.type.toLowerCase()}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
  return {
    ...node,
    id: newId,
    children: node.children ? node.children.map(cloneNodeWithNewIds) : undefined,
  };
};

export const LeftSidebar: React.FC<LeftSidebarProps> = ({
  document,
  selectedNodeIds,
  onSelectNode,
  onUpdateNode,
  onDeleteNode,
  onDuplicateNode,
  onAddPresetNode,
  onChangePage,
  onAddPage,
}) => {
  const [activeTab, setActiveTab] = useState<'LAYERS' | 'ASSETS' | 'PAGES' | 'STYLES'>('LAYERS');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const [newPageName, setNewPageName] = useState('');
  const [addingPage, setAddingPage] = useState(false);

  const activePage =
    document.pages.find((p) => p.id === document.activePageId) || document.pages[0];

  const toggleExpand = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedNodes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Node Icon Helper
  const getNodeIcon = (type: string) => {
    switch (type) {
      case 'FRAME':
        return <FrameIcon className="w-3.5 h-3.5 text-blue-400" />;
      case 'RECTANGLE':
        return <Square className="w-3.5 h-3.5 text-emerald-400" />;
      case 'ELLIPSE':
        return <Circle className="w-3.5 h-3.5 text-purple-400" />;
      case 'TEXT':
        return <TypeIcon className="w-3.5 h-3.5 text-amber-400" />;
      case 'IMAGE':
        return <ImageIcon className="w-3.5 h-3.5 text-pink-400" />;
      case 'COMPONENT':
        return <Component className="w-3.5 h-3.5 text-violet-400" />;
      default:
        return <Square className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  // Recursive Tree Item Renderer
  const renderLayerTree = (node: VectorNode, depth = 0) => {
    const isSelected = selectedNodeIds.includes(node.id);
    const hasChildren = node.children && node.children.length > 0;
    const isExpanded = expandedNodes[node.id] ?? true;

    return (
      <div key={node.id} className="select-none">
        <div
          onClick={(e) => onSelectNode(node.id, e.shiftKey)}
          style={{ paddingLeft: `${depth * 14 + 12}px` }}
          className={`group flex items-center justify-between py-1.5 pr-2 text-xs cursor-pointer rounded-md transition-colors ${
            isSelected
              ? 'bg-blue-600/30 text-blue-200 border-l-2 border-blue-500 font-medium'
              : 'text-slate-300 hover:bg-[#2a2a2a]'
          }`}
        >
          <div className="flex items-center gap-1.5 truncate flex-1">
            {hasChildren ? (
              <button
                onClick={(e) => toggleExpand(node.id, e)}
                className="p-0.5 text-slate-400 hover:text-white"
              >
                {isExpanded ? (
                  <ChevronDown className="w-3 h-3" />
                ) : (
                  <ChevronRight className="w-3 h-3" />
                )}
              </button>
            ) : (
              <span className="w-4" />
            )}
            {getNodeIcon(node.type)}
            <span className="truncate">{node.name}</span>
          </div>

          {/* Layer Hover Actions */}
          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUpdateNode(node.id, { visible: !node.visible });
              }}
              className="p-0.5 hover:text-white text-slate-400"
              title={node.visible ? 'Hide Layer' : 'Show Layer'}
            >
              {node.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 text-red-400" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUpdateNode(node.id, { locked: !node.locked });
              }}
              className="p-0.5 hover:text-white text-slate-400"
              title={node.locked ? 'Unlock Layer' : 'Lock Layer'}
            >
              {node.locked ? <Lock className="w-3 h-3 text-amber-400" /> : <Unlock className="w-3 h-3" />}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDuplicateNode(node.id);
              }}
              className="p-0.5 hover:text-white text-slate-400"
              title="Duplicate Layer"
            >
              <Copy className="w-3 h-3" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDeleteNode(node.id);
              }}
              className="p-0.5 hover:text-red-400 text-slate-400"
              title="Delete Layer"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>

        {/* Children */}
        {hasChildren && isExpanded && (
          <div className="flex flex-col">
            {node.children!.map((child) => renderLayerTree(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  // UI Kit Presets
  const assetPresets: Array<{ name: string; category: string; node: VectorNode }> = [
    {
      name: 'Primary Button',
      category: 'Buttons',
      node: {
        id: 'btn-primary-preset',
        name: 'Primary Button',
        type: 'FRAME',
        x: 100,
        y: 100,
        width: 140,
        height: 42,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fill: '#3b82f6',
        cornerRadius: 10,
        layoutMode: 'HORIZONTAL',
        primaryAxisAlignItems: 'CENTER',
        counterAxisAlignItems: 'CENTER',
        children: [
          {
            id: 'btn-txt-preset',
            name: 'Button Text',
            type: 'TEXT',
            x: 0,
            y: 0,
            width: 100,
            height: 18,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            fill: 'transparent',
            textContent: 'Get Started',
            fontSize: 14,
            fontWeight: 600,
            color: '#ffffff',
            fontFamily: 'Inter',
            textAlign: 'center',
          },
        ],
      },
    },
    {
      name: 'Input Field',
      category: 'Forms',
      node: {
        id: 'input-field-preset',
        name: 'Input Field',
        type: 'FRAME',
        x: 100,
        y: 160,
        width: 260,
        height: 44,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fill: '#ffffff',
        stroke: '#e2e8f0',
        strokeWidth: 1,
        cornerRadius: 8,
        layoutMode: 'HORIZONTAL',
        counterAxisAlignItems: 'CENTER',
        paddingLeft: 12,
        paddingRight: 12,
        children: [
          {
            id: 'input-ph-preset',
            name: 'Placeholder',
            type: 'TEXT',
            x: 0,
            y: 0,
            width: 200,
            height: 18,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            fill: 'transparent',
            textContent: 'Enter your email address...',
            fontSize: 13,
            fontWeight: 400,
            color: '#94a3b8',
            fontFamily: 'Inter',
          },
        ],
      },
    },
    {
      name: 'Badge Tag',
      category: 'Badges',
      node: {
        id: 'badge-preset',
        name: 'Badge Tag',
        type: 'FRAME',
        x: 100,
        y: 220,
        width: 80,
        height: 24,
        rotation: 0,
        opacity: 1,
        visible: true,
        locked: false,
        fill: 'rgba(59, 130, 246, 0.15)',
        stroke: '#3b82f6',
        strokeWidth: 1,
        cornerRadius: 12,
        layoutMode: 'HORIZONTAL',
        primaryAxisAlignItems: 'CENTER',
        counterAxisAlignItems: 'CENTER',
        children: [
          {
            id: 'badge-txt-preset',
            name: 'Badge Text',
            type: 'TEXT',
            x: 0,
            y: 0,
            width: 60,
            height: 14,
            rotation: 0,
            opacity: 1,
            visible: true,
            locked: false,
            fill: 'transparent',
            textContent: 'NEW FEATURE',
            fontSize: 10,
            fontWeight: 700,
            color: '#2563eb',
            fontFamily: 'Inter',
          },
        ],
      },
    },
  ];

  return (
    <aside className="w-64 bg-[#1e1e1e] border-r border-[#2c2c2c] flex flex-col h-[calc(100vh-3rem)] select-none shrink-0 z-20">
      {/* Navigation Tabs Header */}
      <div className="flex items-center border-b border-[#2c2c2c] bg-[#181818]">
        <button
          onClick={() => setActiveTab('LAYERS')}
          className={`flex-1 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'LAYERS'
              ? 'text-blue-400 border-b-2 border-blue-500 bg-[#1e1e1e]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Layers</span>
        </button>
        <button
          onClick={() => setActiveTab('ASSETS')}
          className={`flex-1 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'ASSETS'
              ? 'text-blue-400 border-b-2 border-blue-500 bg-[#1e1e1e]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          <span>UI Kit</span>
        </button>
        <button
          onClick={() => setActiveTab('PAGES')}
          className={`flex-1 py-2.5 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors ${
            activeTab === 'PAGES'
              ? 'text-blue-400 border-b-2 border-blue-500 bg-[#1e1e1e]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Pages</span>
        </button>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-2">
        {activeTab === 'LAYERS' && (
          <div className="flex flex-col gap-1">
            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-2 py-1 flex items-center justify-between">
              <span>{activePage.name} Layers</span>
              <span className="text-[10px] text-slate-500">
                {activePage.children.length} elements
              </span>
            </div>
            {activePage.children.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-500">
                No elements on page. Use tools or AI Make to generate UI.
              </div>
            ) : (
              activePage.children.map((node) => renderLayerTree(node))
            )}
          </div>
        )}

        {activeTab === 'ASSETS' && (
          <div className="flex flex-col gap-3 p-1">
            <div className="text-xs font-semibold text-slate-300">VectorLab Design System Kit</div>
            <p className="text-[11px] text-slate-400">
              Drag component to canvas or click to insert.
            </p>

            {assetPresets.map((asset, idx) => (
              <div
                key={idx}
                draggable
                onDragStart={(e) => {
                  e.dataTransfer.setData('application/vectorlab-preset', JSON.stringify(asset.node));
                }}
                onClick={() => onAddPresetNode(cloneNodeWithNewIds(asset.node))}
                className="bg-[#222222] hover:bg-[#2a2a2a] border border-[#333333] hover:border-blue-500 p-3 rounded-lg cursor-grab active:cursor-grabbing transition-all flex items-center justify-between group"
              >
                <div>
                  <div className="text-xs font-medium text-slate-200 group-hover:text-blue-400">
                    {asset.name}
                  </div>
                  <div className="text-[10px] text-slate-400">{asset.category}</div>
                </div>
                <Plus className="w-4 h-4 text-slate-400 group-hover:text-blue-400" />
              </div>
            ))}
          </div>
        )}

        {activeTab === 'PAGES' && (
          <div className="flex flex-col gap-2 p-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1">
              <span>Document Pages</span>
              <button
                onClick={() => setAddingPage(true)}
                className="p-1 hover:bg-[#2a2a2a] rounded text-blue-400"
                title="Add New Canvas Page"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            {addingPage && (
              <div className="flex items-center gap-1 bg-[#2a2a2a] p-1.5 rounded border border-blue-500">
                <input
                  type="text"
                  placeholder="Page Name..."
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newPageName.trim()) {
                      onAddPage(newPageName.trim());
                      setNewPageName('');
                      setAddingPage(false);
                    }
                  }}
                  autoFocus
                  className="bg-transparent text-xs text-white outline-none w-full"
                />
              </div>
            )}

            {document.pages.map((p) => {
              const isActive = p.id === document.activePageId;
              return (
                <div
                  key={p.id}
                  onClick={() => onChangePage(p.id)}
                  className={`flex items-center justify-between p-2 rounded-md text-xs cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-blue-600/30 text-blue-200 font-medium border border-blue-500/50'
                      : 'text-slate-300 hover:bg-[#2a2a2a]'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-3.5 h-3.5" />
                    <span>{p.name}</span>
                  </div>
                  <span className="text-[10px] text-slate-500">{p.children.length}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
};
