import React, { useEffect, useRef } from 'react';
import { initInkBleed, type InkBleedSession } from '../lib/inkBleedGl';

export interface InkPoint {
  x: number;
  y: number;
  isToLight: boolean;
}

interface InkBleedCanvasProps {
  activePoint: InkPoint | null;
  onThemeFlip: () => void;
  onAnimationEnd: () => void;
}

export const InkBleedCanvas: React.FC<InkBleedCanvasProps> = ({
  activePoint,
  onThemeFlip,
  onAnimationEnd
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const sessionRef = useRef<InkBleedSession | null>(null);

  useEffect(() => {
    if (!activePoint) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    if (!sessionRef.current) {
      sessionRef.current = initInkBleed(canvas);
    }

    const session = sessionRef.current;
    const { x, y, isToLight } = activePoint;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.opacity = '1';

    const maxDist = Math.hypot(
      Math.max(x, width - x),
      Math.max(y, height - y)
    );

    const duration = 720; // ms
    const startTime = performance.now();
    let animId: number;
    let flipped = false;

    // Per-click random seed and angle
    const seedX = Math.random() * 10;
    const seedY = Math.random() * 10;
    const angle = Math.random() * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    if (session) {
      const { gl, program, noiseTex, vao } = session;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program.program);
      gl.bindVertexArray(vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, noiseTex);
      gl.uniform1i(program.uniform('uNoise'), 0);

      gl.uniform1f(program.uniform('uCanvasScale'), dpr);
      gl.uniform2f(program.uniform('uRes'), canvas.width, canvas.height);
      gl.uniform2f(program.uniform('uCenter'), x, y);
      gl.uniform1f(program.uniform('uRef'), Math.max(width, height));
      gl.uniform2f(program.uniform('uSeed'), seedX, seedY);
      gl.uniformMatrix2fv(program.uniform('uSeedRot'), false, [cosA, sinA, -sinA, cosA]);
      gl.uniform1f(program.uniform('uTendril'), 1.35);
      gl.uniform1f(program.uniform('uNoiseScale'), 1.0);
      gl.uniform1f(program.uniform('uSoftness'), 1.4);
      gl.uniform1f(program.uniform('uDrift'), 0.85);

      // Ink colors: target theme background and pigment edge rim
      if (isToLight) {
        gl.uniform3f(program.uniform('uInkColor'), 0.984, 0.976, 0.961); // #fbf9f5
        gl.uniform3f(program.uniform('uRimColor'), 0.055, 0.647, 0.914); // cyan pigment rim
      } else {
        gl.uniform3f(program.uniform('uInkColor'), 0.012, 0.027, 0.071); // #030712
        gl.uniform3f(program.uniform('uRimColor'), 0.388, 0.400, 0.945); // indigo pigment rim
      }

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

      const renderGL = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);

        // Flip DOM under ink at 35% progress when click origin area is covered
        if (!flipped && progress >= 0.35) {
          flipped = true;
          onThemeFlip();
        }

        // Base radius with power3.out easing
        const eased = 1 - Math.pow(1 - progress, 3);
        const radius = eased * maxDist * 0.72;

        // Cleanup reach kicks in at 45% progress to guarantee complete corner coverage
        let cleanup = 0;
        if (progress > 0.45) {
          const cProg = (progress - 0.45) / 0.55;
          cleanup = Math.pow(cProg, 2) * maxDist * 0.45;
        }

        gl.uniform1f(program.uniform('uRadius'), radius);
        gl.uniform1f(program.uniform('uCleanup'), cleanup);
        gl.uniform1f(program.uniform('uTime'), elapsed / 1000);

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.drawArrays(gl.TRIANGLES, 0, 3);

        if (progress < 1) {
          animId = requestAnimationFrame(renderGL);
        } else {
          // Fade canvas out smoothly
          canvas.style.transition = 'opacity 0.12s ease-out';
          canvas.style.opacity = '0';
          setTimeout(() => {
            canvas.style.transition = '';
            onAnimationEnd();
          }, 120);
        }
      };

      animId = requestAnimationFrame(renderGL);
    } else {
      // 2D Canvas Fallback
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.scale(dpr, dpr);

      const render2D = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / duration);

        if (!flipped && progress >= 0.35) {
          flipped = true;
          onThemeFlip();
        }

        const eased = 1 - Math.pow(1 - progress, 3);
        const r = eased * maxDist * 1.1;

        ctx.clearRect(0, 0, width, height);
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fillStyle = isToLight ? '#fbf9f5' : '#030712';
        ctx.fill();

        if (progress < 1) {
          animId = requestAnimationFrame(render2D);
        } else {
          canvas.style.transition = 'opacity 0.12s ease-out';
          canvas.style.opacity = '0';
          setTimeout(() => {
            canvas.style.transition = '';
            onAnimationEnd();
          }, 120);
        }
      };

      animId = requestAnimationFrame(render2D);
    }

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [activePoint, onThemeFlip, onAnimationEnd]);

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
