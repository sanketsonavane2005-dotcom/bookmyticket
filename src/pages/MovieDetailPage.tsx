import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  Play,
  Star,
  Users,
  Smartphone,
  Popcorn,
  ShieldCheck,
} from 'lucide-react';
import { MOVIES, THEATERS, getDateTabs, getShowtimesForMovie } from '../data/movies';
import { City } from '../types';
import { MoviePoster } from '../components/MoviePoster';
import { TrailerModal } from '../components/TrailerModal';

interface MovieDetailPageProps {
  city: City;
}

export const MovieDetailPage: React.FC<MovieDetailPageProps> = ({ city }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const movie = MOVIES.find((m) => m.id === id);

  const dateTabs = useMemo(() => getDateTabs(), []);
  const [selectedDateOffset, setSelectedDateOffset] = useState(0);
  const [selectedFormat, setSelectedFormat] = useState<string>('All');
  const [showTrailer, setShowTrailer] = useState(false);

  const showtimes = useMemo(() => {
    if (!movie) return [];
    const list = getShowtimesForMovie(movie.id, city, selectedDateOffset);
    if (selectedFormat === 'All') return list;
    return list.filter((s) => s.format === selectedFormat);
  }, [movie, city, selectedDateOffset, selectedFormat]);

  const theaterGroups = useMemo(() => {
    const cityTheaters = THEATERS.filter((t) => t.city === city);
    return cityTheaters
      .map((theater) => ({
        theater,
        shows: showtimes.filter((s) => s.theaterId === theater.id),
      }))
      .filter((g) => g.shows.length > 0);
  }, [city, showtimes]);

  if (!movie) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Movie not found</h2>
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#E11D48] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Now Showing
        </Link>
      </div>
    );
  }

  return (
    <main className="pb-12">
      {/* Full-bleed Cinematic Backdrop */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="absolute inset-0 opacity-45 pointer-events-none"
          style={{
            background: `radial-gradient(circle at 78% 25%, ${movie.posterTheme.glow}44 0%, transparent 50%), radial-gradient(circle at 22% 70%, ${movie.posterTheme.secondary}55 0%, transparent 55%), linear-gradient(120deg, ${movie.posterTheme.primary} 0%, #0B0F19 100%)`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-[#0B0F19]/60 to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Movies
          </Link>

          <div className="grid md:grid-cols-[260px_1fr] gap-6 sm:gap-10 items-start">
            <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-white/20 shadow-[0_24px_60px_rgba(0,0,0,0.75)]">
              <MoviePoster movie={movie} className="w-full h-full" />
            </div>

            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-500/20 border border-amber-500/35 text-amber-300 text-xs font-bold backdrop-blur-md">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  {movie.rating}/10 • {movie.votes} votes
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-xs font-medium text-slate-200">
                  {movie.certificate}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 border border-white/15 text-xs text-slate-200">
                  <Clock className="w-3.5 h-3.5 text-[#E11D48]" />
                  {movie.duration}
                </span>
              </div>

              <div>
                <h1 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
                  {movie.title}
                </h1>
                <p className="text-sm sm:text-base text-rose-300/95 mt-1.5 font-medium">{movie.tagline}</p>
              </div>

              <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-3xl">
                {movie.synopsis}
              </p>

              <div className="flex flex-wrap gap-2">
                {movie.formats.map((f) => (
                  <span
                    key={f}
                    className="px-3 py-1 rounded-lg bg-[#E11D48]/20 border border-[#E11D48]/40 text-xs font-semibold text-rose-200"
                  >
                    {f}
                  </span>
                ))}
                {movie.languages.map((lang) => (
                  <span
                    key={lang}
                    className="px-3 py-1 rounded-lg bg-white/10 border border-white/15 text-xs text-slate-200"
                  >
                    {lang}
                  </span>
                ))}
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <button
                  onClick={() => setShowTrailer(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-slate-950 hover:bg-slate-200 font-semibold text-sm transition-all shadow-xl"
                >
                  <Play className="w-4 h-4 fill-slate-950" /> Watch Official Trailer
                </button>
              </div>

              {/* Cast */}
              <div className="pt-4 border-t border-white/10">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  <Users className="w-3.5 h-3.5" /> Starring
                </div>
                <div className="flex flex-wrap gap-3">
                  {movie.cast.map((c) => (
                    <div
                      key={c.name}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-black/40 backdrop-blur-md border border-white/10"
                    >
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white shadow"
                        style={{ backgroundColor: c.accent }}
                      >
                        {c.initials}
                      </div>
                      <div className="leading-tight">
                        <p className="text-xs font-semibold text-white">{c.name}</p>
                        <p className="text-[11px] text-slate-400">{c.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Date Selector & Showtimes */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#E11D48]" />
            <h2 className="font-display text-xl font-bold text-white">Select Date &amp; Theater ({city})</h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs">
            <span className="inline-flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" /> Available
            </span>
            <span className="inline-flex items-center gap-1.5 text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Filling Fast
            </span>
          </div>
        </div>

        {/* Date Strip + Format Filter */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
            {dateTabs.map((tab) => {
              const active = selectedDateOffset === tab.offset;
              return (
                <button
                  key={tab.offset}
                  onClick={() => setSelectedDateOffset(tab.offset)}
                  className={`min-w-[80px] px-4 py-2.5 rounded-2xl border text-center transition-all ${
                    active
                      ? 'bg-[#E11D48] border-[#E11D48] text-white shadow-lg shadow-[#E11D48]/25'
                      : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="text-[10px] font-bold tracking-wider opacity-85">{tab.dayName}</div>
                  <div className="text-lg font-display font-bold leading-tight">{tab.dateNum}</div>
                  <div className="text-[10px] opacity-80">{tab.month}</div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['All', ...movie.formats].map((fmt) => (
              <button
                key={fmt}
                onClick={() => setSelectedFormat(fmt)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition-all ${
                  selectedFormat === fmt
                    ? 'bg-white text-slate-950 border-white'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/25'
                }`}
              >
                {fmt === 'All' ? 'All Formats' : fmt}
              </button>
            ))}
          </div>
        </div>

        {/* Theater List */}
        <div className="space-y-4">
          {theaterGroups.map(({ theater, shows }) => (
            <div
              key={theater.id}
              className="rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.045] transition-colors p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-2">
                <h3 className="font-display text-lg font-bold text-white">{theater.name}</h3>
                <p className="text-xs text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#E11D48]" />
                  {theater.area}
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-0.5 text-[11px] text-slate-400">
                  <span className="inline-flex items-center gap-1 text-emerald-400/90">
                    <Smartphone className="w-3.5 h-3.5" /> M-Ticket
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300/90">
                    <Popcorn className="w-3.5 h-3.5" /> Food &amp; Beverage
                  </span>
                  <span className="inline-flex items-center gap-1 text-sky-300/90">
                    <ShieldCheck className="w-3.5 h-3.5" /> Live 3D Seat POV
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                {shows.map((show) => {
                  const isFast = show.availability === 'filling_fast';
                  return (
                    <button
                      key={show.id}
                      onClick={() => navigate(`/book/${show.id}`)}
                      className={`group px-4 py-2.5 rounded-xl border text-left transition-all hover:scale-[1.03] ${
                        isFast
                          ? 'border-amber-500/45 bg-amber-500/10 hover:bg-amber-500/20'
                          : 'border-emerald-500/45 bg-emerald-500/10 hover:bg-emerald-500/20'
                      }`}
                    >
                      <div className={`text-sm font-bold ${isFast ? 'text-amber-300' : 'text-emerald-300'}`}>
                        {show.time}
                      </div>
                      <div className="text-[10px] text-slate-300 mt-0.5">
                        {show.format} • {show.language}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {showTrailer && <TrailerModal movie={movie} onClose={() => setShowTrailer(false)} />}
    </main>
  );
};
