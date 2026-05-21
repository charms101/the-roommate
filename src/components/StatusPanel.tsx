'use client';

import React, { useEffect, useRef } from 'react';
import { ShieldAlert, Award, AlertCircle, Heart, Zap, Coffee, Ban } from 'lucide-react';
import { MOODS } from '../utils/roommateResponses';

interface ChatMessage {
  id: string;
  sender: 'user' | 'roommate';
  text: string;
  timestamp: Date;
  mood?: string;
}

interface StatusPanelProps {
  mood: 'disappointed' | 'chaotic' | 'supportive' | 'proud' | 'emotionally unavailable' | 'concerned' | 'judgmental';
  aura: number;
  chatLog: ChatMessage[];
  isLockedIn: boolean;
  recentEvents: string[];
}

export default function StatusPanel({
  mood,
  aura,
  chatLog,
  isLockedIn,
  recentEvents,
}: StatusPanelProps) {
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll terminal logs
  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatLog, recentEvents]);

  // Determine aura rating title and color
  const getAuraStatus = () => {
    if (aura > 1500) return { title: "ACADEMIC GOD", color: "text-emerald-400 border-emerald-500/30 bg-emerald-950/20" };
    if (aura > 1000) return { title: "EMPLOYABLE CITIZEN", color: "text-cyan-400 border-cyan-500/30 bg-cyan-950/20" };
    if (aura > 700) return { title: "AVERAGE TIKTOK CONSUMER", color: "text-slate-400 border-slate-700/50 bg-slate-900/30" };
    if (aura > 400) return { title: "SPINELESS SCROLLER", color: "text-amber-500 border-amber-500/30 bg-amber-950/20" };
    return { title: "AURA CRITICALLY LOW", color: "text-rose-500 border-rose-500/40 bg-rose-950/30 animate-pulse" };
  };

  const getMoodBadge = () => {
    const text = MOODS[mood] || mood;
    switch (mood) {
      case 'supportive':
      case 'proud':
        return { text, color: 'border-pink-500/30 text-pink-400 bg-pink-950/15', icon: <Heart className="w-3.5 h-3.5" /> };
      case 'chaotic':
        return { text, color: 'border-purple-500/30 text-purple-400 bg-purple-950/15', icon: <Zap className="w-3.5 h-3.5 animate-bounce" /> };
      case 'concerned':
        return { text, color: 'border-amber-500/30 text-amber-400 bg-amber-950/15', icon: <AlertCircle className="w-3.5 h-3.5" /> };
      case 'disappointed':
        return { text, color: 'border-rose-500/30 text-rose-400 bg-rose-950/15', icon: <ShieldAlert className="w-3.5 h-3.5" /> };
      case 'emotionally unavailable':
        return { text, color: 'border-slate-650 text-slate-400 bg-slate-900/20', icon: <Ban className="w-3.5 h-3.5" /> };
      default:
        return { text, color: 'border-blue-500/30 text-blue-400 bg-blue-950/15', icon: <Coffee className="w-3.5 h-3.5" /> };
    }
  };

  const auraStatus = getAuraStatus();
  const moodBadge = getMoodBadge();

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-lg overflow-hidden">
      
      {/* Top Header stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {/* Mood Card */}
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-lg p-3 flex flex-col justify-between">
          <span className="text-[9px] font-mono text-slate-500 tracking-wider">ROOMMATE MOOD</span>
          <div className={`mt-1 px-2.5 py-1.5 rounded border flex items-center gap-1.5 text-xs font-mono font-bold ${moodBadge.color}`}>
            {moodBadge.icon}
            {moodBadge.text.toUpperCase()}
          </div>
        </div>

        {/* Aura Card */}
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-lg p-3 flex flex-col justify-between">
          <span className="text-[9px] font-mono text-slate-500 tracking-wider">NET AURA</span>
          <div className="mt-1 flex items-baseline gap-1">
            <span className={`text-xl font-bold font-mono tracking-tight ${aura < 400 ? 'text-rose-500 animate-pulse' : 'text-emerald-400'}`}>
              {aura}
            </span>
            <span className="text-[9px] font-mono text-slate-500">PTS</span>
          </div>
        </div>
      </div>

      {/* Aura Tier Status */}
      <div className={`mb-4 px-3 py-2 rounded-lg border text-center text-xs font-mono font-semibold tracking-wider ${auraStatus.color}`}>
        TIER: {auraStatus.title}
      </div>

      {/* Special Locked-in Mode alert */}
      {isLockedIn && (
        <div className="mb-4 px-3 py-2 bg-cyan-950/20 border border-cyan-500/30 text-cyan-400 rounded-lg text-xs font-mono font-bold text-center animate-pulse flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(6,182,212,0.15)]">
          <Award className="w-4 h-4 text-cyan-400" />
          ⚡ "LOCKED IN" MODE DETECTED (+2x AURA SCALE) ⚡
        </div>
      )}

      {/* Console log Terminal */}
      <div className="flex-1 flex flex-col min-h-[140px] bg-slate-990 border border-slate-900 rounded-lg overflow-hidden">
        <div className="bg-slate-900 px-3 py-1.5 text-[9px] font-mono text-slate-500 tracking-widest border-b border-slate-950 flex justify-between">
          <span>SYSTEM_LOG_SHELL</span>
          <span className="animate-pulse">● LIVE</span>
        </div>
        
        {/* Terminal Text Body */}
        <div className="flex-1 overflow-y-auto p-3 font-mono text-[10px] space-y-2 max-h-[220px]">
          {chatLog.length === 0 && recentEvents.length === 0 ? (
            <div className="text-slate-650 italic">Console idling. Awaiting user telemetry inputs...</div>
          ) : (
            <>
              {/* Write history events chronologically */}
              {recentEvents.map((evt, idx) => (
                <div key={`evt-${idx}`} className="text-cyan-500/80 leading-relaxed">
                  <span className="text-slate-600">[SCAN_CV]</span> {evt}
                </div>
              ))}
              
              {chatLog.slice(-10).map((msg) => {
                const timeStr = msg.timestamp instanceof Date
                  ? msg.timestamp.toLocaleTimeString()
                  : typeof msg.timestamp === 'string' || typeof msg.timestamp === 'number'
                  ? new Date(msg.timestamp).toLocaleTimeString()
                  : new Date().toLocaleTimeString();

                return (
                  <div key={msg.id} className="leading-relaxed">
                    {msg.sender === 'user' ? (
                      <div className="text-emerald-400">
                        <span className="text-slate-600">[{timeStr}] USER:</span> {msg.text}
                      </div>
                    ) : (
                      <div className="text-pink-400 pl-2 border-l border-pink-500/30">
                        <span className="text-slate-600">[{timeStr}] ROOMMATE:</span> {msg.text}
                      </div>
                    )}
                  </div>
                );
              })}
            </>
          )}
          <div ref={terminalEndRef} />
        </div>
      </div>
    </div>
  );
}
