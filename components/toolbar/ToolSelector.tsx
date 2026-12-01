'use client';

import React, { useState } from 'react';
import {
  MousePointer,
  Frame,
  Square,
  Circle,
  Type,
  Hand,
  MessageSquare,
  Sparkles,
  ChevronDown,
  Minus,
  Star,
  Image as ImageIcon,
  Share2,
} from 'lucide-react';
import { ToolType } from '@/types/vectorlab';

interface ToolSelectorProps {
  activeTool: ToolType;
  setActiveTool: (tool: ToolType) => void;
  onOpenMakeAI: () => void;
}

export const ToolSelector: React.FC<ToolSelectorProps> = ({
  activeTool,
  setActiveTool,
  onOpenMakeAI,
}) => {
  const [shapeDropdownOpen, setShapeDropdownOpen] = useState(false);

  const tools: Array<{ id: ToolType; name: string; icon: React.FC<{ className?: string }>; shortcut: string }> = [
    { id: 'SELECT', name: 'Move', icon: MousePointer, shortcut: 'V' },
    { id: 'FRAME', name: 'Frame', icon: Frame, shortcut: 'F' },
    { id: 'RECTANGLE', name: 'Rectangle', icon: Square, shortcut: 'R' },
    { id: 'TEXT', name: 'Text', icon: Type, shortcut: 'T' },
    { id: 'HAND', name: 'Hand Tool', icon: Hand, shortcut: 'H' },
    { id: 'COMMENT', name: 'Comment', icon: MessageSquare, shortcut: 'C' },
    { id: 'PROTOTYPE', name: 'Prototype Connections', icon: Share2, shortcut: 'P' },
  ];

  const shapes: Array<{ id: ToolType; name: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'RECTANGLE', name: 'Rectangle', icon: Square },
    { id: 'ELLIPSE', name: 'Ellipse', icon: Circle },
    { id: 'LINE', name: 'Line', icon: Minus },
    { id: 'STAR', name: 'Star', icon: Star },
    { id: 'IMAGE', name: 'Image', icon: ImageIcon },
  ];

  return (
    <div className="absolute top-14 left-1/2 -translate-x-1/2 bg-[#222222]/90 backdrop-blur-md border border-[#383838] rounded-xl p-1 shadow-2xl flex items-center gap-1 z-30 select-none">
      {tools.map((t) => {
        const Icon = t.icon;
        const isActive = activeTool === t.id;

        if (t.id === 'RECTANGLE') {
          return (
            <div key="shape-group" className="relative">
              <div className="flex items-center">
                <button
                  onClick={() => setActiveTool(t.id)}
                  className={`p-2 rounded-lg text-xs flex items-center gap-1 transition-all ${
                    isActive
                      ? 'bg-blue-600 text-white shadow'
                      : 'text-slate-300 hover:bg-[#333333] hover:text-white'
                  }`}
                  title={`${t.name} (${t.shortcut})`}
                >
                  <Icon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShapeDropdownOpen(!shapeDropdownOpen)}
                  className="p-1 text-slate-400 hover:text-white hover:bg-[#333333] rounded-r-lg"
                >
                  <ChevronDown className="w-3 h-3" />
                </button>
              </div>

              {/* Shape Selection Dropdown */}
              {shapeDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 bg-[#2a2a2a] border border-[#383838] rounded-lg shadow-xl py-1 w-36 z-50">
                  {shapes.map((s) => {
                    const SIcon = s.icon;
                    return (
                      <button
                        key={s.id}
                        onClick={() => {
                          setActiveTool(s.id);
                          setShapeDropdownOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-blue-600 hover:text-white flex items-center gap-2"
                      >
                        <SIcon className="w-3.5 h-3.5" />
                        <span>{s.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        }

        return (
          <button
            key={t.id}
            onClick={() => setActiveTool(t.id)}
            className={`p-2 rounded-lg text-xs flex items-center gap-1 transition-all ${
              isActive
                ? 'bg-blue-600 text-white shadow'
                : 'text-slate-300 hover:bg-[#333333] hover:text-white'
            }`}
            title={`${t.name} (${t.shortcut})`}
          >
            <Icon className="w-4 h-4" />
          </button>
        );
      })}

      <div className="h-5 w-px bg-slate-700 mx-1" />

      {/* AI Make Button */}
      <button
        onClick={onOpenMakeAI}
        className="flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-semibold px-2.5 py-1.5 rounded-lg shadow transition-all"
        title="Open VectorLab Make AI UI Generator"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
        <span>Make</span>
      </button>
    </div>
  );
};
