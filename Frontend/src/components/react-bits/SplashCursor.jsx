import { useEffect, useRef } from "react";

/**
 * SplashCursor: Subtle fluid particle trail and splash on mouse movement.
 * Desktop-only, low-overhead, dormant when idle (stops RAF when 0 particles).
 */
export default function SplashCursor({
  rainbow = false,
  size = 1,
  force = 1,
  swirl = 3,
  trail = 1,
  clickSplash = true,
  intensity = 1,
  shading = 1,
  quality = "high",
  contained = false,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    // Disable on mobile/touch devices or narrow viewports to conserve battery & 60fps
    if (typeof window === "undefined" || window.innerWidth < 1024 || "ontouchstart" in window) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const particles = [];
    const maxParticles = 24;

    let mouseX = width / 2;
    let mouseY = height / 2;
    let lastX = mouseX;
    let lastY = mouseY;
    let animId = null;

    const render = () => {
      if (particles.length === 0) {
        ctx.clearRect(0, 0, width, height);
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.92;
        p.vy *= 0.92;
        p.alpha *= 0.91;

        if (p.alpha <= 0.03) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.fill();
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (!animId) {
        animId = requestAnimationFrame(render);
      }
    };

    const createSplash = (x, y, count = 4, speedMult = 1.0) => {
      for (let i = 0; i < count; i++) {
        if (particles.length >= maxParticles) particles.shift();
        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 2.0 + 0.8) * speedMult * force;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          radius: (Math.random() * 2.5 + 1.2) * size,
          alpha: 0.55 * intensity,
          color: i % 4 === 0 ? "#9BF272" : "#7ABF5A",
        });
      }
      startLoop();
    };

    const handleMouseMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;

      const dist = Math.hypot(mouseX - lastX, mouseY - lastY);
      if (dist > 16) {
        createSplash(mouseX, mouseY, 1, 0.5);
        lastX = mouseX;
        lastY = mouseY;
      }
    };

    const handleClick = (e) => {
      if (!clickSplash) return;
      createSplash(e.clientX, e.clientY, 8, 1.4);
    };

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("click", handleClick, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);
    };
  }, [force, size, intensity, clickSplash]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        pointerEvents: "none",
        zIndex: 9999,
      }}
      aria-hidden="true"
    />
  );
}
