import { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: 'violet' | 'cyan' | 'lime';
}

export function NeuralCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const { theme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let resizeTimer: number | null = null;
    let isVisible = true;
    let isTabVisible = !document.hidden;
    let nodes: NodePoint[] = [];
    const pointer = { x: -9999, y: -9999, active: false };

    const initNodes = () => {
      const count = Math.min(72, Math.max(28, Math.floor((width * height) / 21000)));
      nodes = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        radius: i % 9 === 0 ? 2.6 : i % 3 === 0 ? 1.9 : 1.35,
        hue: i % 11 === 0 ? 'lime' : i % 2 === 0 ? 'violet' : 'cyan',
      }));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initNodes();
    };

    const isDark = theme === 'dark';
    const maxDist = 155;
    const maxDistSq = maxDist * maxDist;
    const pointerMaxDist = 175;
    const pointerMaxDistSq = pointerMaxDist * pointerMaxDist;

    const draw = (time: number) => {
      rafId = 0;
      ctx.clearRect(0, 0, width, height);

      // Update positions unless reduced motion
      if (!prefersReduced) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < -10) n.x = width + 10;
          if (n.x > width + 10) n.x = -10;
          if (n.y < -10) n.y = height + 10;
          if (n.y > height + 10) n.y = -10;

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < 26000 && distSq > 4) {
              const force = 0.00018 * (1 - distSq / 26000);
              n.vx += dx * force;
              n.vy += dy * force;
              const speed = Math.hypot(n.vx, n.vy);
              if (speed > 0.95) {
                n.vx = (n.vx / speed) * 0.95;
                n.vy = (n.vy / speed) * 0.95;
              }
            }
          }
        }
      }

      // Edges
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / maxDist) * (isDark ? 0.34 : 0.22);
            const useCyan = (i + j) % 3 === 0;
            ctx.strokeStyle = useCyan
              ? isDark
                ? `rgba(34, 211, 238, ${alpha.toFixed(3)})`
                : `rgba(0, 107, 125, ${alpha.toFixed(3)})`
              : isDark
                ? `rgba(124, 92, 255, ${alpha.toFixed(3)})`
                : `rgba(91, 61, 245, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            // Traveling subtle synapse pulse on select edges
            if (!prefersReduced && (i * 7 + j) % 19 === 0 && dist > 60) {
              const t = ((time * 0.00055) + i * 0.17) % 1;
              const px = a.x + (b.x - a.x) * t;
              const py = a.y + (b.y - a.y) * t;
              ctx.fillStyle = isDark ? 'rgba(182, 255, 59, 0.72)' : 'rgba(91, 61, 245, 0.65)';
              ctx.beginPath();
              ctx.arc(px, py, 1.6, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // Pointer links
      if (pointer.active) {
        for (const n of nodes) {
          const dx = pointer.x - n.x;
          const dy = pointer.y - n.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < pointerMaxDistSq) {
            const dist = Math.sqrt(distSq);
            const alpha = (1 - dist / pointerMaxDist) * (isDark ? 0.45 : 0.28);
            ctx.strokeStyle = isDark
              ? `rgba(182, 255, 59, ${alpha.toFixed(3)})`
              : `rgba(91, 61, 245, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pointer.x, pointer.y);
            ctx.lineTo(n.x, n.y);
            ctx.stroke();
          }
        }
      }

      // Nodes
      for (const n of nodes) {
        if (n.hue === 'lime') {
          ctx.fillStyle = isDark ? 'rgba(182, 255, 59, 0.85)' : 'rgba(91, 61, 245, 0.75)';
        } else if (n.hue === 'cyan') {
          ctx.fillStyle = isDark ? 'rgba(34, 211, 238, 0.75)' : 'rgba(0, 107, 125, 0.6)';
        } else {
          ctx.fillStyle = isDark ? 'rgba(124, 92, 255, 0.8)' : 'rgba(91, 61, 245, 0.65)';
        }
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReduced && isVisible && isTabVisible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const startLoop = () => {
      if (!rafId && isVisible && isTabVisible) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resize();
        if (prefersReduced) {
          startLoop();
        }
      }, 150);
    };

    const handleVisibility = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible && !prefersReduced) {
        startLoop();
      } else {
        stopLoop();
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = Boolean(entries[0]?.isIntersecting);
          if (isVisible && !prefersReduced) {
            startLoop();
          } else {
            stopLoop();
          }
        },
        { threshold: 0 },
      );
      observer.observe(canvas);
    }

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = pointer.x >= 0 && pointer.x <= width && pointer.y >= 0 && pointer.y <= height;
    };

    const handleLeave = () => {
      pointer.active = false;
    };

    resize();
    startLoop();
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave, { passive: true });

    return () => {
      stopLoop();
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      observer?.disconnect();
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
    };
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
}
