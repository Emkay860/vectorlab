'use client';

import React, { useState } from 'react';
import {
  Sparkles,
  Play,
  Download,
  Share2,
  ZoomIn,
  ZoomOut,
  ChevronDown,
  Layers,
  FileCode,
  Undo2,
  Redo2,
  CheckCircle2,
  Loader2,
  AlertCircle,
  Grid,
} from 'lucide-react';
import { VectorDocument } from '@/types/vectorlab';

interface TopNavbarProps {
  document: VectorDocument;
  saveStatus: 'saved' | 'saving' | 'error';
  onUpdateDocumentName: (name: string) => void;
  zoom: number;
  setZoom: React.Dispatch<React.SetStateAction<number>>;
  onOpenMakeAI: () => void;
  onOpenPrototype: () => void;
  onOpenExport: () => void;
  onUndo: () => void;
  onRedo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  gridVisible: boolean;
  setGridVisible: React.Dispatch<React.SetStateAction<boolean>>;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  document,
  saveStatus,
  onUpdateDocumentName,
  zoom,
  setZoom,
  onOpenMakeAI,
  onOpenPrototype,
  onOpenExport,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  gridVisible,
  setGridVisible,
}) => {
  const [isEditingName, setIsEditingName] = useState(false);
  const [docName, setDocName] = useState(document.name);

  const handleNameBlur = () => {
    setIsEditingName(false);
    if (docName.trim()) {
      onUpdateDocumentName(docName.trim());
    }
  };

  return (
    <header className="h-12 bg-[#1e1e1e] border-b border-[#2c2c2c] text-white px-3 flex items-center justify-between select-none z-30 shrink-0">
      {/* Left Section: Logo & File Info */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 bg-slate-800/80 hover:bg-slate-800 text-xs px-2.5 py-1 rounded-md border border-slate-700/60 cursor-pointer">
          <div className="grid grid-cols-2 gap-0.5 w-4 h-4">
            <span className="bg-red-500 rounded-tl-sm" />
            <span className="bg-purple-500 rounded-tr-sm" />
            <span className="bg-blue-500 rounded-bl-sm" />
            <span className="bg-green-500 rounded-br-sm" />
          </div>
          <span className="font-semibold tracking-wide text-slate-200">VectorLab</span>
        </div>

        {/* Document Title Editor */}
        <div className="flex items-center gap-2">
          {isEditingName ? (
            <input
              type="text"
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              onBlur={handleNameBlur}
              onKeyDown={(e) => e.key === 'Enter' && handleNameBlur()}
              autoFocus
              className="bg-[#2a2a2a] text-white text-xs px-2 py-0.5 rounded border border-blue-500 outline-none w-44"
            />
          ) : (
            <button
              onClick={() => setIsEditingName(true)}
              className="text-xs font-medium text-slate-200 hover:bg-[#2c2c2c] px-2 py-1 rounded transition-colors"
            >
              {document.name}
            </button>
          )}

          <span
            role="status"
            title={saveStatus === 'error' ? 'Autosave failed. Export the document as JSON to keep a backup.' : undefined}
            className={`text-[10px] px-1.5 py-0.5 rounded flex items-center gap-1 border ${
              saveStatus === 'error'
                ? 'text-rose-300 bg-rose-950/60 border-rose-800/50'
                : saveStatus === 'saving'
                ? 'text-amber-300 bg-amber-950/50 border-amber-800/50'
                : 'text-emerald-400 bg-emerald-950/60 border-emerald-800/50'
            }`}
          >
            {saveStatus === 'error' ? <AlertCircle className="w-2.5 h-2.5" /> :
              saveStatus === 'saving' ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> :
              <CheckCircle2 className="w-2.5 h-2.5" />}
            {saveStatus === 'error' ? 'Save failed' : saveStatus === 'saving' ? 'Saving…' : 'Saved'}
          </span>
        </div>

        <div className="h-4 w-px bg-slate-700 mx-1" />

        {/* Undo / Redo */}
        <div className="flex items-center gap-1">
          <button
            onClick={onUndo}
            disabled={!canUndo}
            className="p-1 rounded hover:bg-[#2c2c2c] disabled:opacity-30 disabled:hover:bg-transparent text-slate-300"
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onRedo}
            disabled={!canRedo}
            className="p-1 rounded hover:bg-[#2c2c2c] disabled:opacity-30 disabled:hover:bg-transparent text-slate-300"
            title="Redo (Ctrl+Y)"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Middle Section: VectorLab Make AI Primary Trigger */}
      <div className="flex items-center gap-2">
        <button
          onClick={onOpenMakeAI}
          className="flex items-center gap-2 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold px-3.5 py-1.5 rounded-md shadow-md shadow-purple-900/40 border border-purple-400/30 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
          <span>VectorLab Make AI</span>
          <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded text-purple-100">
            Prompt to UI
          </span>
        </button>
      </div>

      {/* Right Section: Zoom, Prototype, Export & Settings */}
      <div className="flex items-center gap-2">
        {/* Toggle Canvas Grid */}
        <button
          onClick={() => setGridVisible(!gridVisible)}
          className={`p-1.5 rounded text-xs flex items-center gap-1 border transition-colors ${
            gridVisible
              ? 'bg-blue-900/40 border-blue-600 text-blue-300'
              : 'bg-[#2a2a2a] border-[#383838] text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle Grid (Ctrl+')"
        >
          <Grid className="w-3.5 h-3.5" />
        </button>

        {/* Zoom Selector */}
        <div className="flex items-center bg-[#2a2a2a] border border-[#383838] rounded-md text-xs text-slate-300 px-1.5 py-1 gap-1">
          <button
            onClick={() => setZoom((z) => Math.max(0.1, z - 0.1))}
            className="p-0.5 hover:bg-[#383838] rounded"
          >
            <ZoomOut className="w-3 h-3" />
          </button>
          <span className="w-10 text-center font-mono text-[11px]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(5, z + 0.1))}
            className="p-0.5 hover:bg-[#383838] rounded"
          >
            <ZoomIn className="w-3 h-3" />
          </button>
        </div>

        {/* Prototype Present Button */}
        <button
          onClick={onOpenPrototype}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-3 py-1.5 rounded-md shadow transition-colors"
          title="Preview Interactive Prototype"
        >
          <Play className="w-3.5 h-3.5 fill-white" />
          <span>Present</span>
        </button>

        {/* Code / Image Export Button */}
        <button
          onClick={onOpenExport}
          className="flex items-center gap-1.5 bg-[#2c2c2c] hover:bg-[#383838] border border-slate-700 text-slate-200 text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
          title="Export PNG / SVG / React Code"
        >
          <Download className="w-3.5 h-3.5 text-slate-300" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
