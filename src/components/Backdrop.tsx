import { useEffect, useRef, type CSSProperties } from 'react';

type Particle = {
  x: number;
  y: number;
  r: number;
  a: number;
  speed: number;
  phase: number;
};

function makeParticles(count: number, minY: number, maxY: number): Particle[] {
  return Array.from({ length: count }, () => ({
    x: Math.random(),
    y: minY + Math.random() * (maxY - minY),
    r: 0.4 + Math.random() * 1.1,
    a: 0.18 + Math.random() * 0.62,
    speed: 0.15 + Math.random() * 0.55,
    phase: Math.random() * Math.PI * 2,
  }));
}

export function Backdrop({ progress, light }: { progress: number; light: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(progress);
  const lightRef = useRef(light);
  progressRef.current = progress;
  lightRef.current = light;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const stars = makeParticles(120, 0, 1);
    const motes = makeParticles(26, 0.55, 1.02);

    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    const draw = (time: number) => {
      const delta = Math.min(48, time - last);
      last = time;
      if (!width || !height) resize();
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      context.clearRect(0, 0, width, height);

      const climb = progressRef.current;
      const isLight = lightRef.current;

      for (const star of stars) {
        star.y -= (star.speed * 18 * delta) / 1000 / Math.max(320, height);
        if (star.y < -0.02) {
          star.y = 1.02;
          star.x = Math.random();
        }
        const twinkle = 0.65 + Math.sin(time / 900 + star.phase) * 0.35;
        const alpha = star.a * twinkle * (0.22 + climb * 0.95) * (isLight ? 0.55 : 1);
        if (alpha <= 0.01) continue;
        context.beginPath();
        context.fillStyle = isLight
          ? `rgba(58, 78, 96, ${alpha.toFixed(3)})`
          : `rgba(226, 238, 250, ${alpha.toFixed(3)})`;
        context.arc(star.x * width, star.y * height, star.r, 0, Math.PI * 2);
        context.fill();
      }

      for (const mote of motes) {
        mote.y -= (mote.speed * 12 * delta) / 1000 / Math.max(280, height);
        mote.x += Math.sin(time / 2400 + mote.phase) * 0.00012;
        if (mote.y < 0.42) {
          mote.y = 1.04;
          mote.x = Math.random();
        }
        const fade = Math.max(0, 1 - climb * 1.2) * (isLight ? 0.25 : 1);
        const alpha = mote.a * fade * (0.5 + Math.sin(time / 1300 + mote.phase) * 0.5);
        if (alpha <= 0.01) continue;
        const gradient = context.createRadialGradient(
          mote.x * width,
          mote.y * height,
          0,
          mote.x * width,
          mote.y * height,
          mote.r * 5.5,
        );
        gradient.addColorStop(0, `rgba(255, 236, 176, ${alpha.toFixed(3)})`);
        gradient.addColorStop(1, 'rgba(255, 236, 176, 0)');
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(mote.x * width, mote.y * height, mote.r * 5.5, 0, Math.PI * 2);
        context.fill();
      }

      frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    if (reduce) {
      // One static frame is enough when motion is not wanted.
      last = performance.now();
      draw(performance.now());
      cancelAnimationFrame(frame);
    } else {
      frame = requestAnimationFrame(draw);
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <div
      className="world"
      style={{ '--climb': progress.toFixed(3) } as CSSProperties}
      aria-hidden="true"
    >
      <div className="world__sky" />
      <div className="world__space" />
      <div className="world__glow" />
      <canvas className="world__stars" ref={canvasRef} />
      <div className="world__vignette" />
      <div className="world__grain" />
    </div>
  );
}
