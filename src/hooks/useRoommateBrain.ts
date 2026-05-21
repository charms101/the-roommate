'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { getVoiceResponse, RoommateResponse, IDLE_ROASTS, INTRO_ROASTS, WEBCAM_ROASTS } from '../utils/roommateResponses';

interface ChatMessage {
  id: string;
  sender: 'user' | 'roommate';
  text: string;
  timestamp: Date;
  mood?: string;
}

export function useRoommateBrain() {
  const [mood, setMood] = useState<RoommateResponse['mood']>('judgmental');
  const [aura, setAura] = useState(1000);
  const [subtitles, setSubtitles] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  const [apiKey, setApiKey] = useState<string>('');
  const [isCloudMode, setIsCloudMode] = useState(false);
  const [isLockedIn, setIsLockedIn] = useState(false);
  const [recentEvents, setRecentEvents] = useState<string[]>([]);
  const [systemAlert, setSystemAlert] = useState<string | null>(null);

  const idleTimerRef = useRef<NodeJS.Timeout | null>(null);
  const triggerThrottleRef = useRef<Record<string, number>>({});

  // 1. Load API Key from localStorage safely
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const storedKey = localStorage.getItem('ROOMMATE_OPENAI_KEY');
        if (storedKey) {
          setApiKey(storedKey);
          setIsCloudMode(true);
        }
      } catch (e) {
        console.warn("localStorage access denied in this environment:", e);
      }
    }
  }, []);

  const updateApiKey = (key: string) => {
    if (typeof window !== 'undefined') {
      try {
        if (key.trim()) {
          localStorage.setItem('ROOMMATE_OPENAI_KEY', key);
          setApiKey(key);
          setIsCloudMode(true);
        } else {
          localStorage.removeItem('ROOMMATE_OPENAI_KEY');
          setApiKey('');
          setIsCloudMode(false);
        }
      } catch (e) {
        console.warn("localStorage modify denied in this environment:", e);
        // Fallback: update in-memory state anyway
        if (key.trim()) {
          setApiKey(key);
          setIsCloudMode(true);
        } else {
          setApiKey('');
          setIsCloudMode(false);
        }
      }
    }
  };

  // 2. TTS Voice Synthesizer (Sarcastic, slow, monotone, with sandbox safety fallback)
  const speak = useCallback((text: string) => {
    if (typeof window === 'undefined') return;

    try {
      if (!window.speechSynthesis) {
        throw new Error("SpeechSynthesis not supported on this device/browser.");
      }

      // Stop speaking currently
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Slow down pitch and speed for sleepy monotone
      utterance.pitch = 0.55; // Sarcastic low pitch
      utterance.rate = 0.82;  // Sleepy drawl
      
      // Attempt to pick a premium/deep english voice if available
      const voices = window.speechSynthesis.getVoices();
      const targetVoice = voices.find(v => 
        v.lang.startsWith('en') && 
        (v.name.includes('Google') || v.name.includes('Natural') || v.name.includes('Premium'))
      );
      if (targetVoice) utterance.voice = targetVoice;

      utterance.onstart = () => {
        setIsSpeaking(true);
        setSubtitles(text);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
      };
      utterance.onerror = (err) => {
        console.warn("SpeechSynthesisUtterance error:", err);
        setIsSpeaking(false);
      };

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn("SpeechSynthesis failed to speak (likely blocked or unsupported in this sandbox):", err);
      // Fallback: still show subtitles so user can read what roommate is saying!
      setSubtitles(text);
      setIsSpeaking(true);
      const readingDuration = Math.min(6000, Math.max(2500, text.length * 55));
      setTimeout(() => {
        setIsSpeaking(false);
      }, readingDuration);
    }
  }, []);

  // 3. Central Response Handler (Local matching or OpenAI backend)
  const triggerResponse = useCallback(async (userText: string) => {
    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: userText,
      timestamp: new Date(),
    };
    setChatLog(prev => [...prev.slice(-30), userMsg]);

    let responseText = '';
    let responseMood: RoommateResponse['mood'] = 'judgmental';
    let auraDiff = 0;

    if (isCloudMode && apiKey) {
      try {
        setSubtitles('Thinking...');
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: userText,
            key: apiKey,
            mood: mood,
            recentEvents: recentEvents.slice(-5),
            aura: aura
          }),
        });

        if (!response.ok) {
          throw new Error('API failed');
        }

        const data = await response.json();
        responseText = data.reply;
        responseMood = data.mood || 'judgmental';
        auraDiff = data.auraChange || -20;
      } catch (err) {
        console.warn("OpenAI API call failed, falling back to local brain", err);
        const local = getVoiceResponse(userText, chatLog);
        responseText = local.text;
        responseMood = local.mood;
        auraDiff = local.auraChange;
      }
    } else {
      // Local Mode matching
      const local = getVoiceResponse(userText, chatLog);
      responseText = local.text;
      responseMood = local.mood;
      auraDiff = local.auraChange;
    }

    // Update States
    setMood(responseMood);
    setAura(prev => Math.max(0, prev + auraDiff));
    speak(responseText);

    const roommateMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'roommate',
      text: responseText,
      timestamp: new Date(),
      mood: responseMood,
    };
    setChatLog(prev => [...prev, roommateMsg]);
  }, [isCloudMode, apiKey, speak, mood, recentEvents, aura]);

  // 4. Handle Webcam CV triggers (interrupts immediately if needed)
  const handleCVTrigger = useCallback((action: string) => {
    const now = Date.now();
    const throttleTime = triggerThrottleRef.current[action] || 0;
    
    // Throttle triggers to prevent rapid voice spam
    if (now - throttleTime < 8000) return;
    triggerThrottleRef.current[action] = now;

    // Log CV event
    setRecentEvents(prev => [...prev.slice(-15), `${new Date().toLocaleTimeString()}: ${action}`]);

    // Select dynamic response from responses file
    const responsePool = IDLE_ROASTS; // fallback
    const matchedPool = WEBCAM_ROASTS[action];
    
    if (matchedPool && matchedPool.length > 0) {
      const select = matchedPool[Math.floor(Math.random() * matchedPool.length)];
      
      // Update state immediately
      setMood(select.mood);
      setAura(prev => Math.max(0, prev + select.auraChange));

      // Visual Special Alerts
      if (action === 'SLOUCHING') setSystemAlert('SPINE FAILURE');
      if (action === 'DOOMSCROLLING') setSystemAlert('DOPAMINE DANGER');
      if (action === 'DANCING') setSystemAlert('UNEMPLOYMENT INBOUND');
      if (action === 'SLEEPING') setSystemAlert('MEDICALLY CONCERNING');
      
      setTimeout(() => setSystemAlert(null), 3000);

      // Lock-in triggers special state changes
      if (action === 'PRODUCTIVE') {
        setIsLockedIn(true);
      } else if (action === 'DOOMSCROLLING' || action === 'SLEEPING' || action === 'LEAVING') {
        setIsLockedIn(false);
      }

      // Interrupt roommate to roast user immediately
      speak(select.text);

      const roommateMsg: ChatMessage = {
        id: Math.random().toString(),
        sender: 'roommate',
        text: select.text,
        timestamp: new Date(),
        mood: select.mood,
      };
      setChatLog(prev => [...prev, roommateMsg]);
    }
  }, [speak]);

  // 5. Idle Chat and Greetings Timer
  useEffect(() => {
    // Say hello on initialization
    const welcome = setTimeout(() => {
      const idx = Math.floor(Math.random() * INTRO_ROASTS.length);
      const roast = INTRO_ROASTS[idx];
      setMood(roast.mood);
      speak(roast.text);
      setChatLog([{
        id: 'welcome',
        sender: 'roommate',
        text: roast.text,
        timestamp: new Date(),
        mood: roast.mood,
      }]);
    }, 1500);

    return () => clearTimeout(welcome);
  }, [speak]);

  // Setup idle roasting timer
  useEffect(() => {
    const resetIdleTimer = () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        // Trigger idle roast
        const idx = Math.floor(Math.random() * IDLE_ROASTS.length);
        const roast = IDLE_ROASTS[idx];
        setMood(roast.mood);
        setAura(prev => Math.max(0, prev + roast.auraChange));
        speak(roast.text);
        setChatLog(prev => [...prev, {
          id: Math.random().toString(),
          sender: 'roommate',
          text: roast.text,
          timestamp: new Date(),
          mood: roast.mood,
        }]);
      }, 40000); // Roast every 40s of silence
    };

    resetIdleTimer();

    // Listen to changes in logs
    if (chatLog.length > 0) {
      resetIdleTimer();
    }

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [chatLog, speak]);

  return {
    mood,
    aura,
    setAura,
    subtitles,
    isSpeaking,
    chatLog,
    isCloudMode,
    isLockedIn,
    setIsLockedIn,
    apiKey,
    updateApiKey,
    triggerResponse,
    handleCVTrigger,
    systemAlert,
    recentEvents
  };
}
