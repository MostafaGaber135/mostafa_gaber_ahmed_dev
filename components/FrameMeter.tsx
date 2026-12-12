"use client";

import { useEffect, useRef, useState } from "react";

/** Live frame-time graph: plots each frame's duration against the 16.7ms (60fps) budget. */
export default function FrameMeter() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fps, setFps] = useState(60);

  useEffect(() => {
    const cv = canvasRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    const css = (v: string) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
    const pts: number[] = Array.from({ length: 60 }, () => 16 + Math.random() * 1.5);
    let last = performance.now();
    let acc = 0;
    let frames = 0;
    let raf = 0;

    const draw = () => {
      const w = cv.width;
      const h = cv.height;
      ctx.clearRect(0, 0, w, h);
      const budgetY = h - (16.7 / 33) * h;
      ctx.strokeStyle = css("--line");
      ctx.lineWidth = 1;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(0, budgetY);
      ctx.lineTo(w, budgetY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = css("--muted");
      ctx.font = `20px ${css("--mono")}`;
      ctx.fillText("16.7ms", w - 90, budgetY - 8);

      const step = w / (pts.length - 1);
      ctx.beginPath();
      pts.forEach((p, i) => {
        const y = h - (Math.min(p, 33) / 33) * h;
        if (i) ctx.lineTo(i * step, y);
        else ctx.moveTo(0, y);
      });
      ctx.strokeStyle = css("--accent");
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.globalAlpha = 0.12;
      ctx.fillStyle = css("--accent");
      ctx.fill();
      ctx.globalAlpha = 1;
    };

    const tick = (t: number) => {
      const dt = t - last;
      last = t;
      pts.push(dt);
      if (pts.length > 60) pts.shift();
      acc += dt;
      frames++;
      if (acc > 500) {
        setFps(Math.round((frames * 1000) / acc));
        acc = 0;
        frames = 0;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    draw();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <>
      <div className="meter-head">
        <span className="label">frame budget · live</span>
        <span className="good tabular">{fps} fps</span>
      </div>
      <canvas ref={canvasRef} width={600} height={180} aria-hidden="true" />
    </>
  );
}
