export type City = 'Mumbai' | 'Pune' | 'Bengaluru' | 'Delhi';

export type Genre = 'Action' | 'Sci-Fi' | 'Thriller' | 'Drama';

export type FormatBadge = 'IMAX 3D' | 'RealD 3D' | 'IMAX 2D' | 'Dolby Atmos' | '4DX' | '2D';

export type ScreenType = 'regular' | '3d';

export interface CastMember {
  name: string;
  role: string;
  initials: string;
  accent: string;
}

export interface Movie {
  id: string;
  title: string;
  tagline: string;
  synopsis: string;
  genres: Genre[];
  rating: number;
  votes: string;
  duration: string;
  releaseDate: string;
  certificate: 'U/A 13+' | 'U/A 16+' | 'A' | 'U';
  languages: string[];
  formats: FormatBadge[];
  /** CSS gradient + procedural SVG art config so zero external images can break */
  posterTheme: {
    primary: string;
    secondary: string;
    glow: string;
    motif: 'orbit' | 'prism' | 'horizon' | 'monolith' | 'pulse' | 'vortex';
  };
  cast: CastMember[];
}

export interface Theater {
  id: string;
  name: string;
  city: City;
  area: string;
  amenities: string[];
}

export interface Showtime {
  id: string;
  movieId: string;
  theaterId: string;
  dateOffset: number; // 0 = today, 1 = tomorrow, etc.
  time: string;
  format: FormatBadge;
  language: string;
  availability: 'available' | 'filling_fast';
}

export type SeatTier = 'classic' | 'prime' | 'vip';

export interface SeatCoordinate {
  id: string; // e.g. "F8"
  row: string; // "A".."J"
  rowIndex: number; // 0..9
  col: number; // 1..14
  tier: SeatTier;
  price: number;
}

export interface SeatPovMetrics {
  distanceMeters: number;
  horizontalAngleDeg: number;
  verticalPitchDeg: number;
  screenFillPercent: number;
  viewScore: number; // 0-100
  comfortLabel: 'Optimal Eye-Level' | 'Slight Neck Tilt' | 'Steep Neck Tilt' | 'Angled Side View' | 'VIP Panoramic';
  comfortColor: 'emerald' | 'amber' | 'rose';
  perspective: {
    rotateX: number;
    rotateY: number;
    scale: number;
    translateX: number;
    translateY: number;
  };
}

export interface SnackCombo {
  id: string;
  name: string;
  description: string;
  price: number;
  tag?: string;
}

export interface BookingRecord {
  bookingId: string;
  showtimeId: string;
  movieId: string;
  theaterId: string;
  city: City;
  dateLabel: string;
  time: string;
  format: FormatBadge;
  language: string;
  seats: SeatCoordinate[];
  avgViewScore: number;
  snacks: { comboId: string; name: string; qty: number; price: number }[];
  ticketSubtotal: number;
  snacksSubtotal: number;
  convenienceFee: number;
  totalAmount: number;
  status: 'pending' | 'confirmed';
  createdAt: string;
}
