import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Ticket, Eye, Calendar } from 'lucide-react';
import { MOVIES, THEATERS } from '../data/movies';
import { getAllBookings } from '../utils/storage';

export const MyTicketsPage: React.FC = () => {
  const bookings = getAllBookings();

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors mb-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Movies
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white">My Tickets</h1>
        </div>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-12 text-center space-y-3">
          <Ticket className="w-10 h-10 text-slate-500 mx-auto" />
          <p className="text-slate-300 font-medium">You haven&apos;t booked any tickets yet.</p>
          <Link
            to="/"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#E11D48] hover:bg-rose-500 text-white text-xs font-semibold"
          >
            Browse Now Showing
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => {
            const movie = MOVIES.find((m) => m.id === b.movieId);
            const theater = THEATERS.find((t) => t.id === b.theaterId);
            return (
              <Link
                key={b.bookingId}
                to={`/ticket/${b.bookingId}`}
                className="block rounded-2xl border border-white/10 bg-white/[0.03] hover:border-[#E11D48]/50 p-5 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs text-slate-400">{b.bookingId}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          b.status === 'confirmed'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {b.status === 'confirmed' ? 'Confirmed' : 'Pending Payment'}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-bold text-white">{movie?.title ?? b.movieId}</h2>
                    <p className="text-xs text-slate-400 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#E11D48]" />
                      {theater?.name} • {b.dateLabel} • {b.time}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-xs text-slate-400">
                        Seats: <span className="text-white font-semibold">{b.seats.map((s) => s.id).join(', ')}</span>
                      </div>
                      <div className="text-xs text-emerald-300 flex items-center justify-end gap-1 mt-0.5">
                        <Eye className="w-3 h-3" /> {b.avgViewScore}% View Score
                      </div>
                    </div>
                    <div className="font-display text-lg font-bold text-white">₹{b.totalAmount}</div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </main>
  );
};
