'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Video, Square, Download, Film, ShieldAlert } from 'lucide-react';

interface ClipRecorderProps {
  // We can pass the canvas element ref to stream from
  roommateCanvasId: string;
}

export default function ClipRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  
  // Clean up timers
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startRecording = async () => {
    try {
      chunksRef.current = [];
      setVideoUrl(null);

      // Find the roommate canvas in the DOM
      const roommateCanvas = document.querySelector('canvas') as HTMLCanvasElement;
      if (!roommateCanvas) {
        alert("Character canvas not detected. Please wait for canvas to initialize!");
        return;
      }

      // 1. Capture the visual canvas stream (24 FPS is cinematic!)
      const canvasStream = roommateCanvas.captureStream(24);
      
      // Create a final combined media stream
      const combinedStream = new MediaStream();
      
      // Add canvas video tracks to combined stream
      canvasStream.getVideoTracks().forEach(track => combinedStream.addTrack(track));

      // 2. Capture user microphone audio to include dialogue
      let micStream: MediaStream | null = null;
      const isVSCode = /electron/i.test(navigator.userAgent) || /code/i.test(navigator.userAgent);
      
      if (!isVSCode && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          micStream.getAudioTracks().forEach(track => combinedStream.addTrack(track));
        } catch (e) {
          console.warn("Microphone access denied for recording, recording video only.", e);
        }
      } else {
        console.warn("Skipping microphone access check in VS Code / Electron sandbox.");
      }

      // 3. Setup MediaRecorder
      const options = { mimeType: 'video/webm;codecs=vp9,opus' };
      let recorder: MediaRecorder;
      
      try {
        recorder = new MediaRecorder(combinedStream, options);
      } catch (e) {
        // Fallback for Safari / other browsers
        recorder = new MediaRecorder(combinedStream);
      }

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        
        // Stop all mic tracks
        if (micStream) {
          micStream.getTracks().forEach(track => track.stop());
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(100); // chunk every 100ms
      setIsRecording(true);
      setRecordTime(0);

      // Start timer tick
      timerRef.current = setInterval(() => {
        setRecordTime(prev => {
          if (prev >= 29) { // Max 30 seconds limit for shorts
            stopRecording();
            return 30;
          }
          return prev + 1;
        });
      }, 1000);

    } catch (err) {
      console.error("Recording initialization failed:", err);
      alert("Failed to start clip recording. Make sure webcam/mic permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 shadow-lg flex items-center justify-between gap-4 font-mono">
      {/* Visual Indicator */}
      <div className="flex items-center gap-3">
        <Film className={`w-5 h-5 ${isRecording ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`} />
        <div className="flex flex-col">
          <span className="text-[10px] text-slate-500 tracking-wider">TIKTOK_CLIP_RECORDER</span>
          <span className="text-xs text-slate-200 font-bold">
            {isRecording ? (
              <span className="text-rose-500 flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping" />
                RECORDING {formatTime(recordTime)} / 00:30
              </span>
            ) : videoUrl ? (
              <span className="text-cyan-400">CLIP EXPORT READY ✓</span>
            ) : (
              "IDLE (TAP RECORD TO START)"
            )}
          </span>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex items-center gap-2">
        {isRecording ? (
          <button
            onClick={stopRecording}
            className="px-3 py-1.5 bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 hover:border-rose-500 text-rose-450 rounded text-xs transition duration-150 flex items-center gap-1.5"
          >
            <Square className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            STOP_CLIP
          </button>
        ) : (
          <button
            onClick={startRecording}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 rounded text-xs transition duration-150 flex items-center gap-1.5"
          >
            <Video className="w-3.5 h-3.5 text-rose-500" />
            RECORD_ROAST
          </button>
        )}

        {videoUrl && !isRecording && (
          <a
            href={videoUrl}
            download="the_roommate_roast_clip.webm"
            className="px-3 py-1.5 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/50 hover:border-cyan-500 text-cyan-400 rounded text-xs transition duration-150 flex items-center gap-1.5 shadow-[0_0_10px_rgba(6,182,212,0.15)] animate-bounce"
          >
            <Download className="w-3.5 h-3.5" />
            EXPORT
          </a>
        )}
      </div>
    </div>
  );
}
