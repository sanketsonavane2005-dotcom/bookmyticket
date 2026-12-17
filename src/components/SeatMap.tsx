import React from 'react';
import { ScreenType, SeatCoordinate } from '../types';
import { COLS_PER_ROW, ROWS, getTierForRow } from '../utils/seatMath';

interface SeatMapProps {
  seats: SeatCoordinate[];
  soldSeats: Set<string>;
  selectedSeats: SeatCoordinate[];
  activePovSeat: SeatCoordinate;
  screenType: ScreenType;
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
  screenType,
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
      {/* Screen Indicator (Curved 3D vs Flat Regular 2D) */}
      <div className="flex flex-col items-center space-y-2 pb-2">
        {screenType === '3d' ? (
          <div className="w-4/5 max-w-md h-3.5 rounded-t-[100%] border-t-4 border-sky-300/90 shadow-[0_-8px_24px_rgba(125,211,252,0.28)] transition-all" />
        ) : (
          <div className="w-3/4 max-w-sm h-1.5 rounded-full bg-zinc-300 shadow-[0_0_16px_rgba(255,255,255,0.2)] transition-all" />
        )}
        <span className="text-[10px] font-semibold tracking-[0.3em] text-zinc-400 uppercase">
          {screenType === '3d' ? 'Curved 3D Silver Screen • All Eyes This Way' : 'Regular 2D Flat Screen • All Eyes This Way'}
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
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-300">
                      {tierInfo.label}
                    </span>
                    <span className="text-[11px] font-bold text-zinc-100">₹{tierInfo.price}</span>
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
                          isVip ? 'w-7 h-7 sm:w-8 sm:h-7 rounded-t-xl rounded-b-md' : 'w-6 h-6 sm:w-7 sm:h-6 rounded-t-lg rounded-b-md'
                        } text-[10px] font-semibold transition-all duration-150 flex items-center justify-center border-t-2 border-x border-b-2 ${
                          isSold
                            ? 'bg-zinc-950 border-zinc-900 text-zinc-700 cursor-not-allowed shadow-inner'
                            : isSelected
                            ? 'bg-gradient-to-b from-white to-zinc-300 border-white text-zinc-950 shadow-[0_4px_12px_rgba(255,255,255,0.28),inset_0_-2px_4px_rgba(0,0,0,0.2)] scale-105'
                            : isVip
                            ? 'bg-gradient-to-b from-zinc-700 to-zinc-900 border-zinc-500 text-zinc-100 shadow-[0_3px_6px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.2)] hover:from-zinc-600 hover:to-zinc-800 hover:scale-110'
                            : 'bg-gradient-to-b from-zinc-800 to-zinc-950 border-zinc-700 text-zinc-300 shadow-[0_3px_5px_rgba(0,0,0,0.55),inset_0_1px_1px_rgba(255,255,255,0.12)] hover:from-zinc-700 hover:to-zinc-900 hover:border-zinc-500 hover:scale-110'
                        } ${isPovActive && !isSold ? 'ring-2 ring-white ring-offset-1 ring-offset-[#09090B]' : ''}`}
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
      <div className="flex flex-wrap items-center justify-center gap-4 pt-3 border-t border-zinc-800 text-[11px] text-zinc-300">
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-zinc-900 border border-zinc-700 inline-block" />
          Available
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-zinc-800 border border-zinc-500 inline-block" />
          VIP Recliner
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-zinc-100 border border-white inline-block" />
          Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded bg-zinc-950 border border-zinc-900 inline-block" />
          Sold
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-4 h-4 rounded ring-2 ring-white inline-block" />
          Active POV
        </span>
      </div>
    </div>
  );
};
