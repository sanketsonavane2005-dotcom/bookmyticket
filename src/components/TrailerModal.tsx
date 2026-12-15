import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, X, Volume2, VolumeX, Film } from 'lucide-react';
import { Movie } from '../types';

interface TrailerModalProps {
  movie: Movie;
  onClose: () => void;
}

export const TrailerModal: React.FC<TrailerModalProps> = ({ movie, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let t = 0;

    const render = () => {
      if (playing) {
        t += 0.025;
        setProgress((prev) => (prev >= 100 ? 0 : prev + 0.12));
      }

      const w = canvas.width;
      const h = canvas.height;

      // Dynamic cinema shader background
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, movie.posterTheme.primary);
      grad.addColorStop(0.5, '#090D16');
      grad.addColorStop(1, movie.posterTheme.secondary + '55');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Moving light flares
      for (let i = 0; i < 4; i++) {
        const cx = w * (0.25 + 0.5 * Math.sin(t * 0.7 + i * 1.4) * 0.5 + 0.25);
        const cy = h * (0.35 + 0.3 * Math.cos(t * 0.9 + i * 2.1));
        const r = 90 + i * 35;
        const orb = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
        orb.addColorStop(0, i % 2 === 0 ? movie.posterTheme.glow + '66' : movie.posterTheme.secondary + '55');
        orb.addColorStop(1, 'transparent');
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Widescreen anamorphic bars
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, 28);
      ctx.fillRect(0, h - 28, w, 28);

      // Center kinetic title card
      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = 'bold 34px "Space Grotesk", sans-serif';
      ctx.fillText(movie.title.toUpperCase(), w / 2, h / 2 - 4);
      ctx.fillStyle = 'rgba(226,232,240,0.75)';
      ctx.font = '14px Inter, sans-serif';
      ctx.fillText(movie.tagline, w / 2, h / 2 + 26);
      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [movie, playing]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl rounded-2xl overflow-hidden bg-[#0F172A] border border-white/15 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-[#E11D48]" />
            <span className="font-display font-semibold text-white">
              {movie.title} — Official Trailer Preview
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close trailer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Canvas Player */}
        <div className="relative bg-black aspect-video">
          <canvas ref={canvasRef} width={760} height={428} className="w-full h-full object-cover" />
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 to-transparent p-4">
            <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-[#E11D48] transition-all duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setPlaying((p) => !p)}
                  className="p-2 rounded-full bg-[#E11D48] text-white hover:bg-rose-500 transition-colors"
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => setMuted((m) => !m)}
                  className="p-2 rounded-full bg-white/10 text-slate-200 hover:bg-white/20 transition-colors"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <span className="text-xs text-slate-300 font-mono">00:{String(Math.floor(progress * 0.45)).padStart(2, '0')} / 00:45</span>
              </div>
              <span className="text-xs px-2.5 py-1 rounded bg-white/10 text-slate-200 font-medium">
                {movie.formats[0]} Preview
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
