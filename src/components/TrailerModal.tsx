import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Pause, X, Volume2, VolumeX, Film, Ticket, RotateCcw } from 'lucide-react';
import { Movie } from '../types';

interface TrailerModalProps {
  movie: Movie;
  onClose: () => void;
}

const DURATION_SEC = 40;

export const TrailerModal: React.FC<TrailerModalProps> = ({ movie, onClose }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  const playingRef = useRef(playing);
  const elapsedRef = useRef(elapsed);
  playingRef.current = playing;
  elapsedRef.current = elapsed;

  // Web Audio API ambient cinema score when unmuted
  useEffect(() => {
    if (!muted && playing) {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!audioCtxRef.current && AudioCtx) {
          const ctx = new AudioCtx();
          const master = ctx.createGain();
          master.gain.value = 0.14;
          master.connect(ctx.destination);

          // Deep cinema sub-drone (55 Hz + 82.4 Hz fifth)
          const osc1 = ctx.createOscillator();
          osc1.type = 'sawtooth';
          osc1.frequency.value = 55;

          const osc2 = ctx.createOscillator();
          osc2.type = 'triangle';
          osc2.frequency.value = 82.41;

          const filter = ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 210;

          osc1.connect(filter);
          osc2.connect(filter);
          filter.connect(master);

          osc1.start();
          osc2.start();
          audioCtxRef.current = ctx;
          gainRef.current = master;
        } else if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }
        if (gainRef.current) {
          gainRef.current.gain.value = 0.14;
        }
      } catch {
        // Ignore audio errors if blocked
      }
    } else if (gainRef.current) {
      gainRef.current.gain.value = 0;
    }
  }, [muted, playing]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      if (playingRef.current) {
        const next = elapsedRef.current + dt;
        elapsedRef.current = next >= DURATION_SEC ? 0 : next;
        setElapsed(elapsedRef.current);
      }

      const t = elapsedRef.current;
      const w = canvas.width;
      const h = canvas.height;

      // Dark monochrome + movie accent base
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#09090B');
      grad.addColorStop(0.5, movie.posterTheme.primary);
      grad.addColorStop(1, '#09090B');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Moving starfield / atmospheric dust particles
      for (let i = 0; i < 42; i++) {
        const speed = 18 + (i % 5) * 12;
        const px = ((i * 83 + t * speed) % (w + 40)) - 20;
        const py = ((i * 47 + Math.sin(t * 0.9 + i) * 18) % h);
        const size = i % 3 === 0 ? 2.2 : 1.2;
        ctx.fillStyle = `rgba(255,255,255,${0.15 + (i % 4) * 0.14})`;
        ctx.fillRect(px, py, size, size);
      }

      // Dynamic light flares
      for (let i = 0; i < 3; i++) {
        const cx = w * (0.25 + 0.5 * (0.5 + 0.5 * Math.sin(t * 0.65 + i * 2.1)));
        const cy = h * (0.3 + 0.4 * Math.cos(t * 0.8 + i * 1.4));
        const r = 130 + i * 45;
        const orb = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
        orb.addColorStop(0, (i % 2 === 0 ? movie.posterTheme.glow : movie.posterTheme.secondary) + '44');
        orb.addColorStop(1, 'transparent');
        ctx.fillStyle = orb;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Motif-specific geometric visual layer
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.16)';
      ctx.lineWidth = 1.5;
      if (movie.posterTheme.motif === 'orbit' || movie.posterTheme.motif === 'vortex') {
        const rad = 75 + Math.sin(t * 0.8) * 12;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(w / 2, h / 2, rad * 1.7, rad * 0.45, t * 0.2, 0, Math.PI * 2);
        ctx.stroke();
      } else if (movie.posterTheme.motif === 'horizon' || movie.posterTheme.motif === 'pulse') {
        for (let line = 0; line < 5; line++) {
          const yOff = h * 0.55 + line * 18 + Math.sin(t * 2 + line) * 4;
          ctx.beginPath();
          ctx.moveTo(0, yOff);
          ctx.lineTo(w, yOff);
          ctx.stroke();
        }
      } else {
        ctx.translate(w / 2, h / 2);
        ctx.rotate(t * 0.15);
        ctx.strokeRect(-70, -70, 140, 140);
        ctx.rotate(0.45);
        ctx.strokeRect(-50, -50, 100, 100);
      }
      ctx.restore();

      // Anamorphic horizontal flare
      const flareY = h * 0.5 + Math.sin(t * 1.1) * 16;
      const flare = ctx.createLinearGradient(0, flareY, w, flareY);
      flare.addColorStop(0, 'transparent');
      flare.addColorStop(0.5, 'rgba(255,255,255,0.28)');
      flare.addColorStop(1, 'transparent');
      ctx.fillStyle = flare;
      ctx.fillRect(0, flareY - 1.5, w, 3);

      // 4-Act Storyboard Text Overlay
      ctx.save();
      ctx.textAlign = 'center';

      if (t < 10) {
        // Act 1: Studio & Teaser
        const alpha = Math.min(1, t / 1.5);
        ctx.fillStyle = `rgba(212, 212, 216, ${alpha * 0.85})`;
        ctx.font = '600 12px Inter, sans-serif';
        ctx.fillText('BOOKMYTICKET PICTURES PRESENTS', w / 2, h / 2 - 22);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.font = 'bold 22px "Space Grotesk", sans-serif';
        ctx.fillText(movie.tagline.toUpperCase(), w / 2, h / 2 + 12);
      } else if (t < 22) {
        // Act 2: Synopsis Hook
        ctx.fillStyle = 'rgba(161, 161, 170, 0.9)';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText(`${movie.genres.join('  •  ').toUpperCase()}`, w / 2, h / 2 - 34);

        // Wrap synopsis nicely into 2 lines
        const words = movie.synopsis.split(' ');
        const mid = Math.ceil(words.length / 2);
        const line1 = words.slice(0, Math.min(mid, 11)).join(' ');
        const line2 = words.slice(Math.min(mid, 11), 22).join(' ') + (words.length > 22 ? '...' : '');
        ctx.fillStyle = 'rgba(244, 244, 245, 0.95)';
        ctx.font = '500 15px Inter, sans-serif';
        ctx.fillText(line1, w / 2, h / 2);
        ctx.fillText(line2, w / 2, h / 2 + 24);
      } else if (t < 31) {
        // Act 3: Cast Spotlight
        ctx.fillStyle = 'rgba(161, 161, 170, 0.85)';
        ctx.font = '600 11px Inter, sans-serif';
        ctx.fillText('STARRING', w / 2, h / 2 - 32);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        ctx.font = 'bold 22px "Space Grotesk", sans-serif';
        ctx.fillText(movie.cast.map((c) => c.name).join('  •  '), w / 2, h / 2 + 2);
        ctx.fillStyle = 'rgba(212, 212, 216, 0.75)';
        ctx.font = '13px Inter, sans-serif';
        ctx.fillText(`Rated ${movie.rating}/10  •  ${movie.duration}`, w / 2, h / 2 + 30);
      } else {
        // Act 4: Title Card Reveal
        ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
        ctx.font = 'bold 38px "Space Grotesk", sans-serif';
        ctx.fillText(movie.title.toUpperCase(), w / 2, h / 2 - 4);
        ctx.fillStyle = 'rgba(212, 212, 216, 0.85)';
        ctx.font = '600 12px Inter, sans-serif';
        ctx.fillText(`EXPERIENCE IN ${movie.formats.join('  •  ').toUpperCase()}`, w / 2, h / 2 + 28);
      }
      ctx.restore();

      // Widescreen anamorphic letterbox bars
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, w, 30);
      ctx.fillRect(0, h - 30, w, 30);

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [movie]);

  const progressPct = Math.min(100, (elapsed / DURATION_SEC) * 100);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const next = ratio * DURATION_SEC;
    elapsedRef.current = next;
    setElapsed(next);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl rounded-2xl overflow-hidden bg-zinc-950 border border-zinc-800 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-zinc-300" />
            <span className="font-display font-semibold text-white">
              {movie.title} — Official Trailer
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            aria-label="Close trailer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Canvas Player */}
        <div className="relative bg-black aspect-video">
          <canvas ref={canvasRef} width={760} height={428} className="w-full h-full object-cover" />
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent p-4">
            {/* Seekable Progress Bar */}
            <div
              onClick={handleSeek}
              className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden mb-3 cursor-pointer group"
              title="Click to seek"
            >
              <div
                className="h-full bg-zinc-100 group-hover:bg-white transition-all duration-75"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setPlaying((p) => !p)}
                  className="p-2 rounded-full bg-zinc-100 text-zinc-950 hover:bg-white transition-colors"
                  aria-label={playing ? 'Pause trailer' : 'Play trailer'}
                >
                  {playing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  onClick={() => {
                    elapsedRef.current = 0;
                    setElapsed(0);
                    setPlaying(true);
                  }}
                  className="p-2 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-200 hover:bg-zinc-800 transition-colors"
                  aria-label="Restart trailer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setMuted((m) => !m)}
                  className="p-2 rounded-full bg-zinc-900 border border-zinc-700 text-zinc-200 hover:bg-zinc-800 transition-colors"
                  aria-label={muted ? 'Unmute audio' : 'Mute audio'}
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <span className="text-xs text-zinc-300 font-mono">
                  00:{String(Math.floor(elapsed)).padStart(2, '0')} / 00:{DURATION_SEC}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/movie/${movie.id}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold transition-colors"
                >
                  <Ticket className="w-3.5 h-3.5" />
                  Book Tickets
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
