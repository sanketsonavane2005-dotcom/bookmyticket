import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Sparkles, Eye, Search, Ticket } from 'lucide-react';
import { MOVIES } from '../data/movies';
import { City, Genre } from '../types';
import { MoviePoster } from '../components/MoviePoster';

interface HomePageProps {
  city: City;
  searchQuery: string;
  onSearchChange: (q: string) => void;
}

const GENRES: ('All' | Genre)[] = ['All', 'Action', 'Sci-Fi', 'Thriller', 'Drama'];

export const HomePage: React.FC<HomePageProps> = ({ city, searchQuery, onSearchChange }) => {
  const [selectedGenre, setSelectedGenre] = useState<'All' | Genre>('All');

  const filteredMovies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MOVIES.filter((m) => {
      const matchesGenre = selectedGenre === 'All' || m.genres.includes(selectedGenre);
      const matchesSearch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.genres.some((g) => g.toLowerCase().includes(q)) ||
        m.formats.some((f) => f.toLowerCase().includes(q)) ||
        m.languages.some((l) => l.toLowerCase().includes(q));
      return matchesGenre && matchesSearch;
    });
  }, [selectedGenre, searchQuery]);

  const featured = MOVIES[0];

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
      {/* Hero Spotlight */}
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#131B2E] via-[#0E1322] to-[#0B0F19] p-6 sm:p-10 shadow-2xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#E11D48]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid md:grid-cols-[1.4fr_1fr] gap-8 items-center">
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E11D48]/15 border border-[#E11D48]/35 text-xs font-semibold text-rose-300">
              <Eye className="w-3.5 h-3.5 text-[#E11D48]" />
              Interactive &ldquo;View From Your Seat&rdquo; POV Engine
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-[1.1]">
              Preview Your Exact <span className="text-[#E11D48]">Theater View</span> Before You Book.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-xl leading-relaxed">
              Hover or tap any seat in our auditorium map to experience real-time 3D perspective, screen tilt,
              viewing score, and side-by-side seat comparison.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to={`/movie/${featured.id}`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#E11D48] hover:bg-rose-500 text-white font-semibold text-sm shadow-lg shadow-[#E11D48]/30 transition-all"
              >
                <Ticket className="w-4 h-4" />
                Book {featured.title}
              </Link>
              <span className="text-xs text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Now showing in {city} • IMAX &amp; Dolby Atmos
              </span>
            </div>
          </div>

          {/* Mini POV Preview Card */}
          <div className="hidden md:block">
            <div className="rounded-2xl border border-white/15 bg-black/50 backdrop-blur-md p-4 shadow-xl">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
                <span className="font-mono text-slate-200">ROW F • SEAT 7 (PRIME)</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                  98% Optimal View
                </span>
              </div>
              <div className="relative h-36 rounded-xl bg-gradient-to-b from-slate-900 to-[#06080F] border border-white/10 flex items-center justify-center overflow-hidden">
                <div className="w-4/5 h-20 rounded-md bg-gradient-to-r from-[#E11D48]/40 via-amber-500/30 to-indigo-500/40 border border-white/25 shadow-[0_0_35px_rgba(225,29,72,0.35)] flex items-center justify-center">
                  <span className="font-display text-xs tracking-[0.25em] text-white/90 uppercase">
                    CURVED IMAX SCREEN
                  </span>
                </div>
                <div className="absolute bottom-2 inset-x-6 flex justify-between opacity-45">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="w-5 h-3 rounded-t bg-slate-700" />
                  ))}
                </div>
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>13.2m from screen</span>
                <span>Eye-level horizon (2.0°)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mobile Search */}
      <div className="md:hidden relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search movies, genres, formats..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#E11D48]"
        />
      </div>

      {/* Filters & Header */}
      <section className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-white">
              Now Showing in <span className="text-[#E11D48]">{city}</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {filteredMovies.length} {filteredMovies.length === 1 ? 'movie' : 'movies'} available
            </p>
          </div>

          {/* Genre Pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {GENRES.map((genre) => {
              const active = selectedGenre === genre;
              return (
                <button
                  key={genre}
                  onClick={() => setSelectedGenre(genre)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all border ${
                    active
                      ? 'bg-[#E11D48] text-white border-[#E11D48] shadow-md shadow-[#E11D48]/25'
                      : 'bg-white/5 text-slate-300 border-white/10 hover:border-white/25 hover:bg-white/10'
                  }`}
                >
                  {genre}
                </button>
              );
            })}
          </div>
        </div>

        {/* Movie Grid */}
        {filteredMovies.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center">
            <p className="text-slate-300 font-medium">No movies match your current search or filter.</p>
            <button
              onClick={() => {
                setSelectedGenre('All');
                onSearchChange('');
              }}
              className="mt-3 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMovies.map((movie) => (
              <article
                key={movie.id}
                className="group rounded-2xl overflow-hidden bg-white/[0.03] border border-white/10 hover:border-[#E11D48]/50 backdrop-blur-md transition-all duration-300 flex flex-col shadow-lg hover:shadow-[#E11D48]/10"
              >
                <Link to={`/movie/${movie.id}`} className="block relative aspect-[16/11] overflow-hidden">
                  <MoviePoster
                    movie={movie}
                    className="w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{movie.rating}/10</span>
                        <span className="text-slate-500 font-normal">({movie.votes} votes)</span>
                      </div>
                      <span className="text-xs text-slate-400">{movie.duration}</span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {movie.genres.map((g) => (
                        <span
                          key={g}
                          className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[11px] text-slate-300"
                        >
                          {g}
                        </span>
                      ))}
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {movie.formats.map((f) => (
                        <span
                          key={f}
                          className="px-2 py-0.5 rounded bg-[#E11D48]/10 border border-[#E11D48]/25 text-[10px] font-semibold text-rose-300"
                        >
                          {f}
                        </span>
                      ))}
                      <span className="px-2 py-0.5 rounded bg-slate-800/80 text-[10px] text-slate-300">
                        {movie.languages.join(' • ')}
                      </span>
                    </div>
                  </div>

                  <Link
                    to={`/movie/${movie.id}`}
                    className="w-full py-2.5 rounded-xl bg-[#E11D48] hover:bg-rose-500 text-white text-sm font-semibold text-center transition-colors shadow-md shadow-[#E11D48]/20"
                  >
                    Book Tickets
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};
