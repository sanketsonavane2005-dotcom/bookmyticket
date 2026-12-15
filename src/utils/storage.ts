import { BookingRecord, City } from '../types';

const BOOKINGS_KEY = 'cinevista_bookings_v1';
const CITY_KEY = 'cinevista_city_v1';

export function getStoredCity(): City {
  try {
    const val = localStorage.getItem(CITY_KEY);
    if (val === 'Mumbai' || val === 'Pune' || val === 'Bengaluru' || val === 'Delhi') {
      return val;
    }
  } catch {
    // ignore storage errors
  }
  return 'Mumbai';
}

export function setStoredCity(city: City): void {
  try {
    localStorage.setItem(CITY_KEY, city);
  } catch {
    // ignore
  }
}

export function getAllBookings(): BookingRecord[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function getBookingById(bookingId: string): BookingRecord | undefined {
  return getAllBookings().find((b) => b.bookingId === bookingId);
}

export function saveBooking(booking: BookingRecord): void {
  const all = getAllBookings();
  const idx = all.findIndex((b) => b.bookingId === booking.bookingId);
  if (idx >= 0) {
    all[idx] = booking;
  } else {
    all.unshift(booking);
  }
  try {
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(all));
  } catch {
    // ignore
  }
}

export function getConfirmedSeatsForShowtime(showtimeId: string): Set<string> {
  const bookings = getAllBookings();
  const occupied = new Set<string>();
  for (const b of bookings) {
    if (b.showtimeId === showtimeId && b.status === 'confirmed') {
      b.seats.forEach((s) => occupied.add(s.id));
    }
  }
  return occupied;
}
