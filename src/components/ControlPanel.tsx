'use client';

import React, { useState } from 'react';
import { Settings, Key, HelpCircle, Flame, RotateCcw, AlertTriangle } from 'lucide-react';

interface ControlPanelProps {
  apiKey: string;
  updateApiKey: (key: string) => void;
  isCloudMode: boolean;
  setAura: React.Dispatch<React.SetStateAction<number>>;
  triggerSpeech: (text: string) => void;
}

export default function ControlPanel({
  apiKey,
  updateApiKey,
  isCloudMode,
  setAura,
  triggerSpeech,
}: ControlPanelProps) {
  const [showSettings, setShowSettings] = useState(false);
  const [localKey, setLocalKey] = useState(apiKey);
  const [customText, setCustomText] = useState('');

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    updateApiKey(localKey);
  };

  const handleClearKey = () => {
    setLocalKey('');
    updateApiKey('');
  };

  const handleTriggerCustomSpeech = (e: React.FormEvent) => {
    e.preventDefault();
    if (customText.trim()) {
      triggerSpeech(customText.trim());
      setCustomText('');
    }
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-lg flex flex-col gap-4 font-mono">
      {/* Header */}
      <div className="flex justify-between items-center pb-2 border-b border-slate-900">
        <span className="text-[10px] text-slate-400 tracking-widest flex items-center gap-1.5 font-bold">
          <Settings className="w-3.5 h-3.5 text-cyan-400" />
          DORM_CONTROL_PANEL_v1.0
        </span>
        <button
          onClick={() => setShowSettings(!showSettings)}
          className="text-[9px] px-2 py-1 bg-slate-900 border border-slate-800 rounded text-slate-400 hover:text-slate-200 transition duration-150"
        >
          {showSettings ? "HIDE_CONFIG" : "SHOW_CONFIG"}
        </button>
      </div>

      {/* Settings Panel (Toggleable) */}
      {showSettings && (
        <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800 flex flex-col gap-3 animate-[fadeIn_0.15s_ease-out]">
          <div className="text-[10px] text-slate-400 font-bold flex items-center gap-1">
            <Key className="w-3 h-3 text-cyan-400" />
            OPENAI API KEY (CLOUD MODE ENABLE)
          </div>
          
          <form onSubmit={handleSaveKey} className="flex gap-2">
            <input
              type="password"
              value={localKey}
              onChange={(e) => setLocalKey(e.target.value)}
              placeholder="sk-proj-..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-cyan-500/40"
            />
            <button
              type="submit"
              className="px-3 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-400 rounded text-[10px] transition duration-150"
            >
              SAVE
            </button>
          </form>

          {isCloudMode ? (
            <div className="flex items-center justify-between text-[9px]">
              <span className="text-emerald-400 flex items-center gap-1">
                ✓ Cloud Mode Active (GPT-4o-Mini Enabled)
              </span>
              <button
                onClick={handleClearKey}
                className="text-rose-400 hover:underline"
              >
                Clear Key
              </button>
            </div>
          ) : (
            <p className="text-[9px] text-slate-500 leading-normal">
              Cloud Mode is offline. The roommate runs 100% locally with offline roasts, zero network latency, and native speech. Insert an OpenAI Key to unlock unhinged continuous conversational memory.
            </p>
          )}

          <div className="pt-2 border-t border-slate-800/60 flex items-start gap-1.5 text-[9px] text-slate-500">
            <HelpCircle className="w-3.5 h-3.5 text-slate-450 shrink-0 mt-0.5" />
            <span>
              Your API key is stored 100% locally in your browser's secure `localStorage`. We make zero backend logging calls.
            </span>
          </div>
        </div>
      )}

      {/* Manual Override Speech Controls */}
      <div className="flex flex-col gap-2">
        <span className="text-[9px] text-slate-500 font-bold tracking-wider">
          MEME GENERATOR // FORCE TEXT-TO-SPEECH (TTS)
        </span>
        <form onSubmit={handleTriggerCustomSpeech} className="flex gap-2">
          <input
            type="text"
            value={customText}
            onChange={(e) => setCustomText(e.target.value)}
            placeholder="Force roommate to say something (e.g., 'Clean your desk bro')..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-[10px] text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-pink-500/40"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-pink-950 hover:bg-pink-900 border border-pink-500/40 text-pink-400 rounded text-[10px] transition duration-150 whitespace-nowrap"
          >
            SAY IT
          </button>
        </form>
      </div>

      {/* Developer Cheat Codes */}
      <div className="flex items-center justify-between text-[9px] text-slate-500 pt-2 border-t border-slate-900">
        <span className="flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-amber-500" />
          AURA CODES:
        </span>
        <div className="flex gap-1.5">
          <button
            onClick={() => setAura(prev => prev + 500)}
            className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded hover:text-emerald-400 transition"
          >
            +500 AURA
          </button>
          <button
            onClick={() => setAura(prev => Math.max(0, prev - 500))}
            className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded hover:text-rose-400 transition"
          >
            -500 AURA
          </button>
          <button
            onClick={() => {
              setAura(1000);
              triggerSpeech("Bro. Your statistics just rebooted. Fresh start.");
            }}
            className="px-1.5 py-0.5 bg-slate-900 border border-slate-800 rounded hover:text-cyan-400 transition flex items-center gap-0.5"
            title="Reset All Stats"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            RESET
          </button>
        </div>
      </div>
    </div>
  );
}
