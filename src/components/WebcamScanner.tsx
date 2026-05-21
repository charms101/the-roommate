'use client';

import React, { useRef, useEffect, useState } from 'react';
import { Camera, RefreshCw, AlertTriangle, ShieldAlert } from 'lucide-react';

interface WebcamScannerProps {
  onCVTrigger: (action: string) => void;
  userFaceCoords: { x: number; y: number } | null;
  setUserFaceCoords: (coords: { x: number; y: number } | null) => void;
}

export default function WebcamScanner({
  onCVTrigger,
  userFaceCoords,
  setUserFaceCoords,
}: WebcamScannerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [streamActive, setStreamActive] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [detectionStatus, setDetectionStatus] = useState('LOCAL SCANNING');
  
  // Environment and opt-in AI tracking states to prevent startups/crashes
  const [aiActive, setAiActive] = useState(false);
  const [aiSupported, setAiSupported] = useState(true);
  const [aiStatusReason, setAiStatusReason] = useState('');

  // Real-time telemetry states
  const [telemetry, setTelemetry] = useState({
    spineAngle: 180,
    motionIndex: 0,
    employability: 45.2,
    screentimeIndex: 12.4,
  });

  // Check environments upon mounting to determine AI feasibility
  useEffect(() => {
    const isVSCode = typeof navigator !== 'undefined' && 
      (navigator.userAgent.includes('Electron') || navigator.userAgent.includes('Code/'));
    const isSecure = typeof window !== 'undefined' && window.isSecureContext;
    
    if (isVSCode) {
      setAiSupported(false);
      setAiStatusReason('Blocked in VS Code Preview');
      setAiActive(false);
    } else if (!isSecure) {
      setAiSupported(false);
      setAiStatusReason('Requires localhost/HTTPS');
      setAiActive(false);
    } else {
      setAiSupported(true);
      setAiActive(false); // Default to off to prevent startup crashes
    }
  }, []);

  // Manual Trigger helper for easy social media recording
  const triggerAction = (action: string) => {
    onCVTrigger(action);
  };

  // 1. Initialize Webcam Stream (with robust resolution fallback & error details)
  useEffect(() => {
    let activeStream: MediaStream | null = null;
    
    // Autoplay bypass helper
    const resumeVideo = () => {
      if (videoRef.current && videoRef.current.paused && activeStream) {
        videoRef.current.play().catch(e => console.warn("Could not play video on user interaction:", e));
      }
    };

    async function startCamera() {
      try {
        if (typeof navigator === 'undefined') {
          throw new Error("Webcam API not supported in this context.");
        }

        // Detect VS Code/Electron environments to prevent renderer crashes
        const isVSCode = /electron/i.test(navigator.userAgent) || /code/i.test(navigator.userAgent);
        if (isVSCode) {
          throw new Error("Webcam disabled in VS Code preview sandbox.");
        }

        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
          throw new Error("Webcam API not supported in this context.");
        }
        
        let stream: MediaStream;
        try {
          // Attempt ideal constraints using {ideal} notation so browsers don't overconstrain and throw
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              width: { ideal: 480 },
              height: { ideal: 360 },
              facingMode: 'user'
            },
            audio: false,
          });
        } catch (constraintErr) {
          console.warn("Failed with ideal constraints, trying fallback video: true", constraintErr);
          // Fallback to basic video constraints
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          activeStream = stream;
          // Explicitly call play to guarantee stream starts decoding
          videoRef.current.play().catch(playErr => {
            console.warn("Failed to play video stream explicitly:", playErr);
          });
          setStreamActive(true);
          setErrorMessage(null);

          // Listen for global user clicks to bypass autoplay blocks
          window.addEventListener('click', resumeVideo);
          window.addEventListener('touchstart', resumeVideo);
        }
      } catch (err: any) {
        console.error("Camera access failed:", err);
        let errorMsg = "Webcam access denied. Fallback scanning mode active.";
        if (typeof window !== 'undefined' && !window.isSecureContext) {
          errorMsg = "Webcam requires a secure context (localhost or HTTPS) to function.";
        } else if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errorMsg = "Webcam permission denied. Please allow camera access in browser settings.";
        } else if (err.message) {
          errorMsg = `Webcam error: ${err.message}`;
        }
        setErrorMessage(errorMsg);
      }
    }
    startCamera();

    return () => {
      window.removeEventListener('click', resumeVideo);
      window.removeEventListener('touchstart', resumeVideo);
      if (activeStream) {
        try {
          activeStream.getTracks().forEach(track => track.stop());
        } catch (e) {
          console.warn("Error stopping camera tracks:", e);
        }
      }
    };
  }, []);

  // 2. Cyberpunk HUD overlay animation loop & MediaPipe loader
  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let frameCount = 0;
    
    // Pixel-difference motion tracker
    let prevFrameData: Uint8ClampedArray | null = null;
    let consecutiveNoMotion = 0;
    let consecutiveDoomscroll = 0;
    let consecutiveSlouch = 0;

    // Reuse a single offscreen canvas to prevent 60 FPS memory leak/tab crash
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = 80;
    tempCanvas.height = 60;
    const tempCtx = tempCanvas.getContext('2d');

    // Face coordinates tracking simulation / actual tracker fallback
    let currentFaceX = 0.5;
    let currentFaceY = 0.45;
    let targetFaceX = 0.5;
    let targetFaceY = 0.45;

    // Mouse movement listener for interactive cursor gazing when AI is off
    let lastMouseMoveTime = Date.now();
    const handleMouseMove = (e: MouseEvent) => {
      lastMouseMoveTime = Date.now();
      if (!aiActive) {
        // Normalize mouse coordinates to 0-1 relative to the browser window
        targetFaceX = 1 - (e.clientX / window.innerWidth); // Flipped representation
        targetFaceY = e.clientY / window.innerHeight;
      }
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Load MediaPipe from CDN dynamically
    let isMounted = true;
    let faceLandmarkerInstance: any = null;

    const loadMediaPipe = async () => {
      if (!aiActive) {
        setDetectionStatus('LOCAL SCANNING');
        return;
      }
      try {
        setDetectionStatus('LOADING AI...');
        
        // Import Tasks-Vision bundle dynamically
        // @ts-ignore
        const visionModule = await import(/* webpackIgnore: true */ "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
        
        if (!isMounted) return;
        
        const { FilesetResolver, FaceLandmarker } = visionModule;
        
        const vision = await FilesetResolver.forVisionTasks(
          "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );
        
        if (!isMounted) return;
        
        faceLandmarkerInstance = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
            delegate: "CPU"
          },
          runningMode: "VIDEO",
          numFaces: 1
        });
        
        if (!isMounted) return;
        setDetectionStatus('CALIBRATING...');
      } catch (e) {
        console.warn("Failed to initialize MediaPipe FaceLandmarker:", e);
        if (isMounted) {
          setDetectionStatus('DETECTION ERROR');
        }
      }
    };

    loadMediaPipe();

    const drawHUD = () => {
      frameCount++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;

      // Draw mirrored webcam stream onto HUD canvas if active (readyState >= 2 means frames are ready)
      if (streamActive && video.readyState >= 2) {
        ctx.save();
        ctx.translate(w, 0);
        ctx.scale(-1, 1); // Mirror
        ctx.drawImage(video, 0, 0, w, h);
        ctx.restore();

        // Feed frame to MediaPipe if initialized
        if (faceLandmarkerInstance && frameCount % 3 === 0) {
          try {
            const startTimeMs = performance.now();
            const result = faceLandmarkerInstance.detectForVideo(video, startTimeMs);
            if (result && result.faceLandmarks && result.faceLandmarks.length > 0) {
              const landmarks = result.faceLandmarks[0];
              const nose = landmarks[4];
              if (nose) {
                targetFaceX = nose.x;
                targetFaceY = nose.y;
              }
            }
          } catch (e) {
            console.warn("FaceLandmarker detection error:", e);
          }
        }
      } else {
        // Fallback hacker grid background
        ctx.fillStyle = '#060a0f';
        ctx.fillRect(0, 0, w, h);
        
        ctx.strokeStyle = 'rgba(0, 255, 128, 0.05)';
        ctx.lineWidth = 1;
        const grid = 20;
        for (let x = 0; x < w; x += grid) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, h);
          ctx.stroke();
        }
        for (let y = 0; y < h; y += grid) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }
      }

      // Smooth face tracker
      if (!aiActive && (Date.now() - lastMouseMoveTime > 3000)) {
        // Gently drift eyes in a scanning pattern when mouse is idle
        targetFaceX = 0.5 + Math.sin(Date.now() * 0.001) * 0.15;
        targetFaceY = 0.45 + Math.cos(Date.now() * 0.0007) * 0.1;
      }
      currentFaceX += (targetFaceX - currentFaceX) * 0.1;
      currentFaceY += (targetFaceY - currentFaceY) * 0.1;
      setUserFaceCoords({ x: currentFaceX, y: currentFaceY });

      // Holographic green/cyan tint
      ctx.fillStyle = 'rgba(0, 255, 128, 0.04)';
      ctx.fillRect(0, 0, w, h);

      // Draw scanner lines scan animation
      const scanY = (Date.now() * 0.12) % h;
      ctx.strokeStyle = 'rgba(0, 255, 200, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, scanY);
      ctx.lineTo(w, scanY);
      ctx.stroke();

      // Motion analysis from pixel difference
      let rawMotion = 0;
      if (streamActive && video.readyState >= 2) {
        try {
          ctx.save();
          if (tempCtx) {
            tempCtx.drawImage(video, 0, 0, 80, 60);
            const currentFrame = tempCtx.getImageData(0, 0, 80, 60).data;
            
            if (prevFrameData) {
              let diff = 0;
              for (let i = 0; i < currentFrame.length; i += 4) {
                const rDiff = Math.abs(currentFrame[i] - prevFrameData[i]);
                const gDiff = Math.abs(currentFrame[i+1] - prevFrameData[i+1]);
                const bDiff = Math.abs(currentFrame[i+2] - prevFrameData[i+2]);
                if (rDiff + gDiff + bDiff > 90) {
                  diff++;
                }
              }
              rawMotion = (diff / (80 * 60)) * 100;
            }
            prevFrameData = currentFrame;
          }
          ctx.restore();
        } catch (e) {
          // Cross origin fallback
        }
      } else {
        // Mock motion when camera inactive
        rawMotion = 1.0 + Math.sin(Date.now() * 0.002) * 0.8;
      }

      const smoothedMotion = Math.max(0, Math.min(100, rawMotion * 8));

      // Draw tracking boxes around detected face coordinates
      const facePxX = (1 - currentFaceX) * w; // Flipped representation
      const facePxY = currentFaceY * h;
      
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 255, 128, 0.8)';
      ctx.lineWidth = 1.5;
      ctx.shadowColor = 'rgba(0, 255, 128, 0.5)';
      ctx.shadowBlur = 8;

      // Draw crosshair at face
      ctx.beginPath();
      ctx.arc(facePxX, facePxY, 35, 0, Math.PI * 2);
      ctx.stroke();

      // Cyber corners on crosshair
      ctx.beginPath();
      ctx.moveTo(facePxX - 45, facePxY); ctx.lineTo(facePxX - 35, facePxY);
      ctx.moveTo(facePxX + 45, facePxY); ctx.lineTo(facePxX + 35, facePxY);
      ctx.moveTo(facePxX, facePxY - 45); ctx.lineTo(facePxX, facePxY - 35);
      ctx.moveTo(facePxX, facePxY + 45); ctx.lineTo(facePxX, facePxY + 35);
      ctx.stroke();

      // Scanner ID tag next to face
      ctx.fillStyle = 'rgba(0, 255, 128, 0.85)';
      ctx.font = '9px monospace';
      ctx.fillText(`TARGET_01: TARGETING`, facePxX + 45, facePxY - 20);
      ctx.fillText(`MOOD: SUSPECT`, facePxX + 45, facePxY - 8);
      ctx.fillText(`AURA: -${Math.round(400 + currentFaceY * 500)}`, facePxX + 45, facePxY + 4);
      ctx.restore();

      // Cyberpunk HUD Borders
      ctx.save();
      ctx.strokeStyle = 'rgba(0, 255, 128, 0.3)';
      ctx.lineWidth = 1;
      // Top-left corner
      ctx.beginPath(); ctx.moveTo(15, 30); ctx.lineTo(15, 15); ctx.lineTo(30, 15); ctx.stroke();
      // Top-right corner
      ctx.beginPath(); ctx.moveTo(w - 15, 30); ctx.lineTo(w - 15, 15); ctx.lineTo(w - 30, 15); ctx.stroke();
      // Bottom-left corner
      ctx.beginPath(); ctx.moveTo(15, h - 30); ctx.lineTo(15, h - 15); ctx.lineTo(30, h - 15); ctx.stroke();
      // Bottom-right corner
      ctx.beginPath(); ctx.moveTo(w - 15, h - 30); ctx.lineTo(w - 15, h - 15); ctx.lineTo(w - 30, h - 15); ctx.stroke();
      ctx.restore();

      // Update telemetry readouts in dashboard state
      if (frameCount % 10 === 0) {
        // Spine slouch increases as face coordinates dip down on Y-axis
        const computedSpine = Math.round(180 - currentFaceY * 90);
        const computedDoomscroll = currentFaceY > 0.65 ? Math.min(100, (currentFaceY - 0.5) * 200) : Math.max(0, 5 + Math.sin(frameCount) * 5);
        const employabilityVal = Math.max(0, Math.min(100, 100 - computedDoomscroll - (180 - computedSpine) * 0.8));

        setTelemetry({
          spineAngle: computedSpine,
          motionIndex: Math.round(smoothedMotion),
          employability: parseFloat(employabilityVal.toFixed(1)),
          screentimeIndex: parseFloat(computedDoomscroll.toFixed(1)),
        });

        // 3. AI CV State machine logic to trigger roommate reactions
        // Detect leaving room
        if (smoothedMotion < 1.0) {
          consecutiveNoMotion++;
          if (consecutiveNoMotion === 150) { // ~5 seconds of zero motion
            triggerAction('LEAVING');
            setDetectionStatus('AWOL / LEAVING');
          }
        } else {
          consecutiveNoMotion = 0;
        }

        // Detect dancing
        if (smoothedMotion > 65) {
          triggerAction('DANCING');
          setDetectionStatus('UNEMPLOYED MOVEMENT');
        }

        // Detect slouching
        if (computedSpine < 125) {
          consecutiveSlouch++;
          if (consecutiveSlouch >= 40) {
            triggerAction('SLOUCHING');
            setDetectionStatus('SPINE COLLAPSED');
            consecutiveSlouch = 0; // throttle
          }
        } else {
          consecutiveSlouch = 0;
        }

        // Detect doomscrolling (sustained looking down)
        if (computedDoomscroll > 75) {
          consecutiveDoomscroll++;
          if (consecutiveDoomscroll >= 50) {
            triggerAction('DOOMSCROLLING');
            setDetectionStatus('DOOMSCROLLING');
            consecutiveDoomscroll = 0;
          }
        } else {
          consecutiveDoomscroll = 0;
        }

        // Detect resting/sleeping
        if (currentFaceY > 0.75 && smoothedMotion < 3.0) {
          setDetectionStatus('DEPRESSED / SLEEPING');
          triggerAction('SLEEPING');
        }

        // Default state if nothing triggered
        if (consecutiveNoMotion === 0 && consecutiveDoomscroll === 0 && consecutiveSlouch === 0 && smoothedMotion <= 65) {
          if (smoothedMotion > 5 && smoothedMotion < 25) {
            setDetectionStatus('PRODUCTIVE CODER');
          } else {
            setDetectionStatus('EXISTING...');
          }
        }
      }

      animId = requestAnimationFrame(drawHUD);
    };

    drawHUD();

    return () => {
      isMounted = false;
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', handleMouseMove);
      if (faceLandmarkerInstance) {
        try {
          faceLandmarkerInstance.close();
        } catch (e) {
          console.warn("Error closing FaceLandmarker instance:", e);
        }
      }
    };
  }, [streamActive, aiActive, setUserFaceCoords]);

  return (
    <div className="flex flex-col h-full bg-slate-950 border border-emerald-500/30 rounded-lg overflow-hidden shadow-[0_0_15px_rgba(16,185,129,0.1)]">
      {/* HUD Header */}
      <div className="flex justify-between items-center px-4 py-2 bg-emerald-950/40 border-b border-emerald-500/20 text-[10px] font-mono tracking-widest text-emerald-400">
        <span className="flex items-center gap-1.5 animate-pulse">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
          CV FEED // SECURE_CAM_01
        </span>
        <span className="text-emerald-500/70">
          DETECT: {detectionStatus}
        </span>
      </div>

      {/* Screen Wrapper */}
      <div className="relative flex-1 bg-black min-h-[220px]">
        {errorMessage && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-slate-950/90 z-20">
            <ShieldAlert className="w-8 h-8 text-amber-500 mb-2 animate-bounce" />
            <p className="text-xs font-mono text-amber-500 mb-1">{errorMessage}</p>
            <p className="text-[10px] font-mono text-slate-500">
              Webcam unavailable. Interactive local simulation mode is fully active.
            </p>
          </div>
        )}

        {/* Real hidden video element (styled inside the viewport to keep frame decoding active on all browsers) */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.01,
            pointerEvents: 'none',
            zIndex: 0
          }}
        />

        {/* Cyberpunk HUD Canvas */}
        <canvas
          ref={canvasRef}
          width={400}
          height={300}
          className="w-full h-full block relative z-10"
        />

        {/* Cyberpunk AI Activation Toggle Overlay */}
        <div className="absolute bottom-3 right-3 z-10 flex gap-2">
          {aiSupported ? (
            <button
              onClick={() => setAiActive(!aiActive)}
              className={`px-2.5 py-1 text-[9px] font-mono rounded border transition-all duration-200 cursor-pointer ${
                aiActive
                  ? 'bg-emerald-950/80 border-emerald-500 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.3)] hover:bg-emerald-900/80'
                  : 'bg-slate-900/85 border-slate-700 text-slate-400 hover:text-slate-200 hover:border-slate-500 hover:bg-slate-800/85'
              }`}
            >
              {aiActive ? '🤖 NEURAL SCANNER: ONLINE' : '⚡ CALIBRATE NEURAL SCANNER (AI)'}
            </button>
          ) : (
            <div className="px-2.5 py-1 text-[9px] font-mono rounded border bg-slate-950/85 border-slate-800 text-slate-650 select-none">
              🤖 AI SCANNER: {aiStatusReason.toUpperCase()}
            </div>
          )}
        </div>
      </div>

      {/* Telemetry Panel */}
      <div className="grid grid-cols-2 gap-px bg-emerald-500/10 border-t border-emerald-500/20 text-xs font-mono">
        <div className="bg-slate-950/90 p-2.5">
          <div className="text-[9px] text-slate-500">SPINE_ANGLE</div>
          <div className={`text-base font-bold ${telemetry.spineAngle < 130 ? 'text-rose-500 animate-pulse' : 'text-emerald-400'}`}>
            {telemetry.spineAngle}° {telemetry.spineAngle < 130 ? '⚠ FOLDED' : '✓ ALIGNED'}
          </div>
        </div>
        <div className="bg-slate-950/90 p-2.5">
          <div className="text-[9px] text-slate-500">MOTION_INDEX</div>
          <div className="text-base font-bold text-cyan-400">
            {telemetry.motionIndex}% {telemetry.motionIndex > 60 ? '⚡ DANCE' : telemetry.motionIndex < 2 ? '💤 IDLE' : '⚙ WORK'}
          </div>
        </div>
        <div className="bg-slate-950/90 p-2.5">
          <div className="text-[9px] text-slate-500">DOOMSCROLL_RISK</div>
          <div className={`text-base font-bold ${telemetry.screentimeIndex > 70 ? 'text-amber-500 animate-pulse' : 'text-slate-300'}`}>
            {telemetry.screentimeIndex}% {telemetry.screentimeIndex > 70 ? '📱 DANGER' : '✓ SECURE'}
          </div>
        </div>
        <div className="bg-slate-950/90 p-2.5">
          <div className="text-[9px] text-slate-500">EMPLOYABILITY</div>
          <div className={`text-base font-bold ${telemetry.employability < 20 ? 'text-rose-600 animate-pulse' : 'text-emerald-500'}`}>
            {telemetry.employability}%
          </div>
        </div>
      </div>

      {/* Developer Roast Control Pad for Social Media Clips */}
      <div className="px-4 py-3 bg-slate-950 border-t border-emerald-500/10 flex flex-col gap-2">
        <div className="text-[9px] font-mono text-slate-500 tracking-wider">
          CLIP GENERATOR / FORCE REACTION (BYPASS SCANNERS)
        </div>
        <div className="grid grid-cols-3 gap-1.5 text-[9px] font-mono">
          <button
            onClick={() => triggerAction('SLOUCHING')}
            className="px-1.5 py-1 bg-red-950/50 hover:bg-red-950 border border-red-500/30 hover:border-red-500 text-red-400 rounded transition duration-150 text-center"
          >
            ROAST SPINE
          </button>
          <button
            onClick={() => triggerAction('DOOMSCROLLING')}
            className="px-1.5 py-1 bg-amber-950/50 hover:bg-amber-950 border border-amber-500/30 hover:border-amber-500 text-amber-400 rounded transition duration-150 text-center"
          >
            ROAST PHONE
          </button>
          <button
            onClick={() => triggerAction('DANCING')}
            className="px-1.5 py-1 bg-purple-950/50 hover:bg-purple-950 border border-purple-500/30 hover:border-purple-500 text-purple-400 rounded transition duration-150 text-center"
          >
            ROAST DANCE
          </button>
          <button
            onClick={() => triggerAction('SLEEPING')}
            className="px-1.5 py-1 bg-blue-950/50 hover:bg-blue-950 border border-blue-500/30 hover:border-blue-500 text-blue-400 rounded transition duration-150 text-center"
          >
            ROAST SLEEP
          </button>
          <button
            onClick={() => triggerAction('PRODUCTIVE')}
            className="px-1.5 py-1 bg-emerald-950/50 hover:bg-emerald-950 border border-emerald-500/30 hover:border-emerald-500 text-emerald-400 rounded transition duration-150 text-center"
          >
            GIVE PRAISE
          </button>
          <button
            onClick={() => triggerAction('DEPRESSED')}
            className="px-1.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 rounded transition duration-150 text-center"
          >
            MOCK CRYING
          </button>
        </div>
      </div>
    </div>
  );
}
