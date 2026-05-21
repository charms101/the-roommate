'use client';

import React, { useRef, useEffect, useState } from 'react';

interface RoommateRendererProps {
  mood: 'disappointed' | 'chaotic' | 'supportive' | 'proud' | 'emotionally unavailable' | 'concerned' | 'judgmental';
  isSpeaking: boolean;
  userFaceCoords: { x: number; y: number } | null; // Coordinates from 0 to 1
  isLockedIn: boolean;
}

class SandParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  maxLife: number;
  life: number;
  color: string;

  constructor(x: number, y: number, color: string) {
    this.x = x + (Math.random() - 0.5) * 60;
    this.y = y + (Math.random() - 0.5) * 150;
    this.vx = (Math.random() - 0.5) * 0.6;
    this.vy = -Math.random() * 1.2 - 0.3;
    this.size = Math.random() * 3 + 1;
    this.maxLife = Math.random() * 80 + 40;
    this.life = this.maxLife;
    this.alpha = Math.random() * 0.6 + 0.4;
    this.color = color;
  }

  update() {
    this.x += this.vx + Math.sin(this.life * 0.05) * 0.2;
    this.y += this.vy;
    this.life--;
    this.alpha = (this.life / this.maxLife) * 0.7;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.fillStyle = this.color;
    ctx.globalAlpha = this.alpha;
    ctx.shadowColor = this.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export default function RoommateRenderer({
  mood,
  isSpeaking,
  userFaceCoords,
  isLockedIn,
}: RoommateRendererProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 600 });
  const speechVolumeRef = useRef<number>(0);

  // Resize canvas to container
  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight,
        });
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Update speech volume simulator
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSpeaking) {
      interval = setInterval(() => {
        speechVolumeRef.current = Math.random() * 20 + 5;
      }, 80);
    } else {
      speechVolumeRef.current = 0;
    }
    return () => clearInterval(interval);
  }, [isSpeaking]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    const particles: SandParticle[] = [];

    // Character state trackers for smooth transitions
    let breathPhase = 0;
    let eyeBlinkTimer = 0;
    let eyeBlinkState = 0; // 0 = open, 1 = closing, 2 = opening

    // Load character image
    const charImage = new Image();
    charImage.src = '/assets/roommate.png';
    let imageLoaded = charImage.complete;
    charImage.onload = () => {
      imageLoaded = true;
    };

    const getMoodEyeColor = () => {
      switch (mood) {
        case 'supportive':
        case 'proud':
          return { base: '#ff80ab', glow: 'rgba(255, 128, 171, 0.6)' }; // Soft pink
        case 'chaotic':
          return { base: '#d500f9', glow: 'rgba(213, 0, 249, 0.6)' }; // Neon purple
        case 'concerned':
          return { base: '#ffab40', glow: 'rgba(255, 171, 64, 0.6)' }; // Orange
        case 'disappointed':
        case 'judgmental':
          return { base: '#2979ff', glow: 'rgba(41, 121, 255, 0.6)' }; // Deep Blue
        case 'emotionally unavailable':
          return { base: '#78909c', glow: 'rgba(120, 144, 156, 0.4)' }; // Muted Slate
        default:
          return { base: '#64ffda', glow: 'rgba(100, 255, 218, 0.5)' }; // Glowing Cyan
      }
    };

    const render = () => {
      // Clear canvas with transparent background
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      const eyeColors = getMoodEyeColor();

      // Slouching depth based on mood & lock-in state
      let slouchMultiplier = 1.0;
      if (mood === 'disappointed' || mood === 'judgmental') slouchMultiplier = 1.05;
      if (mood === 'emotionally unavailable') slouchMultiplier = 1.1;
      if (isLockedIn) slouchMultiplier = 0.95;

      // Smooth breath oscillation
      breathPhase += 0.025;
      const breathOffset = Math.sin(breathPhase) * 4;

      // Fit height and width to canvas
      const height = Math.max(1, dimensions.height * 0.95);
      const width = Math.max(1, (736 / 981) * height);
      const x = (dimensions.width - width) / 2;
      // Apply vertical shift from breathing and slouching
      const y = dimensions.height - height + breathOffset + (slouchMultiplier - 1.0) * height * 0.1;

      // Draw character image
      if (imageLoaded) {
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetY = 5;
        ctx.drawImage(charImage, x, y, width, height);
        ctx.restore();
      } else {
        // Draw loading spinner or message
        ctx.fillStyle = '#64ffda';
        ctx.font = '12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('ESTABLISHING TELEMETRY CONNECTION...', dimensions.width / 2, dimensions.height / 2);
      }

      // Eye coordinates relative to character width and height
      const leftEyeCanvasX = x + width * 0.4660;
      const rightEyeCanvasX = x + width * 0.5312;
      const eyeCanvasY = y + height * 0.1386;

      const faceCenterX = x + width * 0.50;

      // Emit sand particles
      if (imageLoaded) {
        if (Math.random() < 0.15) {
          particles.push(new SandParticle(faceCenterX, eyeCanvasY + height * 0.15, eyeColors.base));
        }
        if (Math.random() < 0.1) {
          particles.push(new SandParticle(faceCenterX - width * 0.25, eyeCanvasY + height * 0.35, eyeColors.base));
        }
        if (Math.random() < 0.1) {
          particles.push(new SandParticle(faceCenterX + width * 0.25, eyeCanvasY + height * 0.35, eyeColors.base));
        }
      }

      particles.forEach((p, idx) => {
        p.update();
        p.draw(ctx);
        if (p.life <= 0) {
          particles.splice(idx, 1);
        }
      });

      if (imageLoaded) {
        // Calculate look tracking offset
        let eyeDx = 0;
        let eyeDy = 0;
        if (userFaceCoords) {
          const lookTargetX = (1 - userFaceCoords.x) * dimensions.width;
          const lookTargetY = userFaceCoords.y * dimensions.height;
          
          const angle = Math.atan2(lookTargetY - eyeCanvasY, lookTargetX - faceCenterX);
          const maxDist = width * 0.015;
          const dist = Math.min(maxDist, Math.hypot(lookTargetX - faceCenterX, lookTargetY - eyeCanvasY) * 0.012);
          eyeDx = Math.cos(angle) * dist;
          eyeDy = Math.sin(angle) * dist;
        } else {
          eyeDx = Math.sin(Date.now() * 0.001) * (width * 0.004);
          eyeDy = Math.cos(Date.now() * 0.0008) * (width * 0.0015);
        }

        const eyeW = width * 0.046;
        const eyeH = height * 0.021;

        // Cover the original static eyes
        ctx.fillStyle = '#f8ac8c';
        ctx.beginPath();
        ctx.ellipse(leftEyeCanvasX, eyeCanvasY, eyeW * 1.12, eyeH * 1.12, 0, 0, Math.PI * 2);
        ctx.ellipse(rightEyeCanvasX, eyeCanvasY, eyeW * 1.12, eyeH * 1.12, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eye Blink State Machine
        eyeBlinkTimer++;
        if (eyeBlinkState === 0 && eyeBlinkTimer > 180 && Math.random() < 0.05) {
          eyeBlinkState = 1;
        }

        let eyeScaleY = 1.0;
        if (eyeBlinkState === 1) {
          eyeScaleY = Math.max(0, eyeScaleY - 0.25);
          if (eyeScaleY <= 0) eyeBlinkState = 2;
        } else if (eyeBlinkState === 2) {
          eyeScaleY = Math.min(1.0, eyeScaleY + 0.25);
          if (eyeScaleY >= 1.0) {
            eyeBlinkState = 0;
            eyeBlinkTimer = 0;
          }
        }

        if (eyeScaleY <= 0.15) {
          // Closed eyes lashes
          ctx.strokeStyle = '#2b1b17';
          ctx.lineWidth = 3.5;
          ctx.lineCap = 'round';
          
          ctx.beginPath();
          ctx.moveTo(leftEyeCanvasX - eyeW * 1.1, eyeCanvasY);
          ctx.quadraticCurveTo(leftEyeCanvasX, eyeCanvasY + 3, leftEyeCanvasX + eyeW * 1.1, eyeCanvasY);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(rightEyeCanvasX - eyeW * 1.1, eyeCanvasY);
          ctx.quadraticCurveTo(rightEyeCanvasX, eyeCanvasY + 3, rightEyeCanvasX + eyeW * 1.1, eyeCanvasY);
          ctx.stroke();
        } else {
          // Eye whites (sclera)
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(leftEyeCanvasX, eyeCanvasY, eyeW, eyeH * eyeScaleY, 0, 0, Math.PI * 2);
          ctx.ellipse(rightEyeCanvasX, eyeCanvasY, eyeW, eyeH * eyeScaleY, 0, 0, Math.PI * 2);
          ctx.fill();

          // Iris coordinates (shifted by tracking)
          const leftIrisX = leftEyeCanvasX + eyeDx;
          const leftIrisY = eyeCanvasY + eyeDy * eyeScaleY;
          const rightIrisX = rightEyeCanvasX + eyeDx;
          const rightIrisY = eyeCanvasY + eyeDy * eyeScaleY;
          const irisR = eyeH * 0.9;

          // Draw Irises (dark brown)
          ctx.fillStyle = '#2b1b17';
          ctx.beginPath();
          ctx.ellipse(leftIrisX, leftIrisY, irisR * 1.2, irisR * 1.45 * eyeScaleY, 0, 0, Math.PI * 2);
          ctx.ellipse(rightIrisX, rightIrisY, irisR * 1.2, irisR * 1.45 * eyeScaleY, 0, 0, Math.PI * 2);
          ctx.fill();

          // Draw Glowing Cyber Rings (AI mood tracker)
          ctx.save();
          ctx.strokeStyle = eyeColors.base;
          ctx.lineWidth = 1.5;
          ctx.shadowColor = eyeColors.base;
          ctx.shadowBlur = 6;
          
          ctx.beginPath();
          ctx.ellipse(leftIrisX, leftIrisY, irisR * 0.8, irisR * 0.95 * eyeScaleY, 0, 0, Math.PI * 2);
          ctx.ellipse(rightIrisX, rightIrisY, irisR * 0.8, irisR * 0.95 * eyeScaleY, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();

          // Draw Pupils (black)
          ctx.fillStyle = '#050302';
          ctx.beginPath();
          ctx.ellipse(leftIrisX, leftIrisY, irisR * 0.45, irisR * 0.55 * eyeScaleY, 0, 0, Math.PI * 2);
          ctx.ellipse(rightIrisX, rightIrisY, irisR * 0.45, irisR * 0.55 * eyeScaleY, 0, 0, Math.PI * 2);
          ctx.fill();

          // Draw highlights (glossy reflections)
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(leftIrisX - irisR * 0.35, leftIrisY - irisR * 0.35 * eyeScaleY, irisR * 0.25, 0, Math.PI * 2);
          ctx.arc(rightIrisX - irisR * 0.35, rightIrisY - irisR * 0.35 * eyeScaleY, irisR * 0.25, 0, Math.PI * 2);
          ctx.fill();

          // Draw thick upper eyelashes
          ctx.strokeStyle = '#2b1b17';
          ctx.lineWidth = 3.5;
          ctx.lineCap = 'round';
          
          ctx.beginPath();
          ctx.moveTo(leftEyeCanvasX - eyeW * 1.15, eyeCanvasY - eyeH * 0.2);
          ctx.quadraticCurveTo(leftEyeCanvasX, eyeCanvasY - eyeH * 1.25, leftEyeCanvasX + eyeW * 1.15, eyeCanvasY - eyeH * 0.2);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(rightEyeCanvasX - eyeW * 1.15, eyeCanvasY - eyeH * 0.2);
          ctx.quadraticCurveTo(rightEyeCanvasX, eyeCanvasY - eyeH * 1.25, rightEyeCanvasX + eyeW * 1.15, eyeCanvasY - eyeH * 0.2);
          ctx.stroke();
        }

        // Draw mouth (deforms to speak)
        const mouthCanvasX = x + width * 0.5013;
        const mouthCanvasY = y + height * 0.1692;
        const mouthW = width * 0.025;
        
        // Cover original mouth first
        ctx.fillStyle = '#f8ac8c';
        ctx.beginPath();
        ctx.ellipse(mouthCanvasX, mouthCanvasY, mouthW * 1.1, mouthW * 0.7, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#2b1b17';
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';

        const voiceVol = speechVolumeRef.current;

        if (isSpeaking) {
          // Open mouth representing speech amplitude (guaranteed non-negative to prevent IndexSizeError)
          const speakAmt = Math.max(0.1, Math.sin(Date.now() * 0.05) * voiceVol * 0.2 + 1.5);
          ctx.fillStyle = '#1e110d';
          ctx.beginPath();
          ctx.ellipse(mouthCanvasX, mouthCanvasY, mouthW * 0.5, speakAmt, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        } else {
          // Smiley/neutral/frowny line based on mood
          let curveY = 1.0;
          if (mood === 'supportive' || mood === 'proud') curveY = -1.5;
          if (mood === 'disappointed' || mood === 'judgmental' || mood === 'concerned') curveY = 1.5;

          ctx.beginPath();
          ctx.moveTo(mouthCanvasX - mouthW * 0.6, mouthCanvasY);
          ctx.quadraticCurveTo(mouthCanvasX, mouthCanvasY + curveY, mouthCanvasX + mouthW * 0.6, mouthCanvasY);
          ctx.stroke();
        }
      }

      // Loop animation
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [dimensions, mood, isSpeaking, userFaceCoords, isLockedIn]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full flex items-center justify-center overflow-hidden"
      style={{
        backgroundImage: 'url(/assets/dorm_background.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Dark tint overlay for late night CS dorm energy */}
      <div className="absolute inset-0 bg-black/40 backdrop-brightness-75 pointer-events-none" />

      {/* Cyberpunk grid overlays */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0)_20%,rgba(0,0,0,0.85)_100%)] pointer-events-none" />

      {/* Canvas for Roommate */}
      <canvas
        ref={canvasRef}
        width={dimensions.width}
        height={dimensions.height}
        className="relative z-10 block pointer-events-none transition-transform duration-500 ease-out"
        style={{
          filter: mood === 'chaotic' 
            ? 'drop-shadow(0 0 10px rgba(213,0,249,0.25))' 
            : mood === 'supportive' 
            ? 'drop-shadow(0 0 8px rgba(255,128,171,0.2))'
            : 'none',
        }}
      />

      {/* Ambient dorm light flickers */}
      <div className={`absolute inset-0 z-0 bg-cyan-500/5 mix-blend-color-dodge transition-opacity duration-[1500ms] pointer-events-none ${
        mood === 'chaotic' ? 'opacity-80' : 'opacity-10'
      }`} />
      
      {/* Glitch Overlay for Chaotic Mode */}
      {mood === 'chaotic' && (
        <div className="absolute inset-0 z-30 opacity-[0.06] bg-cyan-900 bg-cover pointer-events-none mix-blend-difference select-none animate-pulse">
          <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%]" />
        </div>
      )}
    </div>
  );
}
