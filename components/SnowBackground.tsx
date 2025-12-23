
import React, { useEffect, useRef } from 'react';
import { Particle } from '../types';

interface SnowBackgroundProps {
  intensity: number;
}

const SnowBackground: React.FC<SnowBackgroundProps> = ({ intensity }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);
  const mousePos = useRef({ x: 0, y: 0 });
  const intensityRef = useRef(intensity);

  useEffect(() => {
    intensityRef.current = intensity;
  }, [intensity]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const createParticle = (isInitial = false): Particle => {
      return {
        x: Math.random() * canvas.width,
        y: isInitial ? Math.random() * canvas.height : -10,
        vx: (Math.random() - 0.5) * 0.5,
        vy: Math.random() * 1 + 0.5,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2,
        isRising: false
      };
    };

    const initParticles = () => {
      particles.current = Array.from({ length: 200 }, () => createParticle(true));
    };

    window.addEventListener('resize', resize);
    resize();
    initParticles();

    let animationFrame: number;
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const currentIntensity = intensityRef.current;
      // Gradually increase particle count if intensity is high
      const targetCount = 200 + Math.min(currentIntensity * 20, 300);
      if (particles.current.length < targetCount) {
        particles.current.push(createParticle());
      }

      particles.current.forEach((p) => {
        // Snow physics
        if (p.isRising) {
          p.y -= p.vy * 2;
          p.opacity -= 0.005;
        } else {
          p.y += p.vy;
          p.x += p.vx;
        }

        // Mouse interaction
        const dx = p.x - mousePos.current.x;
        const dy = p.y - mousePos.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 100) {
          p.isRising = true;
        }

        // Reset
        if (p.y > canvas.height) p.y = -10;
        if (p.y < -50 || p.opacity <= 0) {
          const resetP = createParticle();
          p.y = resetP.y;
          p.x = resetP.x;
          p.opacity = resetP.opacity;
          p.isRising = false;
        }

        // Visual effects scaling with intensity
        const scale = 1 + (currentIntensity * 0.2);
        const glowIntensity = Math.min(currentIntensity * 2, 15);
        
        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * scale, 0, Math.PI * 2);
        
        // Blue micro-light effect
        if (currentIntensity > 0) {
          ctx.shadowBlur = glowIntensity;
          ctx.shadowColor = 'rgba(74, 144, 226, 0.8)';
        }
        
        ctx.fillStyle = `rgba(240, 248, 255, ${p.opacity})`;
        ctx.fill();
        ctx.restore();
      });

      animationFrame = requestAnimationFrame(render);
    };

    render();

    const handleMouseMove = (e: MouseEvent) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[100]" />;
};

export default SnowBackground;
