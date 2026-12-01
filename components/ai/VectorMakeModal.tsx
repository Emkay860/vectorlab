'use client';

import React, { useState } from 'react';
import { Sparkles, X, Loader2, ArrowRight, Layers, Wand2, Lightbulb } from 'lucide-react';
import { VectorNode } from '@/types/vectorlab';

interface VectorMakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGenerateSuccess: (node: VectorNode) => void;
  selectedNode: VectorNode | null;
}

export const VectorMakeModal: React.FC<VectorMakeModalProps> = ({
  isOpen,
  onClose,
  onGenerateSuccess,
  selectedNode,
}) => {
  const [prompt, setPrompt] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [modifySelected, setModifySelected] = useState(!!selectedNode);

  if (!isOpen) return null;

  const quickPrompts = [
    { title: 'SaaS Pricing Card', desc: 'Modern 3-tier pricing matrix with monthly/yearly toggle' },
    { title: 'Crypto Wallet App', desc: 'Mobile iPhone screen with portfolio total, send/receive CTA and coin list' },
    { title: 'Analytics Metric Card', desc: 'Executive KPI card with trend indicator and sparkline graphic' },
    { title: 'Header Nav with Search', desc: 'Dark theme top navbar with logo, search bar, links & avatar' },
    { title: 'Login & Signup Modal', desc: 'Clean form with social auth buttons and password field' },
  ];

  const handleGenerate = async (customPrompt?: string) => {
    const finalPrompt = customPrompt || prompt;
    if (!finalPrompt.trim()) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/gemini/generate-ui', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: finalPrompt,
          category: category !== 'All' ? category : undefined,
          selectedNode: modifySelected && selectedNode ? selectedNode : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate UI component');
      }

      if (data.node) {
        onGenerateSuccess(data.node);
        onClose();
        setPrompt('');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs flex items-center justify-center z-50 p-4 select-none animate-in fade-in duration-200">
      <div className="bg-white border border-gray-200 rounded-2xl shadow-2xl w-full max-w-xl overflow-hidden text-gray-900 flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-purple-50 via-white to-indigo-50 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-purple-100 border border-purple-200 rounded-xl text-purple-600">
              <Sparkles className="w-5 h-5 animate-pulse text-purple-600" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                VectorLab Make AI
                <span className="text-[10px] bg-purple-100 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full font-mono font-semibold">
                  Gemini 3.6
                </span>
              </h2>
              <p className="text-xs text-gray-500">
                Describe any UI component or screen to generate native VectorLab layers.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {/* Selected Node Context Bar */}
          {selectedNode && (
            <div className="bg-purple-50 border border-purple-200 p-3 rounded-xl flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-purple-900">
                <Layers className="w-4 h-4 text-purple-600" />
                <span>
                  Active Selection: <strong className="text-purple-950 font-semibold">{selectedNode.name}</strong>
                </span>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={modifySelected}
                  onChange={(e) => setModifySelected(e.target.checked)}
                  className="rounded text-purple-600 focus:ring-0 bg-white border-gray-300"
                />
                <span className="text-gray-700 font-medium">Iterate on selected</span>
              </label>
            </div>
          )}

          {/* Prompt Input Box */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-700 flex items-center gap-1.5">
              <Wand2 className="w-3.5 h-3.5 text-purple-600" />
              <span>Prompt Description</span>
            </label>
            <div className="relative">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Create a sleek analytics card with revenue total, +14% growth badge, and bar chart graphic..."
                rows={3}
                className="w-full bg-gray-50 border border-gray-200 focus:border-purple-500 focus:bg-white rounded-xl p-3 text-xs text-gray-900 placeholder-gray-400 outline-none resize-none transition-colors"
              />
            </div>
          </div>

          {/* Quick Preset Prompt Chips */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-gray-500 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-500" /> Quick Preset Prompts
            </span>
            <div className="grid grid-cols-1 gap-1.5">
              {quickPrompts.map((qp, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setPrompt(qp.desc);
                    handleGenerate(qp.desc);
                  }}
                  disabled={loading}
                  className="text-left bg-gray-50 hover:bg-purple-50/80 border border-gray-200 hover:border-purple-300 p-2.5 rounded-xl transition-all group flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold text-gray-800 group-hover:text-purple-700">
                      {qp.title}
                    </div>
                    <div className="text-[11px] text-gray-500">{qp.desc}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-purple-600 transition-transform group-hover:translate-x-1 shrink-0 ml-2" />
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-lg">
              {error}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
          <button
            onClick={onClose}
            className="text-xs text-gray-500 hover:text-gray-800 px-3 py-1.5 rounded-lg font-medium"
          >
            Cancel
          </button>
          <button
            onClick={() => handleGenerate()}
            disabled={loading || !prompt.trim()}
            className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 text-white text-xs font-bold px-5 py-2 rounded-xl shadow-md transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-purple-200" />
                <span>Generating UI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>Generate Component</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
