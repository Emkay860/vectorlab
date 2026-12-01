'use client';

import React, { useState } from 'react';
import { X, Download, Copy, Check, FileCode, Image as ImageIcon, FileText } from 'lucide-react';
import { VectorNode, VectorDocument } from '@/types/vectorlab';
import { nodeToSVG, nodeToTailwindReact } from '@/lib/code-generator';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: VectorDocument;
  selectedNode: VectorNode | null;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  document,
  selectedNode,
}) => {
  const [copied, setCopied] = useState(false);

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
    URL.revokeObjectURL(url);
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
          </div>
        </div>
      </div>
    </div>
  );
};
