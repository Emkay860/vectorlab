'use client';

import React, { useState } from 'react';
import { X, Download, Copy, Check, FileCode, Image as ImageIcon, FileText } from 'lucide-react';
import { VectorNode, VectorDocument } from '@/types/vectorlab';
import { nodeToSVG, nodeToTailwindReact } from '@/lib/code-generator';
import { toPng } from 'html-to-image';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: VectorDocument;
  selectedNode: VectorNode | null;
  onImportDocument: (document: VectorDocument) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  document,
  selectedNode,
  onImportDocument,
}) => {
  const [copied, setCopied] = useState(false);
  const [exportError, setExportError] = useState('');

  if (!isOpen) return null;

  const targetNode = selectedNode || document.pages[0]?.children[0];

  const handleDownloadSVG = () => {
    if (!targetNode) return;
    const svgData = nodeToSVG(targetNode);
    const blob = new Blob([svgData], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${targetNode.name || 'vectorlab-export'}.svg`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadPNG = async () => {
    if (!targetNode) return;
    setExportError('');
    const element = window.document.getElementById(`node-${targetNode.id}`);
    if (!element) { setExportError('Select a visible layer to export as PNG.'); return; }
    try {
      const dataUrl = await toPng(element, { pixelRatio: 2, cacheBust: true });
      const a = window.document.createElement('a');
      a.href = dataUrl;
      a.download = `${targetNode.name || 'vectorlab-export'}.png`;
      a.click();
    } catch {
      setExportError('PNG export failed. Check that images used by this layer allow export.');
    }
  };

  const handleImportJSON = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as VectorDocument;
      if (!parsed || typeof parsed.name !== 'string' || !Array.isArray(parsed.pages) || !parsed.pages.length ||
          !parsed.pages.every((page) => typeof page.id === 'string' && typeof page.name === 'string' && Array.isArray(page.children)) ||
          !parsed.pages.some((page) => page.id === parsed.activePageId)) {
        throw new Error('This file is not a valid VectorLab document.');
      }
      onImportDocument(parsed);
      onClose();
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Could not read this VectorLab document.');
    }
  };

  const handleDownloadJSON = () => {
    const jsonStr = JSON.stringify(document, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${document.name || 'vectorlab-project'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyReact = () => {
    if (!targetNode) return;
    const code = nodeToTailwindReact(targetNode, true);
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden text-gray-900 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Download className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-bold text-gray-900">Export Design Asset</h2>
          </div>
          <button onClick={onClose} className="p-1 text-gray-400 hover:text-gray-700 hover:bg-gray-200/60 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4">
          <p className="text-xs text-gray-500">
            Exporting asset for: <strong className="text-gray-900">{targetNode?.name || 'Whole Canvas'}</strong>
          </p>

          {exportError && <p role="alert" className="text-xs text-red-600 bg-red-50 border border-red-200 p-2 rounded-lg">{exportError}</p>}
          <div className="grid grid-cols-1 gap-2.5">
            <button
              onClick={handleCopyReact}
              className="flex items-center justify-between bg-gray-50 hover:bg-blue-50/80 border border-gray-200 hover:border-blue-300 p-3 rounded-xl transition-all group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <FileCode className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="text-xs font-semibold text-gray-900">React + Tailwind CSS Code</div>
                  <div className="text-[11px] text-gray-500">Copy ready-to-use production component</div>
                </div>
              </div>
              <div className="flex items-center gap-1 text-xs text-blue-600 font-medium">
                {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </div>
            </button>

            <button
              onClick={handleDownloadSVG}
              className="flex items-center justify-between bg-gray-50 hover:bg-emerald-50/80 border border-gray-200 hover:border-emerald-300 p-3 rounded-xl transition-all group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <ImageIcon className="w-5 h-5 text-emerald-600" />
                <div>
                  <div className="text-xs font-semibold text-gray-900">SVG Vector Graphic (.svg)</div>
                  <div className="text-[11px] text-gray-500">Crisp scalable vector graphic download</div>
                </div>
              </div>
              <Download className="w-4 h-4 text-gray-400 group-hover:text-emerald-600" />
            </button>

            <button onClick={handleDownloadPNG} className="flex items-center justify-between bg-gray-50 hover:bg-emerald-50/80 border border-gray-200 hover:border-emerald-300 p-3 rounded-xl transition-all group text-left cursor-pointer">
              <div className="flex items-center gap-3"><ImageIcon className="w-5 h-5 text-emerald-600" /><div><div className="text-xs font-semibold text-gray-900">PNG Image (.png)</div><div className="text-[11px] text-gray-500">Export selected layer at 2× resolution</div></div></div><Download className="w-4 h-4 text-gray-400 group-hover:text-emerald-600" />
            </button>

            <button
              onClick={handleDownloadJSON}
              className="flex items-center justify-between bg-gray-50 hover:bg-purple-50/80 border border-gray-200 hover:border-purple-300 p-3 rounded-xl transition-all group text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-purple-600" />
                <div>
                  <div className="text-xs font-semibold text-gray-900">VectorLab Document Schema (.json)</div>
                  <div className="text-[11px] text-gray-500">Full backup of document pages & layers</div>
                </div>
              </div>
              <Download className="w-4 h-4 text-gray-400 group-hover:text-purple-600" />
            </button>

            <label className="flex items-center justify-between bg-gray-50 hover:bg-purple-50/80 border border-gray-200 hover:border-purple-300 p-3 rounded-xl transition-all group text-left cursor-pointer">
              <div className="flex items-center gap-3"><FileText className="w-5 h-5 text-purple-600" /><div><div className="text-xs font-semibold text-gray-900">Open VectorLab Document (.json)</div><div className="text-[11px] text-gray-500">Restore a document backup</div></div></div><input type="file" accept="application/json,.json" onChange={handleImportJSON} className="sr-only" />
            </label>
          </div>
        </div>
      </div>
    </div>
  );
};
