'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Send, MessageSquare } from 'lucide-react';

interface VoiceControllerProps {
  onSendMessage: (text: string) => void;
  isSpeaking: boolean;
}

export default function VoiceController({ onSendMessage, isSpeaking }: VoiceControllerProps) {
  // Start in listening mode by default so roommate listens automatically
  const [isListening, setIsListening] = useState(true);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  
  const recognitionRef = useRef<any>(null);
  const restartTimerRef = useRef<NodeJS.Timeout | null>(null);
  
  // Refs to avoid stale closures in event listeners
  const isSpeakingRef = useRef(isSpeaking);
  const isListeningRef = useRef(isListening);

  useEffect(() => {
    isSpeakingRef.current = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    isListeningRef.current = isListening;
  }, [isListening]);

  // 1. Initialize Speech Recognition instance once
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let SpeechRecognition: any = null;
    try {
      SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    } catch (err) {
      console.warn("Speech recognition property access restricted in this sandbox environment:", err);
    }

    if (!SpeechRecognition) {
      console.warn("Speech recognition not supported in this browser.");
      return;
    }

    let rec: any;
    try {
      rec = new SpeechRecognition();
    } catch (err) {
      console.warn("Failed to instantiate SpeechRecognition:", err);
      return;
    }

    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    rec.onstart = () => {
      setIsListening(true);
    };

    rec.onresult = (event: any) => {
      // Don't process user speech if roommate is talking
      if (isSpeakingRef.current) return;

      let finalResult = '';
      let interimResult = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalResult += event.results[i][0].transcript;
        } else {
          interimResult += event.results[i][0].transcript;
        }
      }

      if (interimResult) {
        setInterimTranscript(interimResult);
      }

      if (finalResult.trim()) {
        onSendMessage(finalResult.trim());
        setInterimTranscript('');
      }
    };

    rec.onerror = (event: any) => {
      if (event.error === 'no-speech') return;
      console.error("Speech recognition error:", event.error);
    };

    rec.onend = () => {
      setInterimTranscript('');
      // Auto-restart if we want continuous listening and roommate is NOT speaking
      if (isListeningRef.current && !isSpeakingRef.current) {
        restartTimerRef.current = setTimeout(() => {
          try {
            if (recognitionRef.current && isListeningRef.current && !isSpeakingRef.current) {
              recognitionRef.current.start();
            }
          } catch (e) {
            // Already started
          }
        }, 300);
      }
    };

    recognitionRef.current = rec;

    // Trigger initial start if we should be listening on mount
    if (isListeningRef.current && !isSpeakingRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.warn("Microphone start blocked on mount; user interaction required.", e);
      }
    }

    return () => {
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      if (recognitionRef.current) {
        recognitionRef.current.onend = null;
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
    };
  }, [onSendMessage]);

  // 2. Start/Stop Speech Recognition reactively when isListening or isSpeaking changes
  useEffect(() => {
    if (!recognitionRef.current) return;

    if (isListening && !isSpeaking) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        // Already started or busy
      }
    } else {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Already stopped
      }
    }
  }, [isListening, isSpeaking]);

  // Handle manual start/stop microphone listening
  const toggleListening = () => {
    if (!recognitionRef.current) {
      alert("Speech recognition is not supported on this browser. Use the keyboard input instead!");
      setShowTextInput(true);
      return;
    }

    setIsListening(prev => !prev);
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      onSendMessage(textInput.trim());
      setTextInput('');
    }
  };

  return (
    <div className="flex flex-col gap-3 w-full bg-slate-950/80 border border-slate-800 rounded-xl p-4 shadow-[0_4px_25px_rgba(0,0,0,0.4)] backdrop-blur-md relative overflow-hidden">
      
      {/* Audio Wave Visualizer Background */}
      <div className="absolute inset-x-0 bottom-0 h-[6px] bg-slate-900 overflow-hidden flex items-end">
        {isListening && (
          <div className="w-full flex justify-between h-full px-1">
            {Array.from({ length: 40 }).map((_, i) => {
              const delay = i * 0.05;
              const height = isSpeaking ? 'h-full bg-pink-500' : 'h-3/4 bg-emerald-500';
              return (
                <div
                  key={i}
                  className={`w-[2px] rounded-t-sm transition-all duration-300 animate-[bounce_1.2s_infinite] ${height}`}
                  style={{
                    animationDelay: `${delay}s`,
                    animationDuration: isSpeaking ? '0.6s' : '1.4s',
                  }}
                />
              );
            })}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-4">
        {/* Left Side: Mic status or transcription indicator */}
        <div className="flex-1 min-h-[40px] flex items-center">
          {isSpeaking ? (
            <p className="text-xs font-mono text-pink-400 animate-pulse italic">
              Roommate is speaking...
            </p>
          ) : interimTranscript ? (
            <p className="text-xs font-mono text-emerald-400 italic">
              “{interimTranscript}”
            </p>
          ) : isListening ? (
            <p className="text-xs font-mono text-slate-400 animate-pulse">
              Listening continuously... Speak naturally
            </p>
          ) : (
            <p className="text-xs font-mono text-slate-500">
              Microphone muted. Tap mic to wake up roommate.
            </p>
          )}
        </div>

        {/* Right Side: Action buttons */}
        <div className="flex items-center gap-2">
          {/* Keyboard Toggle */}
          <button
            onClick={() => setShowTextInput(!showTextInput)}
            className={`p-2.5 rounded-lg border transition duration-200 ${
              showTextInput
                ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-400 shadow-[0_0_10px_rgba(6,182,212,0.15)]'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
            }`}
            title="Chat via Keyboard"
          >
            <MessageSquare className="w-4 h-4" />
          </button>

          {/* Mic Button */}
          <button
            onClick={toggleListening}
            className={`p-3 rounded-full border flex items-center justify-center transition-all duration-300 ${
              isListening
                ? 'bg-rose-950/40 border-rose-500/50 text-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)] animate-pulse'
                : 'bg-emerald-950/40 border-emerald-500/30 text-emerald-500 hover:bg-emerald-950 hover:border-emerald-500/60 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]'
            }`}
            title={isListening ? "Mute Microphone" : "Unmute Microphone"}
          >
            {isListening ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Slide-out Text Input Form */}
      {showTextInput && (
        <form onSubmit={handleSendText} className="flex gap-2 items-center border-t border-slate-800/80 pt-3 mt-1 animate-[fadeIn_0.2s_ease-out]">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type a message (e.g., 'I am going to study' or 'Roast my GPA')..."
            className="flex-1 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-500/50 focus:ring-1 focus:ring-cyan-500/20"
          />
          <button
            type="submit"
            className="p-2 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 hover:border-cyan-500 text-cyan-400 hover:text-cyan-200 rounded-lg transition duration-150 flex items-center justify-center"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      )}

      {/* Animation utility */}
      <style jsx global>{`
        @keyframes bounce {
          0%, 100% { transform: scaleY(0.2); }
          50% { transform: scaleY(1); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-5px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
