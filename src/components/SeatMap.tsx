import React from 'react';
import { SeatCoordinate } from '../types';
import { COLS_PER_ROW, ROWS, getTierForRow } from '../utils/seatMath';

interface SeatMapProps {
  seats: SeatCoordinate[];
  soldSeats: Set<string>;
  selectedSeats: SeatCoordinate[];
  activePovSeat: SeatCoordinate;
  compareMode: boolean;
  compareSeatIds: [string, string];
  onSeatClick: (seat: SeatCoordinate) => void;
  onSeatHover: (seat: SeatCoordinate) => void;
}

export const SeatMap: React.FC<SeatMapProps> = ({
  seats,
  soldSeats,
  selectedSeats,
  activePovSeat,
  compareMode,
  compareSeatIds,
  onSeatClick,
  onSeatHover,
}) => {
  const selectedIds = new Set(selectedSeats.map((s) => s.id));

  const seatsByRow = ROWS.map((row, rowIndex) => ({
    row,
    rowIndex,
    tierInfo: getTierForRow(rowIndex),
    rowSeats: seats.filter((s) => s.row === row),
  }));

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-4 sm:p-6 space-y-5">
      {/* Curved Screen Indicator */}
      <div className="flex flex-col items-center space-y-2 pb-2">
        <div className="w-4/5 max-w-md h-3 rounded-t-[100%] border-t-4 border-[#E11D48] shadow-[0_-8px_24px_rgba(225,29,72,0.55)]" />
        <span className="text-[10px] font-semibold tracking-[0.35em] text-slate-400 uppercase">
          All Eyes This Way Please • Curved Screen
        </span>
      </div>

      {/* Seat Grid */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-[520px] space-y-1.5">
          {seatsByRow.map(({ row, rowIndex, tierInfo, rowSeats }) => {
            const showTierHeader = rowIndex === 0 || rowIndex === 3 || rowIndex === 8;

            return (
              <React.Fragment key={row}>
                {showTierHeader && (
                  <div className="flex items-center justify-between pt-3 pb-1 px-1 border-b border-white/5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                      {tierInfo.label}
                    </span>
                    <span className="text-[11px] font-bold text-[#E11D48]">₹{tierInfo.price}</span>
                  </div>
                )}

                <div className="flex items-center justify-center gap-1.5 py-0.5">
                  <span className="w-5 text-[11px] font-mono font-bold text-slate-400 text-right mr-1">
                    {row}
                  </span>

                  {rowSeats.map((seat) => {
                    const isSold = soldSeats.has(seat.id);
                    const isSelected = selectedIds.has(seat.id);
                    const isPovActive = activePovSeat.id === seat.id;
                    const isCompareA = compareMode && compareSeatIds[0] === seat.id;
                    const isCompareB = compareMode && compareSeatIds[1] === seat.id;
                    const isVip = seat.tier === 'vip';

                    const aisleGap = seat.col === COLS_PER_ROW / 2 ? 'mr-4 sm:mr-6' : '';

                    return (
                      <button
                        key={seat.id}
                        type="button"
                        disabled={isSold}
                        onClick={() => onSeatClick(seat)}
                        onMouseEnter={() => onSeatHover(seat)}
                        title={`Row ${seat.row}, Seat ${seat.col} • ₹${seat.price}${isSold ? ' (Sold)' : ''}`}
                        className={`relative ${aisleGap} ${
                          isVip ? 'w-7 h-7 sm:w-8 sm:h-7 rounded-t-lg rounded-b-sm' : 'w-6 h-6 sm:w-7 sm:h-6 rounded-t-md rounded-b-sm'
                        } text-[10px] font-semibold transition-all duration-150 flex items-center justify-center border ${
                          isSold
                            ? 'bg-slate-800/70 border-slate-700/60 text-slate-600 cursor-not-allowed'
                            : isSelected
                            ? 'bg-[#E11D48] border-rose-300 text-white shadow-md shadow-[#E11D48]/40 scale-105'
                            : isVip
                            ? 'bg-amber-500/10 border-amber-400/50 text-amber-200 hover:bg-amber-500/25 hover:scale-110'
                            : 'bg-emerald-500/10 border-emerald-500/45 text-emerald-200 hover:bg-emerald-500/25 hover:scale-110'
                        } ${isPovActive && !isSold ? 'ring-2 ring-sky-400 ring-offset-1 ring-offset-[#0B0F19]' : ''}`}
                      >
                        {seat.col}
                        {(isCompareA || isCompareB) && (
                          <span className="absolute -top-2 -right-1.5 w-3.5 h-3.5 rounded-full bg-sky-400 text-[#0B0F19] text-[8px] font-extrabold flex items-center justify-center shadow">
                            {isCompareA ? 'A' : 'B'}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  <span className="w-5 text-[11px] font-mono font-bold text-slate-400 text-left ml-1">
                    {row}
                  </span>
                </div>
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-white/10 text-[11px] text-slate-300">
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-emerald-500/15 border border-emerald-500/50 inline-block" />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-amber-500/15 border border-amber-400/50 inline-block" />
          VIP Recliner
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-[#E11D48] border border-rose-300 inline-block" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-slate-800 border border-slate-700 inline-block" />
          Sold
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded ring-2 ring-sky-400 inline-block" />
          Active POV
        </span>
      </div>
    </div>
  );
};
