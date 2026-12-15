import { SeatCoordinate, SeatPovMetrics, SeatTier } from '../types';

export const ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'] as const;
export const COLS_PER_ROW = 14;

export function getTierForRow(rowIndex: number): { tier: SeatTier; price: number; label: string } {
  if (rowIndex <= 2) {
    return { tier: 'classic', price: 220, label: 'Classic Front' };
  }
  if (rowIndex <= 7) {
    return { tier: 'prime', price: 350, label: 'Prime Middle' };
  }
  return { tier: 'vip', price: 550, label: 'Recliner VIP' };
}

export function generateSeatGrid(): SeatCoordinate[] {
  const seats: SeatCoordinate[] = [];
  ROWS.forEach((row, rowIndex) => {
    const { tier, price } = getTierForRow(rowIndex);
    for (let col = 1; col <= COLS_PER_ROW; col++) {
      seats.push({
        id: `${row}${col}`,
        row,
        rowIndex,
        col,
        tier,
        price,
      });
    }
  });
  return seats;
}

/**
 * Deterministic pseudo-random ~25% sold seats for a given showtimeId
 */
export function getInitialSoldSeats(showtimeId: string): Set<string> {
  const sold = new Set<string>();
  let hash = 2166136261;
  for (let i = 0; i < showtimeId.length; i++) {
    hash ^= showtimeId.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  ROWS.forEach((row, rIdx) => {
    for (let col = 1; col <= COLS_PER_ROW; col++) {
      const seed = Math.imul(hash ^ (rIdx * 31 + col * 17), 2654435761) >>> 0;
      // Slightly higher occupancy in prime rows D-H
      const threshold = rIdx >= 3 && rIdx <= 7 ? 0.31 : 0.19;
      if ((seed % 1000) / 1000 < threshold) {
        sold.add(`${row}${col}`);
      }
    }
  });
  return sold;
}

/**
 * Computes realistic auditorium geometry & CSS 3D perspective parameters for any seat (rowIndex 0..9, col 1..14)
 */
export function calculateSeatPov(rowIndex: number, col: number): SeatPovMetrics {
  // Distance from screen: Row A (0) = 5.2m, Row J (9) = 19.6m
  const distanceMeters = Number((5.2 + rowIndex * 1.6).toFixed(1));

  // Center column is 7.5 (between col 7 and 8)
  const centerCol = (COLS_PER_ROW + 1) / 2; // 7.5
  const colOffset = col - centerCol; // -6.5 to +6.5
  const normalizedX = colOffset / 6.5; // -1 (far left) to +1 (far right)

  // Horizontal angle (yaw) in degrees: steeper when closer to screen
  const yawFactor = 26 - rowIndex * 1.1; // front corners feel more angled
  const horizontalAngleDeg = Number((normalizedX * yawFactor).toFixed(1));

  // Vertical pitch: Front rows look UP (+pitch), center-prime rows E-G are eye-level (~0 to +3), back rows slightly downward (-4)
  // Row 0 (A) -> +22 deg upward neck tilt
  // Row 5 (F) -> +2 deg (optimal eye-level)
  // Row 9 (J) -> -4.5 deg (elevated stadium VIP)
  const verticalPitchDeg = Number((22 - rowIndex * 3.0).toFixed(1));

  // Screen fill percentage (horizontal FOV occupied by the 18m-wide screen)
  // Closer = larger scale & higher fill, farther = smaller scale
  const rawFill = Math.min(98, Math.max(42, Math.round(96 - rowIndex * 5.2 - Math.abs(normalizedX) * 6)));

  // View Score (0-100): Optimal around rows E-G (index 4-6) and center columns (5-10)
  const rowPenalty =
    rowIndex <= 2
      ? (3 - rowIndex) * 9.5 // front rows have neck strain
      : rowIndex >= 8
      ? (rowIndex - 7) * 3.5 // back rows are slightly far
      : Math.abs(rowIndex - 5) * 1.5; // E, F, G are sweet spot

  const colPenalty = Math.pow(Math.abs(normalizedX), 1.6) * 20;
  const viewScore = Math.max(54, Math.min(99, Math.round(99 - rowPenalty - colPenalty)));

  let comfortLabel: SeatPovMetrics['comfortLabel'] = 'Optimal Eye-Level';
  let comfortColor: SeatPovMetrics['comfortColor'] = 'emerald';

  if (rowIndex <= 1) {
    comfortLabel = 'Steep Neck Tilt';
    comfortColor = 'rose';
  } else if (rowIndex === 2) {
    comfortLabel = 'Slight Neck Tilt';
    comfortColor = 'amber';
  } else if (Math.abs(normalizedX) > 0.68) {
    comfortLabel = 'Angled Side View';
    comfortColor = 'amber';
  } else if (rowIndex >= 8) {
    comfortLabel = 'VIP Panoramic';
    comfortColor = 'emerald';
  }

  // CSS 3D Transform parameters for the virtual theater screen & auditorium
  // Front rows: larger scale, positive rotateX (tilted back because viewer looks up)
  // Left seats (normalizedX < 0): screen appears shifted right and rotated around Y
  const scale = Number((1.34 - rowIndex * 0.068).toFixed(3));
  const rotateX = Number((16 - rowIndex * 2.1).toFixed(2));
  const rotateY = Number((-normalizedX * (19 - rowIndex * 0.8)).toFixed(2));
  const translateX = Number((-normalizedX * (42 - rowIndex * 1.8)).toFixed(1));
  const translateY = Number((18 - rowIndex * 3.2).toFixed(1));

  return {
    distanceMeters,
    horizontalAngleDeg,
    verticalPitchDeg,
    screenFillPercent: rawFill,
    viewScore,
    comfortLabel,
    comfortColor,
    perspective: {
      rotateX,
      rotateY,
      scale,
      translateX,
      translateY,
    },
  };
}
