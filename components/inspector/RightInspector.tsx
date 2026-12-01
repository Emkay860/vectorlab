'use client';

import React, { useState } from 'react';
import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignHorizontalJustifyStart,
  AlignHorizontalJustifyCenter,
  AlignHorizontalJustifyEnd,
  AlignVerticalSpaceAround,
  Sliders,
  Type,
  Palette,
  Square,
  Sparkles,
  Code,
  Share2,
  Copy,
  Check,
  Plus,
  Trash2,
  Layers,
  Zap,
} from 'lucide-react';
import { VectorDocument, VectorNode, LayoutMode } from '@/types/vectorlab';
import { nodeToTailwindReact, nodeToHTMLCSS, nodeToSVG } from '@/lib/code-generator';

interface RightInspectorProps {
  document: VectorDocument;
  selectedNodes: VectorNode[];
  onUpdateNode: (nodeId: string, updates: Partial<VectorNode>) => void;
  onAlignNodes: (alignment: 'LEFT' | 'CENTER' | 'RIGHT' | 'TOP' | 'MIDDLE' | 'BOTTOM') => void;
  allFrames: VectorNode[];
}

export const RightInspector: React.FC<RightInspectorProps> = ({
  document,
  selectedNodes,
  onUpdateNode,
  onAlignNodes,
  allFrames,
}) => {
  const [activeTab, setActiveTab] = useState<'DESIGN' | 'PROTOTYPE' | 'INSPECT'>('DESIGN');
  const [codeType, setCodeType] = useState<'REACT' | 'HTML' | 'SVG' | 'JSON'>('REACT');
  const [copiedCode, setCopiedCode] = useState(false);

  if (selectedNodes.length === 0) {
    return (
      <aside className="w-72 bg-[#1e1e1e] border-l border-[#2c2c2c] text-slate-400 p-4 text-xs select-none flex flex-col items-center justify-center text-center h-[calc(100vh-3rem)] shrink-0 z-20">
        <Layers className="w-8 h-8 text-slate-600 mb-2" />
        <span className="font-medium text-slate-300 mb-1">Canvas Overview</span>
        <p className="text-[11px] text-slate-500">
          Select any element on canvas or use Make AI to customize layout, typography, auto-layout, prototype links & code export.
        </p>
      </aside>
    );
  }

  const primaryNode = selectedNodes[0];

  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Code generator outputs for Inspect Tab
  const getCodeSnippet = () => {
    if (codeType === 'REACT') return nodeToTailwindReact(primaryNode, true);
    if (codeType === 'HTML') return nodeToHTMLCSS(primaryNode);
    if (codeType === 'SVG') return nodeToSVG(primaryNode);
    return JSON.stringify(primaryNode, null, 2);
  };

  return (
    <aside className="w-72 bg-[#1e1e1e] border-l border-[#2c2c2c] flex flex-col h-[calc(100vh-3rem)] text-white text-xs select-none shrink-0 z-20">
      {/* Tab Switcher */}
      <div className="flex items-center border-b border-[#2c2c2c] bg-[#181818]">
        <button
          onClick={() => setActiveTab('DESIGN')}
          className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'DESIGN'
              ? 'text-blue-400 border-b-2 border-blue-500 bg-[#1e1e1e]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Design
        </button>
        <button
          onClick={() => setActiveTab('PROTOTYPE')}
          className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'PROTOTYPE'
              ? 'text-blue-400 border-b-2 border-blue-500 bg-[#1e1e1e]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Prototype
        </button>
        <button
          onClick={() => setActiveTab('INSPECT')}
          className={`flex-1 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'INSPECT'
              ? 'text-blue-400 border-b-2 border-blue-500 bg-[#1e1e1e]'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Inspect Code
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {activeTab === 'DESIGN' && (
          <>
            {/* Alignment Controls */}
            <div className="bg-gray-50 p-2 rounded-lg border border-gray-200 flex items-center justify-between">
              <button
                onClick={() => onAlignNodes('LEFT')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600"
                title="Align Left"
              >
                <AlignLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onAlignNodes('CENTER')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600"
                title="Align Horizontal Center"
              >
                <AlignCenter className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => onAlignNodes('RIGHT')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600"
                title="Align Right"
              >
                <AlignRight className="w-3.5 h-3.5" />
              </button>
              <div className="h-4 w-px bg-gray-200" />
              <button
                onClick={() => onAlignNodes('TOP')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600"
                title="Align Top"
              >
                <AlignHorizontalJustifyStart className="w-3.5 h-3.5 rotate-90" />
              </button>
              <button
                onClick={() => onAlignNodes('MIDDLE')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600"
                title="Align Vertical Middle"
              >
                <AlignHorizontalJustifyCenter className="w-3.5 h-3.5 rotate-90" />
              </button>
              <button
                onClick={() => onAlignNodes('BOTTOM')}
                className="p-1 hover:bg-gray-200 rounded text-gray-600"
                title="Align Bottom"
              >
                <AlignHorizontalJustifyEnd className="w-3.5 h-3.5 rotate-90" />
              </button>
            </div>

            {/* Position & Geometry */}
            <div className="space-y-2">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                Frame Position & Size
              </span>
              <div className="grid grid-cols-2 gap-2">
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1">
                  <span className="text-gray-400 mr-1.5 font-mono text-[10px]">X</span>
                  <input
                    type="number"
                    value={Math.round(primaryNode.x)}
                    onChange={(e) =>
                      onUpdateNode(primaryNode.id, { x: parseFloat(e.target.value) || 0 })
                    }
                    className="bg-transparent text-gray-800 outline-none w-full font-mono text-[11px]"
                  />
                </div>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1">
                  <span className="text-gray-400 mr-1.5 font-mono text-[10px]">Y</span>
                  <input
                    type="number"
                    value={Math.round(primaryNode.y)}
                    onChange={(e) =>
                      onUpdateNode(primaryNode.id, { y: parseFloat(e.target.value) || 0 })
                    }
                    className="bg-transparent text-gray-800 outline-none w-full font-mono text-[11px]"
                  />
                </div>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1">
                  <span className="text-gray-400 mr-1.5 font-mono text-[10px]">W</span>
                  <input
                    type="number"
                    value={Math.round(primaryNode.width)}
                    onChange={(e) =>
                      onUpdateNode(primaryNode.id, { width: parseFloat(e.target.value) || 10 })
                    }
                    className="bg-transparent text-gray-800 outline-none w-full font-mono text-[11px]"
                  />
                </div>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1">
                  <span className="text-gray-400 mr-1.5 font-mono text-[10px]">H</span>
                  <input
                    type="number"
                    value={Math.round(primaryNode.height)}
                    onChange={(e) =>
                      onUpdateNode(primaryNode.id, { height: parseFloat(e.target.value) || 10 })
                    }
                    className="bg-transparent text-gray-800 outline-none w-full font-mono text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mt-2">
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1">
                  <span className="text-gray-400 mr-1.5 font-mono text-[10px]">Radius</span>
                  <input
                    type="number"
                    value={primaryNode.cornerRadius || 0}
                    onChange={(e) =>
                      onUpdateNode(primaryNode.id, {
                        cornerRadius: parseFloat(e.target.value) || 0,
                      })
                    }
                    className="bg-transparent text-gray-800 outline-none w-full font-mono text-[11px]"
                  />
                </div>
                <div className="flex items-center bg-gray-50 border border-gray-200 rounded px-2 py-1">
                  <span className="text-gray-400 mr-1.5 font-mono text-[10px]">Angle</span>
                  <input
                    type="number"
                    value={primaryNode.rotation || 0}
                    onChange={(e) =>
                      onUpdateNode(primaryNode.id, { rotation: parseFloat(e.target.value) || 0 })
                    }
                    className="bg-transparent text-gray-800 outline-none w-full font-mono text-[11px]"
                  />
                </div>
              </div>
            </div>

            {/* Auto Layout Controls (Flexbox Auto Layout) */}
            {primaryNode.type === 'FRAME' && (
              <div className="space-y-2 border-t border-gray-200 pt-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    Auto Layout
                  </span>
                  <select
                    value={primaryNode.layoutMode || 'NONE'}
                    onChange={(e) =>
                      onUpdateNode(primaryNode.id, { layoutMode: e.target.value as LayoutMode })
                    }
                    className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-800 outline-none text-[11px]"
                  >
                    <option value="NONE">None</option>
                    <option value="HORIZONTAL">Horizontal (Row)</option>
                    <option value="VERTICAL">Vertical (Column)</option>
                  </select>
                </div>

                {primaryNode.layoutMode && primaryNode.layoutMode !== 'NONE' && (
                  <div className="grid grid-cols-2 gap-2 bg-gray-50 p-2 rounded-lg border border-gray-200">
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-gray-500">Gap / Spacing</span>
                      <input
                        type="number"
                        value={primaryNode.itemSpacing || 0}
                        onChange={(e) =>
                          onUpdateNode(primaryNode.id, {
                            itemSpacing: parseFloat(e.target.value) || 0,
                          })
                        }
                        className="bg-white border border-gray-200 rounded px-2 py-1 text-gray-800 outline-none text-[11px]"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-[10px] text-gray-500">Padding</span>
                      <input
                        type="number"
                        value={primaryNode.paddingTop || 0}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          onUpdateNode(primaryNode.id, {
                            paddingTop: val,
                            paddingRight: val,
                            paddingBottom: val,
                            paddingLeft: val,
                          });
                        }}
                        className="bg-white border border-gray-200 rounded px-2 py-1 text-gray-800 outline-none text-[11px]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Typography Section for Text Nodes */}
            {primaryNode.type === 'TEXT' && (
              <div className="space-y-2 border-t border-gray-200 pt-3">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                  Typography
                </span>
                <div className="flex flex-col gap-2">
                  <input
                    type="text"
                    value={primaryNode.textContent || ''}
                    onChange={(e) => onUpdateNode(primaryNode.id, { textContent: e.target.value })}
                    className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-800 outline-none w-full"
                    placeholder="Text content..."
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={primaryNode.fontFamily || 'Inter'}
                      onChange={(e) =>
                        onUpdateNode(primaryNode.id, { fontFamily: e.target.value })
                      }
                      className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-800 outline-none text-[11px]"
                    >
                      <option value="Inter">Inter</option>
                      <option value="Roboto">Roboto</option>
                      <option value="Playfair Display">Playfair Display</option>
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                      <option value="Monospace">Monospace</option>
                    </select>

                    <input
                      type="number"
                      value={primaryNode.fontSize || 14}
                      onChange={(e) =>
                        onUpdateNode(primaryNode.id, {
                          fontSize: parseFloat(e.target.value) || 12,
                        })
                      }
                      className="bg-gray-50 border border-gray-200 rounded px-2 py-1 text-gray-800 outline-none text-[11px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Fill & Background */}
            <div className="space-y-2 border-t border-gray-200 pt-3">
              <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider">Fill Color</span>
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded p-1.5">
                <input
                  type="color"
                  value={
                    primaryNode.fill?.startsWith('#')
                      ? primaryNode.fill
                      : primaryNode.color?.startsWith('#')
                      ? primaryNode.color
                      : '#3b82f6'
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (primaryNode.type === 'TEXT') {
                      onUpdateNode(primaryNode.id, { color: val });
                    } else {
                      onUpdateNode(primaryNode.id, { fill: val });
                    }
                  }}
                  className="w-6 h-6 rounded cursor-pointer border-0 bg-transparent"
                />
                <input
                  type="text"
                  value={primaryNode.type === 'TEXT' ? primaryNode.color || '' : primaryNode.fill || ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (primaryNode.type === 'TEXT') {
                      onUpdateNode(primaryNode.id, { color: val });
                    } else {
                      onUpdateNode(primaryNode.id, { fill: val });
                    }
                  }}
                  className="bg-transparent text-gray-800 outline-none font-mono text-[11px] w-full"
                />
              </div>
            </div>
          </>
        )}

        {/* PROTOTYPE TAB */}
        {activeTab === 'PROTOTYPE' && (
          <div className="space-y-4">
            <div className="text-xs font-semibold text-gray-800 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>Interactive Connections</span>
            </div>
            <p className="text-[11px] text-gray-500">
              Link this element to navigate to another frame when clicked during presentation mode.
            </p>

            <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 space-y-3">
              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-gray-500">Trigger Event</span>
                <select className="bg-white border border-gray-200 rounded px-2 py-1 text-gray-800 text-xs outline-none">
                  <option value="ON_CLICK">On Click / Tap</option>
                  <option value="ON_HOVER">On Hover</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-[11px] text-gray-500">Target Screen Frame</span>
                <select
                  value={primaryNode.prototypeReaction?.targetNodeId || ''}
                  onChange={(e) => {
                    const targetId = e.target.value;
                    if (targetId) {
                      onUpdateNode(primaryNode.id, {
                        prototypeReaction: {
                          trigger: 'ON_CLICK',
                          action: 'NAVIGATE_TO',
                          targetNodeId: targetId,
                          transition: 'SLIDE_LEFT',
                        },
                      });
                    } else {
                      onUpdateNode(primaryNode.id, { prototypeReaction: undefined });
                    }
                  }}
                  className="bg-white border border-gray-200 rounded px-2 py-1 text-gray-800 text-xs outline-none"
                >
                  <option value="">None (No Connection)</option>
                  {allFrames.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </div>

              {primaryNode.prototypeReaction && (
                <div className="flex flex-col gap-1">
                  <span className="text-[11px] text-gray-500">Transition Animation</span>
                  <select
                    value={primaryNode.prototypeReaction.transition}
                    onChange={(e) => {
                      onUpdateNode(primaryNode.id, {
                        prototypeReaction: {
                          ...primaryNode.prototypeReaction!,
                          transition: e.target.value as any,
                        },
                      });
                    }}
                    className="bg-white border border-gray-200 rounded px-2 py-1 text-gray-800 text-xs outline-none"
                  >
                    <option value="SLIDE_LEFT">Slide Left</option>
                    <option value="SLIDE_RIGHT">Slide Right</option>
                    <option value="DISSOLVE">Dissolve</option>
                    <option value="INSTANT">Instant</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* INSPECT CODE TAB */}
        {activeTab === 'INSPECT' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-800">Export Code</span>
              <button
                onClick={() => handleCopyCode(getCodeSnippet())}
                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] px-2.5 py-1 rounded transition-colors font-medium"
              >
                {copiedCode ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedCode ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            {/* Format Selector */}
            <div className="flex bg-gray-100 p-0.5 rounded border border-gray-200">
              {(['REACT', 'HTML', 'SVG', 'JSON'] as const).map((fmt) => (
                <button
                  key={fmt}
                  onClick={() => setCodeType(fmt)}
                  className={`flex-1 py-1 text-[10px] font-mono rounded ${
                    codeType === fmt ? 'bg-white text-blue-600 font-semibold shadow-xs' : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>

            {/* Code Output Block */}
            <pre className="bg-slate-900 border border-slate-800 p-3 rounded-lg text-[10px] font-mono text-emerald-400 overflow-x-auto max-h-[420px]">
              <code>{getCodeSnippet()}</code>
            </pre>
          </div>
        )}
      </div>
    </aside>
  );
};
