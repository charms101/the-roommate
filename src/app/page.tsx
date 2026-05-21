'use client';

import React, { useState } from 'react';
import { useRoommateBrain } from '@/hooks/useRoommateBrain';
import WebcamScanner from '@/components/WebcamScanner';
import RoommateRenderer from '@/components/RoommateRenderer';
import VoiceController from '@/components/VoiceController';
import StatusPanel from '@/components/StatusPanel';
import ControlPanel from '@/components/ControlPanel';
import ClipRecorder from '@/components/ClipRecorder';
import { Terminal, Shield, RefreshCw, Radio } from 'lucide-react';

export default function Home() {
  const {
    mood,
    aura,
    setAura,
    subtitles,
    isSpeaking,
    chatLog,
    isCloudMode,
    isLockedIn,
    apiKey,
    updateApiKey,
    triggerResponse,
    handleCVTrigger,
    systemAlert,
    recentEvents
  } = useRoommateBrain();

  const [userFaceCoords, setUserFaceCoords] = useState<{ x: number; y: number } | null>(null);

  // Time tracker for header
  const [timeString, setTimeString] = React.useState('');
  React.useEffect(() => {
    setTimeString(new Date().toLocaleTimeString());
    const t = setInterval(() => {
      setTimeString(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 flex flex-col gap-6 select-none">
      
      {/* 1. Dashboard Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-[0_4px_20px_rgba(0,0,0,0.35)] backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-950/30 border border-rose-500/30 rounded-lg text-rose-500 animate-pulse">
            <Radio className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold font-mono tracking-widest text-slate-100 flex items-center gap-2">
              THE_ROOMMATE // COGNITIVE_JUDGMENT_NODE
              <span className="text-[10px] px-1.5 py-0.5 bg-emerald-950 border border-emerald-500/30 text-emerald-400 rounded-md font-semibold">
                {isCloudMode ? "GPT-4o-MINI" : "LOCAL_BRAIN"}
              </span>
            </h1>
            <p className="text-[10px] font-mono text-slate-500 mt-0.5">
              TARGET_ID: STUDENT_USER_01 // SYSTEM STATUS: ACTIVE
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-4 text-xs font-mono text-slate-400 self-stretch sm:self-auto justify-between border-t sm:border-t-0 border-slate-900 pt-2.5 sm:pt-0">
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-slate-600">LOCAL_TIME</span>
            <span className="text-slate-200 font-bold tabular-nums">{timeString || "00:00:00"}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-slate-600">AURA_RATING</span>
            <span className={`font-bold ${aura < 400 ? 'text-rose-500 animate-pulse' : 'text-emerald-400'}`}>
              {aura < 400 ? 'CRITICAL' : 'SECURE'}
            </span>
          </div>
        </div>
      </header>

      {/* 2. Main Workspace Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
        
        {/* Left Side: Telemetry / Webcam & Logs (Col span 4) */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <div className="flex-1 min-h-[360px] lg:min-h-0">
            <WebcamScanner
              onCVTrigger={handleCVTrigger}
              userFaceCoords={userFaceCoords}
              setUserFaceCoords={setUserFaceCoords}
            />
          </div>
          <div className="flex-1 min-h-[220px] lg:min-h-0">
            <StatusPanel
              mood={mood}
              aura={aura}
              chatLog={chatLog}
              isLockedIn={isLockedIn}
              recentEvents={recentEvents}
            />
          </div>
        </section>

        {/* Center/Right Side: Roommate Character Frame & Settings (Col span 8) */}
        <section className="lg:col-span-8 flex flex-col gap-6 min-h-[400px] lg:min-h-0">
          
          {/* Roommate Render Frame */}
          <div className="flex-1 relative border border-slate-800 rounded-xl overflow-hidden shadow-2xl bg-black min-h-[300px]">
            <RoommateRenderer
              mood={mood}
              isSpeaking={isSpeaking}
              userFaceCoords={userFaceCoords}
              isLockedIn={isLockedIn}
            />

            {/* Glowing HUD Telemetry Alerts */}
            {systemAlert && (
              <div className="absolute top-4 left-4 z-20 px-3 py-1.5 bg-rose-950/80 border border-rose-500/50 rounded-md text-rose-450 text-[10px] font-mono font-bold tracking-widest animate-bounce shadow-[0_0_15px_rgba(239,68,68,0.25)] flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-rose-400" />
                WARNING: {systemAlert}
              </div>
            )}

            {/* Subtitles Overlay */}
            {subtitles && (
              <div className="absolute bottom-4 inset-x-4 z-20 flex justify-center">
                <div className="max-w-xl w-full px-6 py-3.5 bg-slate-950/85 border border-slate-800 rounded-xl shadow-[0_0_30px_rgba(0,0,0,0.8)] backdrop-blur-md text-center">
                  <p className="text-xs font-mono font-semibold text-pink-400 tracking-wide leading-relaxed">
                    “{subtitles}”
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Control override and configuration */}
          <ControlPanel
            apiKey={apiKey}
            updateApiKey={updateApiKey}
            isCloudMode={isCloudMode}
            setAura={setAura}
            triggerSpeech={triggerSpeech => {
              // Simulates conversation trigger
              triggerResponse(triggerSpeech);
            }}
          />
        </section>
      </div>

      {/* 3. Bottom controls: continuous voice interaction & TikTok clip generation */}
      <footer className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <div className="md:col-span-2 flex">
          <VoiceController
            onSendMessage={triggerResponse}
            isSpeaking={isSpeaking}
          />
        </div>
        <div className="flex">
          <div className="w-full">
            <ClipRecorder />
          </div>
        </div>
      </footer>

      {/* Retro VHS visual grid element */}
      <div className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0)_60%,rgba(0,0,0,0.45)_100%)]" />
    </main>
  );
}
