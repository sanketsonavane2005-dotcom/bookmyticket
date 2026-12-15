import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Film, MapPin, Search, Ticket, Sparkles } from 'lucide-react';
import { CITIES } from '../data/movies';
import { City } from '../types';

interface NavbarProps {
  city: City;
  onCityChange: (city: City) => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  bookingCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  city,
  onCityChange,
  searchQuery = '',
  onSearchChange,
  bookingCount,
}) => {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B0F19]/85 backdrop-blur-xl no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E11D48] to-rose-700 flex items-center justify-center shadow-lg shadow-[#E11D48]/25 group-hover:scale-105 transition-transform">
            <Film className="w-5 h-5 text-white" />
          </div>
          <div className="leading-none">
            <span className="font-display text-xl font-bold tracking-tight text-white">
              Cine<span className="text-[#E11D48]">Vista</span>
            </span>
            <span className="hidden sm:flex items-center gap-1 text-[10px] text-slate-400 tracking-wider uppercase mt-0.5">
              <Sparkles className="w-2.5 h-2.5 text-[#E11D48]" /> Live Seat POV
            </span>
          </div>
        </Link>

        {/* Search bar on Home */}
        {isHome && onSearchChange && (
          <div className="hidden md:flex flex-1 max-w-md mx-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search movies, genres, formats..."
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#E11D48]/70 focus:bg-white/[0.07] transition-colors"
            />
          </div>
        )}

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* City Selector */}
          <div className="relative flex items-center bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 hover:border-white/20 transition-colors">
            <MapPin className="w-4 h-4 text-[#E11D48] mr-1.5 shrink-0" />
            <select
              aria-label="Select City"
              value={city}
              onChange={(e) => onCityChange(e.target.value as City)}
              className="bg-transparent text-sm font-medium text-slate-100 focus:outline-none cursor-pointer pr-1"
            >
              {CITIES.map((c) => (
                <option key={c} value={c} className="bg-[#0F172A] text-slate-100">
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* My Tickets */}
          <Link
            to="/tickets"
            className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#E11D48]/50 hover:bg-[#E11D48]/10 text-sm font-medium text-slate-200 transition-all"
          >
            <Ticket className="w-4 h-4 text-[#E11D48]" />
            <span className="hidden sm:inline">My Tickets</span>
            {bookingCount > 0 && (
              <span className="ml-0.5 px-1.5 py-0.2 rounded-full bg-[#E11D48] text-[10px] font-bold text-white">
                {bookingCount}
              </span>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
};
