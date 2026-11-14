import React, { useEffect, useRef } from 'react';

export interface InkPoint {
  x: number;
  y: number;
}

interface InkBleedCanvasProps {
  activePoint: InkPoint | null;
  isToLight: boolean;
  onAnimationEnd: () => void;
}

export const InkBleedCanvas: React.FC<InkBleedCanvasProps> = ({
  activePoint,
  isToLight,
  onAnimationEnd
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!activePoint) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const { x, y } = activePoint;
    const maxRadius = Math.hypot(
      Math.max(x, width - x),
      Math.max(y, height - y)
    ) * 1.05;

    // Generate organic tendrils for ink bleeding
    const rayCount = 48;
    const rayJitters = Array.from({ length: rayCount }, () => 0.8 + Math.random() * 0.45);

    let progress = 0;
    const duration = 650; // ms
    const startTime = performance.now();
    let animId: number;

    const inkBaseColor = isToLight ? '#fbf9f5' : '#030712';
    const rimAccentColor = isToLight ? 'rgba(14, 165, 233, 0.45)' : 'rgba(99, 102, 241, 0.5)';

    const render = (now: number) => {
      const elapsed = now - startTime;
      progress = Math.min(1, elapsed / duration);

      // Power3 out easing
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentRadius = eased * maxRadius;

      ctx.clearRect(0, 0, width, height);

      // Draw organic ink contour
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < rayCount; i++) {
        const angle = (i / rayCount) * Math.PI * 2;
        const jitter = rayJitters[i];
        // As radius grows, organic lobes branch outward
        const r = currentRadius * (0.85 + 0.15 * Math.sin(angle * 7 + progress * 2)) * jitter;
        const px = x + Math.cos(angle) * r;
        const py = y + Math.sin(angle) * r;

        if (i === 0) {
          ctx.moveTo(px, py);
        } else {
          ctx.lineTo(px, py);
        }
      }
      ctx.closePath();

      // Ink mass
      ctx.fillStyle = inkBaseColor;
      ctx.shadowColor = rimAccentColor;
      ctx.shadowBlur = 30 * (1 - progress * 0.5);
      ctx.fill();

      // Fibrous ink perimeter ring
      ctx.strokeStyle = rimAccentColor;
      ctx.lineWidth = 4 * (1 - progress);
      ctx.stroke();
      ctx.restore();

      if (progress < 1) {
        animId = requestAnimationFrame(render);
      } else {
        ctx.clearRect(0, 0, width, height);
        onAnimationEnd();
      }
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [activePoint, isToLight, onAnimationEnd]);

  if (!activePoint) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[999999]"
      style={{ width: '100vw', height: '100vh' }}
      aria-hidden="true"
    />
  );
};
