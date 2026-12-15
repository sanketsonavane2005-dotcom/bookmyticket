import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  CheckCircle2,
  Coffee,
  CreditCard,
  Download,
  Eye,
  Minus,
  Plus,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { MOVIES, SNACK_COMBOS, THEATERS } from '../data/movies';
import { BookingRecord } from '../types';
import { getBookingById, saveBooking } from '../utils/storage';
import { MoviePoster } from '../components/MoviePoster';

interface TicketPageProps {
  onBookingsChange: () => void;
}

export const TicketPage: React.FC<TicketPageProps> = ({ onBookingsChange }) => {
  const { bookingId = '' } = useParams<{ bookingId: string }>();
  const [booking, setBooking] = useState<BookingRecord | undefined>(() => getBookingById(bookingId));
  const [snackCounts, setSnackCounts] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    const existing = getBookingById(bookingId);
    existing?.snacks.forEach((s) => {
      initial[s.comboId] = s.qty;
    });
    return initial;
  });
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    setBooking(getBookingById(bookingId));
  }, [bookingId]);

  if (!booking) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Booking not found</h2>
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#E11D48] hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Movies
        </Link>
      </div>
    );
  }

  const movie = MOVIES.find((m) => m.id === booking.movieId);
  const theater = THEATERS.find((t) => t.id === booking.theaterId);

  const snacksList = SNACK_COMBOS.filter((c) => (snackCounts[c.id] ?? 0) > 0).map((c) => ({
    comboId: c.id,
    name: c.name,
    qty: snackCounts[c.id],
    price: c.price,
  }));

  const snacksSubtotal = snacksList.reduce((sum, s) => sum + s.price * s.qty, 0);
  const grandTotal = booking.ticketSubtotal + snacksSubtotal + booking.convenienceFee;

  const updateSnack = (id: string, delta: number) => {
    setSnackCounts((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleConfirmPayment = () => {
    setProcessing(true);
    setTimeout(() => {
      const updated: BookingRecord = {
        ...booking,
        snacks: snacksList,
        snacksSubtotal,
        totalAmount: grandTotal,
        status: 'confirmed',
      };
      saveBooking(updated);
      setBooking(updated);
      setProcessing(false);
      onBookingsChange();
    }, 550);
  };

  const handleDownloadTicket = () => {
    const content = [
      'CINEVISTA E-TICKET',
      `Booking ID: ${booking.bookingId}`,
      `Movie: ${movie?.title ?? booking.movieId} (${booking.format}, ${booking.language})`,
      `Theater: ${theater?.name ?? booking.theaterId}, ${booking.city}`,
      `Showtime: ${booking.dateLabel} at ${booking.time}`,
      `Seats: ${booking.seats.map((s) => s.id).join(', ')}`,
      `Seat View Score: ${booking.avgViewScore}%`,
      `Total Paid: INR ${booking.totalAmount}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CineVista-${booking.bookingId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const qrPayload = JSON.stringify({
    id: booking.bookingId,
    movie: movie?.title,
    theater: theater?.name,
    time: `${booking.dateLabel} ${booking.time}`,
    seats: booking.seats.map((s) => s.id),
    viewScore: `${booking.avgViewScore}%`,
  });

  if (booking.status === 'pending') {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <Link
          to={`/book/${booking.showtimeId}`}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Modify Seats
        </Link>

        <div className="grid lg:grid-cols-[1.3fr_1fr] gap-6 items-start">
          {/* Left: Snacks & Combos */}
          <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-display text-xl font-bold text-white flex items-center gap-2">
                  <Coffee className="w-5 h-5 text-[#E11D48]" /> Grab a Bite!
                </h1>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pre-order snacks and skip the interval queue.
                </p>
              </div>
              <span className="text-[11px] px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300">
                Optional
              </span>
            </div>

            <div className="space-y-3">
              {SNACK_COMBOS.map((combo) => {
                const qty = snackCounts[combo.id] ?? 0;
                return (
                  <div
                    key={combo.id}
                    className="flex items-center justify-between gap-4 p-4 rounded-xl bg-white/[0.03] border border-white/10"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-white">{combo.name}</h3>
                        {combo.tag && (
                          <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                            {combo.tag}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400">{combo.description}</p>
                      <p className="text-sm font-bold text-slate-200">₹{combo.price}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => updateSnack(combo.id, 1)}
                          className="px-3.5 py-1.5 rounded-lg bg-[#E11D48]/15 border border-[#E11D48]/40 hover:bg-[#E11D48] text-rose-200 hover:text-white text-xs font-semibold transition-colors"
                        >
                          Add
                        </button>
                      ) : (
                        <div className="flex items-center gap-2 bg-white/10 rounded-lg p-1 border border-white/15">
                          <button
                            type="button"
                            onClick={() => updateSnack(combo.id, -1)}
                            className="p-1 rounded hover:bg-white/10 text-slate-200"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-white">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateSnack(combo.id, 1)}
                            className="p-1 rounded hover:bg-white/10 text-slate-200"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Right: Order Summary & Instant Pay */}
          <aside className="rounded-2xl border border-white/10 bg-[#0F172A]/90 p-5 sm:p-6 space-y-5 sticky top-20">
            <div className="space-y-1 border-b border-white/10 pb-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E11D48]">
                Booking Summary
              </span>
              <h2 className="font-display text-lg font-bold text-white">{movie?.title}</h2>
              <p className="text-xs text-slate-400">
                {theater?.name} • {booking.dateLabel} • {booking.time}
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>
                  Seats ({booking.seats.map((s) => s.id).join(', ')})
                </span>
                <span className="font-semibold text-white">₹{booking.ticketSubtotal}</span>
              </div>

              <div className="flex justify-between text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-3 py-2">
                <span className="flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" /> Average Seat View Score
                </span>
                <span className="font-bold">{booking.avgViewScore}% Optimal</span>
              </div>

              {snacksSubtotal > 0 && (
                <div className="flex justify-between text-slate-300">
                  <span>Food &amp; Beverages</span>
                  <span className="font-semibold text-white">₹{snacksSubtotal}</span>
                </div>
              )}

              <div className="flex justify-between text-slate-400 text-xs">
                <span>Convenience Fee &amp; GST</span>
                <span>₹{booking.convenienceFee}</span>
              </div>

              <div className="pt-3 border-t border-white/10 flex justify-between items-baseline">
                <span className="font-semibold text-white">Total Payable</span>
                <span className="font-display text-2xl font-bold text-white">₹{grandTotal}</span>
              </div>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={handleConfirmPayment}
              className="w-full py-3.5 rounded-xl bg-[#E11D48] hover:bg-rose-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#E11D48]/30 transition-all disabled:opacity-60"
            >
              <CreditCard className="w-4 h-4" />
              {processing ? 'Confirming Seats...' : `Pay ₹${grandTotal} & Confirm Ticket`}
            </button>

            <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Instant mock checkout • Saved locally in your browser
            </p>
          </aside>
        </div>
      </main>
    );
  }

  // CONFIRMED DIGITAL QR E-TICKET
  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex items-center justify-between no-print">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTicket}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-xs font-semibold text-slate-200 transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Download
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E11D48] hover:bg-rose-500 text-xs font-semibold text-white transition-colors"
          >
            <Printer className="w-3.5 h-3.5" /> Print E-Ticket
          </button>
        </div>
      </div>

      {/* Confirmation Banner */}
      <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 no-print">
        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
        <div className="text-xs sm:text-sm">
          <strong className="text-white">Booking Confirmed!</strong> Show this QR E-Ticket at the theater entrance.
        </div>
      </div>

      {/* Printable E-Ticket Card */}
      <article className="rounded-3xl overflow-hidden border border-white/15 bg-[#0F172A] shadow-2xl">
        <div className="grid sm:grid-cols-[190px_1fr]">
          {/* Poster Strip */}
          {movie && (
            <div className="h-44 sm:h-auto">
              <MoviePoster movie={movie} className="w-full h-full" compact />
            </div>
          )}

          {/* Details */}
          <div className="p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E11D48]">
                  CineVista M-Ticket
                </span>
                <h1 className="font-display text-2xl font-bold text-white mt-0.5">
                  {movie?.title ?? booking.movieId}
                </h1>
                <p className="text-xs text-slate-400">
                  {booking.format} • {booking.language}
                </p>
              </div>
              <div className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-xs font-bold text-emerald-300 flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {booking.avgViewScore}% View Score
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-white/10">
              <div>
                <span className="text-slate-400 block">Theater</span>
                <span className="font-semibold text-white">{theater?.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Date &amp; Time</span>
                <span className="font-semibold text-white">
                  {booking.dateLabel} • {booking.time}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Seats ({booking.seats.length})</span>
                <span className="font-bold text-rose-300 text-sm">
                  {booking.seats.map((s) => s.id).join(', ')}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Total Paid</span>
                <span className="font-bold text-white text-sm">₹{booking.totalAmount}</span>
              </div>
            </div>

            {booking.snacks.length > 0 && (
              <div className="text-xs bg-white/5 rounded-xl p-3 border border-white/10">
                <span className="text-slate-400 font-semibold block mb-1">Pre-ordered Snacks:</span>
                <span className="text-slate-200">
                  {booking.snacks.map((s) => `${s.qty}× ${s.name}`).join(' • ')}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Tear-off Perforated Divider + QR Code */}
        <div className="relative border-t border-dashed border-white/20 bg-black/30 p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-left">
            <div className="text-[11px] uppercase tracking-widest text-slate-400">Booking ID</div>
            <div className="font-mono text-xl font-bold text-white tracking-wider">{booking.bookingId}</div>
            <p className="text-xs text-slate-400 max-w-xs">
              Scan this QR code at the {theater?.city} entry gate and snack counter.
            </p>
          </div>

          <div className="p-3 rounded-2xl bg-white shadow-lg">
            <QRCodeSVG value={qrPayload} size={112} level="M" />
          </div>
        </div>
      </article>
    </main>
  );
};
