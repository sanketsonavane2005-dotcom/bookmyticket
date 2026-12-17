import React from 'react';
import { Movie } from '../types';

interface MoviePosterProps {
  movie: Movie;
  className?: string;
  compact?: boolean;
}

export const MoviePoster: React.FC<MoviePosterProps> = ({ movie, className = '', compact = false }) => {
  const { primary, secondary, glow, motif } = movie.posterTheme;

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{
        background: `radial-gradient(circle at 70% 25%, ${glow}33 0%, transparent 55%), radial-gradient(circle at 20% 80%, ${secondary}44 0%, transparent 60%), linear-gradient(155deg, ${primary} 0%, #06080F 100%)`,
      }}
    >
      {/* Procedural SVG Cinema Artwork */}
      <svg
        viewBox="0 0 300 420"
        className="absolute inset-0 w-full h-full opacity-85"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`grad-${movie.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={secondary} stopOpacity="0.85" />
            <stop offset="100%" stopColor={glow} stopOpacity="0.15" />
          </linearGradient>
          <radialGradient id={`orb-${movie.id}`} cx="50%" cy="45%" r="45%">
            <stop offset="0%" stopColor={glow} stopOpacity="0.7" />
            <stop offset="60%" stopColor={secondary} stopOpacity="0.25" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Subtle film grain / grid */}
        <g opacity="0.14" stroke="#ffffff" strokeWidth="0.5">
          <line x1="0" y1="105" x2="300" y2="105" />
          <line x1="0" y1="210" x2="300" y2="210" />
          <line x1="0" y1="315" x2="300" y2="315" />
          <line x1="75" y1="0" x2="75" y2="420" />
          <line x1="150" y1="0" x2="150" y2="420" />
          <line x1="225" y1="0" x2="225" y2="420" />
        </g>

        {motif === 'orbit' && (
          <g>
            <circle cx="150" cy="175" r="95" fill={`url(#orb-${movie.id})`} />
            <circle cx="150" cy="175" r="64" fill="#06080F" stroke={glow} strokeWidth="2" />
            <ellipse
              cx="150"
              cy="175"
              rx="125"
              ry="34"
              fill="none"
              stroke={secondary}
              strokeWidth="2"
              transform="rotate(-22 150 175)"
            />
            <circle cx="235" cy="136" r="6" fill={glow} />
          </g>
        )}

        {motif === 'pulse' && (
          <g>
            <polygon points="150,55 245,250 55,250" fill="none" stroke={secondary} strokeWidth="2.5" opacity="0.8" />
            <polygon points="150,90 220,235 80,235" fill={`url(#grad-${movie.id})`} opacity="0.35" />
            <line x1="20" y1="210" x2="280" y2="210" stroke={glow} strokeWidth="1.5" strokeDasharray="6 6" />
          </g>
        )}

        {motif === 'prism' && (
          <g>
            <rect
              x="85"
              y="95"
              width="130"
              height="130"
              rx="12"
              fill="none"
              stroke={secondary}
              strokeWidth="2"
              transform="rotate(45 150 160)"
            />
            <rect
              x="105"
              y="115"
              width="90"
              height="90"
              rx="8"
              fill={`url(#grad-${movie.id})`}
              opacity="0.45"
              transform="rotate(20 150 160)"
            />
            <circle cx="150" cy="160" r="22" fill={glow} opacity="0.7" />
          </g>
        )}

        {motif === 'horizon' && (
          <g>
            <circle cx="150" cy="175" r="78" fill={`url(#orb-${movie.id})`} />
            <path d="M 10 215 Q 150 160 290 215" fill="none" stroke={glow} strokeWidth="3" />
            <path d="M 0 235 Q 150 188 300 235" fill="none" stroke={secondary} strokeWidth="1.5" opacity="0.7" />
            <path d="M 0 255 Q 150 215 300 255" fill="none" stroke="#ffffff" strokeWidth="0.8" opacity="0.35" />
          </g>
        )}

        {motif === 'monolith' && (
          <g>
            <rect x="112" y="70" width="76" height="190" rx="4" fill={`url(#grad-${movie.id})`} opacity="0.6" />
            <rect x="112" y="70" width="76" height="190" rx="4" fill="none" stroke={glow} strokeWidth="1.5" />
            <circle cx="150" cy="120" r="14" fill="#ffffff" opacity="0.85" />
          </g>
        )}

        {motif === 'vortex' && (
          <g>
            {[35, 58, 82, 108].map((r, i) => (
              <circle
                key={r}
                cx="150"
                cy="165"
                r={r}
                fill="none"
                stroke={i % 2 === 0 ? secondary : glow}
                strokeWidth={2.2 - i * 0.3}
                strokeDasharray={`${14 + i * 6} ${8 + i * 3}`}
                opacity={0.85 - i * 0.15}
              />
            ))}
          </g>
        )}
      </svg>

      {/* Bottom Cinematic Vignette & Title */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#06080F] via-[#06080F]/30 to-transparent" />

      {!compact && (
        <div className="relative z-10 h-full flex flex-col justify-between p-4">
          <div className="flex items-center justify-between">
            <span className="px-2 py-0.5 rounded bg-black/60 backdrop-blur-md border border-white/10 text-[10px] font-semibold tracking-wider uppercase text-slate-200">
              {movie.certificate}
            </span>
            <span className="px-2 py-0.5 rounded bg-zinc-900/90 border border-zinc-600 text-[10px] font-bold tracking-wider uppercase text-zinc-100 shadow">
              {movie.formats[0]}
            </span>
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-slate-300/80 mb-1 font-medium">
              BookMyTicket Original
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold leading-tight text-white drop-shadow-md">
              {movie.title}
            </h3>
            <p className="text-xs text-slate-300/80 line-clamp-1 mt-1">{movie.tagline}</p>
          </div>
        </div>
      )}
    </div>
  );
};
