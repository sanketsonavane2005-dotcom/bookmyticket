import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Columns2,
  Film,
  Lightbulb,
  Ticket,
  AlertCircle,
  Eye,
  Glasses,
  Monitor,
} from 'lucide-react';
import { getDateTabs, getShowtimeById, MOVIES, THEATERS } from '../data/movies';
import { ScreenType, SeatCoordinate } from '../types';
import {
  calculateSeatPov,
  generateSeatGrid,
  getInitialSoldSeats,
} from '../utils/seatMath';
import { getConfirmedSeatsForShowtime, saveBooking } from '../utils/storage';
import { SeatMap } from '../components/SeatMap';
import { SeatView3D } from '../components/SeatView3D';

export const SeatBookingPage: React.FC = () => {
  const { showtimeId = '' } = useParams<{ showtimeId: string }>();
  const navigate = useNavigate();

  const showtime = useMemo(() => getShowtimeById(showtimeId), [showtimeId]);
  const movie = useMemo(
    () => (showtime ? MOVIES.find((m) => m.id === showtime.movieId) : undefined),
    [showtime]
  );
  const theater = useMemo(
    () => (showtime ? THEATERS.find((t) => t.id === showtime.theaterId) : undefined),
    [showtime]
  );
  const dateLabel = useMemo(() => {
    if (!showtime) return 'Today';
    return getDateTabs()[showtime.dateOffset]?.fullLabel ?? 'Today';
  }, [showtime]);

  const seats = useMemo(() => generateSeatGrid(), []);
  const soldSeats = useMemo(() => {
    const initial = getInitialSoldSeats(showtimeId);
    const confirmed = getConfirmedSeatsForShowtime(showtimeId);
    confirmed.forEach((id) => initial.add(id));
    return initial;
  }, [showtimeId]);

  const defaultSeat = useMemo(
    () => seats.find((s) => s.id === 'F7') ?? seats[0],
    [seats]
  );

  const [selectedSeats, setSelectedSeats] = useState<SeatCoordinate[]>([]);
  const [activePovSeat, setActivePovSeat] = useState<SeatCoordinate>(defaultSeat);
  const [lightsOn, setLightsOn] = useState(false);
  const [screenType, setScreenType] = useState<ScreenType>(() =>
    showtime?.format.includes('3D') ? '3d' : 'regular'
  );
  const [compareMode, setCompareMode] = useState(false);
  const [compareSlot, setCompareSlot] = useState<'A' | 'B'>('A');
  const [compareSeatIds, setCompareSeatIds] = useState<[string, string]>(['B4', 'F7']);
  const [limitWarning, setLimitWarning] = useState(false);

  if (!showtime || !movie || !theater) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="font-display text-2xl font-bold text-white">Showtime not found</h2>
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-zinc-300 hover:underline">
          <ArrowLeft className="w-4 h-4" /> Back to Movies
        </Link>
      </div>
    );
  }

  const handleSeatHover = (seat: SeatCoordinate) => {
    setActivePovSeat(seat);
  };

  const handleSeatClick = (seat: SeatCoordinate) => {
    setActivePovSeat(seat);
    if (compareMode) {
      setCompareSeatIds((prev) =>
        compareSlot === 'A' ? [seat.id, prev[1]] : [prev[0], seat.id]
      );
      setCompareSlot((s) => (s === 'A' ? 'B' : 'A'));
    }

    setSelectedSeats((prev) => {
      const exists = prev.some((s) => s.id === seat.id);
      if (exists) {
        setLimitWarning(false);
        return prev.filter((s) => s.id !== seat.id);
      }
      if (prev.length >= 6) {
        setLimitWarning(true);
        return prev;
      }
      setLimitWarning(false);
      return [...prev, seat];
    });
  };

  const ticketSubtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0);

  const handleProceed = () => {
    if (selectedSeats.length === 0) return;
    const avgViewScore = Math.round(
      selectedSeats.reduce(
        (sum, s) => sum + calculateSeatPov(s.rowIndex, s.col).viewScore,
        0
      ) / selectedSeats.length
    );

    const convenienceFee = Math.round(selectedSeats.length * 32);
    const bookingId = `CV${Date.now().toString(36).toUpperCase()}`;

    saveBooking({
      bookingId,
      showtimeId: showtime.id,
      movieId: movie.id,
      theaterId: theater.id,
      city: theater.city,
      dateLabel,
      time: showtime.time,
      format: showtime.format,
      language: showtime.language,
      seats: selectedSeats,
      avgViewScore,
      snacks: [],
      ticketSubtotal,
      snacksSubtotal: 0,
      convenienceFee,
      totalAmount: ticketSubtotal + convenienceFee,
      status: 'pending',
      createdAt: new Date().toISOString(),
    });

    navigate(`/ticket/${bookingId}`);
  };

  const compareSeatA = seats.find((s) => s.id === compareSeatIds[0]) ?? defaultSeat;
  const compareSeatB = seats.find((s) => s.id === compareSeatIds[1]) ?? defaultSeat;

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-6 pb-28">
      {/* Top Info Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <Link
            to={`/movie/${movie.id}`}
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Change Showtime
          </Link>
          <h1 className="font-display text-xl sm:text-2xl font-bold text-white flex flex-wrap items-center gap-2">
            {movie.title}
            <span className="px-2 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-xs text-zinc-200">
              {showtime.format}
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400">
            {theater.name} • {dateLabel} • <span className="text-slate-200 font-semibold">{showtime.time}</span> ({showtime.language})
          </p>
        </div>

        {/* POV Simulator Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* 2 Screen Types: 3D Movies vs Regular Screening */}
          <div className="inline-flex rounded-xl bg-zinc-900 border border-zinc-800 p-1">
            <button
              type="button"
              onClick={() => setScreenType('3d')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                screenType === '3d' ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Glasses className="w-3.5 h-3.5" /> 3D Screen
            </button>
            <button
              type="button"
              onClick={() => setScreenType('regular')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                screenType === 'regular' ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" /> Regular 2D
            </button>
          </div>

          <div className="inline-flex rounded-xl bg-white/5 border border-white/10 p-1">
            <button
              type="button"
              onClick={() => setLightsOn(false)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                !lightsOn ? 'bg-zinc-100 text-zinc-950 shadow' : 'text-zinc-300 hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5" /> Trailer Playing
            </button>
            <button
              type="button"
              onClick={() => setLightsOn(true)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                lightsOn ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" /> Lights On
            </button>
          </div>

          <button
            type="button"
            onClick={() => setCompareMode((c) => !c)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-all ${
              compareMode
                ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                : 'bg-white/5 border-white/10 text-slate-300 hover:border-white/25'
            }`}
          >
            <Columns2 className="w-4 h-4" />
            Compare Two Seats
          </button>
        </div>
      </div>

      {limitWarning && (
        <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          You can select a maximum of 6 seats per booking. Click a selected seat to deselect it.
        </div>
      )}

      {/* Split-Screen: Left Seat Map, Right Live POV */}
      <div className="grid lg:grid-cols-[1.08fr_1fr] gap-6 items-start">
        {/* Left Panel: 2D Seat Map */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 text-zinc-300" />
              Hover or tap any seat to preview its 3D theater perspective
            </span>
            <span>{selectedSeats.length}/6 selected</span>
          </div>

          <SeatMap
            seats={seats}
            soldSeats={soldSeats}
            selectedSeats={selectedSeats}
            activePovSeat={activePovSeat}
            screenType={screenType}
            compareMode={compareMode}
            compareSeatIds={compareSeatIds}
            onSeatClick={handleSeatClick}
            onSeatHover={handleSeatHover}
          />
        </div>

        {/* Right Panel: Live "View From Your Seat" Simulator */}
        <div className="space-y-4 lg:sticky lg:top-20">
          {compareMode ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-sky-500/10 border border-sky-400/30 text-xs text-sky-200">
                <span>
                  Click seats on the map to assign{' '}
                  <strong className="text-white">Seat {compareSlot}</strong>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setCompareSlot('A')}
                    className={`px-2 py-0.5 rounded font-bold ${
                      compareSlot === 'A' ? 'bg-sky-400 text-slate-950' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    A: {compareSeatA.id}
                  </button>
                  <button
                    type="button"
                    onClick={() => setCompareSlot('B')}
                    className={`px-2 py-0.5 rounded font-bold ${
                      compareSlot === 'B' ? 'bg-sky-400 text-slate-950' : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    B: {compareSeatB.id}
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 gap-3">
                <SeatView3D
                  seat={compareSeatA}
                  movie={movie}
                  lightsOn={lightsOn}
                  screenType={screenType}
                  label="Seat A"
                  compact
                />
                <SeatView3D
                  seat={compareSeatB}
                  movie={movie}
                  lightsOn={lightsOn}
                  screenType={screenType}
                  label="Seat B"
                  compact
                />
              </div>
            </div>
          ) : (
            <SeatView3D
              seat={activePovSeat}
              movie={movie}
              lightsOn={lightsOn}
              screenType={screenType}
            />
          )}

          {/* Quick Seat Comparison Presets */}
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400 font-medium">Jump POV to:</span>
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Front (B7)', id: 'B7' },
                { label: 'Side Corner (E1)', id: 'E1' },
                { label: 'Prime Center (F7)', id: 'F7' },
                { label: 'VIP Back (J7)', id: 'J7' },
              ].map((preset) => {
                const target = seats.find((s) => s.id === preset.id);
                if (!target) return null;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setActivePovSeat(target)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-colors ${
                      activePovSeat.id === preset.id
                        ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Checkout Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 border-t border-zinc-800 bg-[#09090B]/95 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs text-zinc-400">Selected Seats:</span>
            {selectedSeats.length === 0 ? (
              <span className="text-xs font-medium text-zinc-500">Tap seats on the map to select (up to 6)</span>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {selectedSeats.map((s) => (
                  <span
                    key={s.id}
                    className="px-2.5 py-0.5 rounded-lg bg-zinc-800 border border-zinc-600 text-xs font-bold text-zinc-100"
                  >
                    {s.id}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-4">
            <div className="text-right">
              <div className="text-[11px] text-zinc-400">Tickets Subtotal</div>
              <div className="font-display text-xl font-bold text-white">₹{ticketSubtotal}</div>
            </div>
            <button
              type="button"
              disabled={selectedSeats.length === 0}
              onClick={handleProceed}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-zinc-100 hover:bg-white disabled:bg-zinc-900 disabled:text-zinc-600 disabled:cursor-not-allowed text-zinc-950 font-semibold text-sm shadow-lg transition-all"
            >
              <Ticket className="w-4 h-4" />
              Proceed to Checkout
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
