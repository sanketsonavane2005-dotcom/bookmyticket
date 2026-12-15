import { Movie, Theater, Showtime, SnackCombo, City } from '../types';

export const CITIES: City[] = ['Mumbai', 'Pune', 'Bengaluru', 'Delhi'];

export const MOVIES: Movie[] = [
  {
    id: 'solar-eclipse-2099',
    title: 'Solaris Horizon',
    tagline: 'Beyond the event horizon, time remembers.',
    synopsis:
      'When a deep-space relay station near Kepler-186f goes dark, mission commander Aria Vance leads a four-person rescue crew into a collapsing Dyson sphere where every transmission arrives from the future.',
    genres: ['Sci-Fi', 'Thriller'],
    rating: 9.2,
    votes: '148.4K',
    duration: '2h 38m',
    releaseDate: 'Now Showing',
    certificate: 'U/A 13+',
    languages: ['English', 'Hindi', 'Tamil'],
    formats: ['IMAX 2D', 'Dolby Atmos', '4DX'],
    posterTheme: {
      primary: '#0F172A',
      secondary: '#E11D48',
      glow: '#F97316',
      motif: 'orbit',
    },
    cast: [
      { name: 'Rhea Kapoor', role: 'Cmdr. Aria Vance', initials: 'RK', accent: '#E11D48' },
      { name: 'Vikram Seth', role: 'Dr. Julian Kael', initials: 'VS', accent: '#F97316' },
      { name: 'Elena Rostova', role: 'Lt. Mara Sol', initials: 'ER', accent: '#38BDF8' },
      { name: 'Devansh Nair', role: 'AI Voice: HELIOS', initials: 'DN', accent: '#A855F7' },
    ],
  },
  {
    id: 'crimson-protocol',
    title: 'Crimson Protocol',
    tagline: 'One rogue agent. Twelve hours to erase the grid.',
    synopsis:
      'After an encrypted satellite key is stolen from Mumbai’s cyber-defense vault, disavowed operative Kabir Malhotra must outrun his own agency across high-speed monorails and neon-drenched docks.',
    genres: ['Action', 'Thriller'],
    rating: 8.8,
    votes: '96.2K',
    duration: '2h 19m',
    releaseDate: 'Now Showing',
    certificate: 'U/A 16+',
    languages: ['Hindi', 'English', 'Telugu'],
    formats: ['IMAX 2D', '4DX', '2D'],
    posterTheme: {
      primary: '#1E0B18',
      secondary: '#E11D48',
      glow: '#FB7185',
      motif: 'pulse',
    },
    cast: [
      { name: 'Arjun Mehta', role: 'Kabir Malhotra', initials: 'AM', accent: '#E11D48' },
      { name: 'Tara Deshmukh', role: 'Director Nisha', initials: 'TD', accent: '#F43F5E' },
      { name: 'Marcus Vance', role: 'Vex', initials: 'MV', accent: '#6366F1' },
    ],
  },
  {
    id: 'neon-monsoon',
    title: 'Neon Monsoon',
    tagline: 'In a city that never dries, every memory has a price.',
    synopsis:
      'A nocturnal jazz pianist in near-future Bengaluru discovers that his late brother’s vinyl recordings contain hidden neural memories sought by the city’s most powerful syndicate.',
    genres: ['Drama', 'Thriller'],
    rating: 8.6,
    votes: '54.1K',
    duration: '2h 11m',
    releaseDate: 'Now Showing',
    certificate: 'U/A 13+',
    languages: ['Hindi', 'Kannada', 'English'],
    formats: ['Dolby Atmos', '2D'],
    posterTheme: {
      primary: '#081C24',
      secondary: '#06B6D4',
      glow: '#8B5CF6',
      motif: 'prism',
    },
    cast: [
      { name: 'Ishaan Verma', role: 'Rohan Rao', initials: 'IV', accent: '#06B6D4' },
      { name: 'Meera Iyer', role: 'Ananya', initials: 'MI', accent: '#8B5CF6' },
      { name: 'Prakash Raj', role: 'Inspector Shetty', initials: 'PR', accent: '#F59E0B' },
    ],
  },
  {
    id: 'apex-velocity',
    title: 'Apex Velocity',
    tagline: 'At 380 km/h, hesitation is fatal.',
    synopsis:
      'An underdog engineering team enters the nocturnal Street-Formula World Championship with an experimental hydrogen-electric prototype, pushing driver Maya Lin to the edge of human endurance.',
    genres: ['Action', 'Drama'],
    rating: 8.9,
    votes: '112.7K',
    duration: '2h 25m',
    releaseDate: 'Now Showing',
    certificate: 'U',
    languages: ['English', 'Hindi'],
    formats: ['4DX', 'IMAX 2D', 'Dolby Atmos'],
    posterTheme: {
      primary: '#18110B',
      secondary: '#F59E0B',
      glow: '#EF4444',
      motif: 'horizon',
    },
    cast: [
      { name: 'Maya Lin', role: 'Maya Lin', initials: 'ML', accent: '#F59E0B' },
      { name: 'Liam O’Connor', role: 'Crew Chief', initials: 'LO', accent: '#EF4444' },
      { name: 'Samar Khan', role: 'Rival #1', initials: 'SK', accent: '#3B82F6' },
    ],
  },
  {
    id: 'echoes-of-obsidian',
    title: 'Echoes of Obsidian',
    tagline: 'Some doors beneath the Earth were never meant to open.',
    synopsis:
      'Geologists mapping an uncharted cavern system beneath the Western Ghats uncover a resonant obsidian monolith that alters gravity and fractures the team’s perception of reality.',
    genres: ['Sci-Fi', 'Thriller', 'Action'],
    rating: 8.4,
    votes: '41.9K',
    duration: '2h 06m',
    releaseDate: 'Now Showing',
    certificate: 'U/A 16+',
    languages: ['English', 'Hindi', 'Malayalam'],
    formats: ['Dolby Atmos', 'IMAX 2D'],
    posterTheme: {
      primary: '#110D21',
      secondary: '#8B5CF6',
      glow: '#EC4899',
      motif: 'monolith',
    },
    cast: [
      { name: 'Zoya Akhtar', role: 'Dr. Kavya Sen', initials: 'ZA', accent: '#8B5CF6' },
      { name: 'Siddharth Roy', role: 'Aarav', initials: 'SR', accent: '#EC4899' },
      { name: 'Kenji Sato', role: 'Prof. Sato', initials: 'KS', accent: '#10B981' },
    ],
  },
  {
    id: 'the-last-symphony',
    title: 'The Last Symphony',
    tagline: 'A lifetime of silence, broken by a single encore.',
    synopsis:
      'A celebrated conductor losing his hearing teams up with a young street percussionist to stage one final, unforgettable performance at the Royal Opera House.',
    genres: ['Drama'],
    rating: 9.0,
    votes: '68.5K',
    duration: '2h 04m',
    releaseDate: 'Now Showing',
    certificate: 'U',
    languages: ['Hindi', 'English'],
    formats: ['Dolby Atmos', '2D'],
    posterTheme: {
      primary: '#1B1410',
      secondary: '#D97706',
      glow: '#FDE68A',
      motif: 'vortex',
    },
    cast: [
      { name: 'Naseeruddin S.', role: 'Maestro Irfan', initials: 'NS', accent: '#D97706' },
      { name: 'Alia Sen', role: 'Zara', initials: 'AS', accent: '#F59E0B' },
    ],
  },
];

export const THEATERS: Theater[] = [
  // Mumbai
  {
    id: 'pvr-palladium-mum',
    name: 'PVR ICON: Phoenix Palladium',
    city: 'Mumbai',
    area: 'Lower Parel, Mumbai',
    amenities: ['Laser IMAX', 'Dolby Atmos', 'Recliners', 'Gourmet Lounge'],
  },
  {
    id: 'inox-megaplex-mum',
    name: 'INOX Megaplex: Inorbit Mall',
    city: 'Mumbai',
    area: 'Malad West, Mumbai',
    amenities: ['4DX', 'Dolby Atmos', 'M-Ticket'],
  },
  {
    id: 'cinepolis-imax-mum',
    name: 'Cinepolis IMAX: Viviana',
    city: 'Mumbai',
    area: 'Thane West, Mumbai',
    amenities: ['IMAX 2D', 'Macro XE', 'Food Court'],
  },
  // Pune
  {
    id: 'pvr-pavillion-pun',
    name: 'PVR ICON: The Pavillion',
    city: 'Pune',
    area: 'Senapati Bapat Rd, Pune',
    amenities: ['Dolby Atmos', 'Recliners', 'M-Ticket'],
  },
  {
    id: 'cinepolis-westend-pun',
    name: 'Cinepolis IMAX: Westend',
    city: 'Pune',
    area: 'Aundh, Pune',
    amenities: ['IMAX 2D', '4DX', 'Dolby Atmos'],
  },
  // Bengaluru
  {
    id: 'pvr-orion-blr',
    name: 'PVR Gold & IMAX: Orion Mall',
    city: 'Bengaluru',
    area: 'Rajajinagar, Bengaluru',
    amenities: ['IMAX 2D', '4DX', 'Dolby Atmos'],
  },
  {
    id: 'inox-mantri-blr',
    name: 'INOX Megaplex: Mantri Square',
    city: 'Bengaluru',
    area: 'Malleshwaram, Bengaluru',
    amenities: ['Dolby Atmos', 'Recliners', 'M-Ticket'],
  },
  // Delhi
  {
    id: 'pvr-select-del',
    name: 'PVR Director’s Cut: Ambience',
    city: 'Delhi',
    area: 'Vasant Kunj, New Delhi',
    amenities: ['IMAX 2D', 'Dolby Atmos', 'VIP Lounge'],
  },
  {
    id: 'inox-cp-del',
    name: 'INOX Insignia: Connaught Place',
    city: 'Delhi',
    area: 'Connaught Place, New Delhi',
    amenities: ['4DX', 'Dolby Atmos', 'M-Ticket'],
  },
];

export const SNACK_COMBOS: SnackCombo[] = [
  {
    id: 'combo-classic',
    name: 'Blockbuster Tub + Coke',
    description: 'Large Salted/Caramel Popcorn + 500ml Coca-Cola',
    price: 340,
    tag: 'Bestseller',
  },
  {
    id: 'combo-nachos',
    name: 'Loaded Cheese Nachos + Pepsi',
    description: 'Crispy Tortilla Chips with Jalapeño Salsa & 500ml Pepsi',
    price: 290,
  },
  {
    id: 'combo-duo',
    name: 'Couple IMAX Feast',
    description: 'Jumbo Dual-Flavor Popcorn + 2 Cold Drinks + Peri-Peri Fries',
    price: 580,
    tag: 'Save 15%',
  },
  {
    id: 'combo-coldbrew',
    name: 'Artisan Cold Brew & Muffin',
    description: 'Iced Hazelnut Cold Brew + Double Chocolate Muffin',
    price: 260,
  },
];

const TIME_SLOTS = ['10:15 AM', '01:30 PM', '04:45 PM', '07:45 PM', '10:30 PM'];

/**
 * Generates deterministic showtimes for any movie across all theaters and 5 days (dateOffset 0..4)
 */
export function getShowtimesForMovie(movieId: string, city: City, dateOffset: number): Showtime[] {
  const movie = MOVIES.find((m) => m.id === movieId);
  if (!movie) return [];
  const cityTheaters = THEATERS.filter((t) => t.city === city);
  const results: Showtime[] = [];

  cityTheaters.forEach((theater, tIdx) => {
    // 3 or 4 showtimes per theater
    const slots = TIME_SLOTS.filter((_, sIdx) => (tIdx + sIdx + dateOffset) % 2 === 0 || sIdx === 3);
    slots.forEach((time, idx) => {
      const format = movie.formats[(tIdx + idx) % movie.formats.length];
      const language = movie.languages[(tIdx + dateOffset) % movie.languages.length];
      const isFillingFast = (tIdx + idx + dateOffset) % 3 === 1;
      results.push({
        id: `${movieId}__${theater.id}__d${dateOffset}__${idx}`,
        movieId,
        theaterId: theater.id,
        dateOffset,
        time,
        format,
        language,
        availability: isFillingFast ? 'filling_fast' : 'available',
      });
    });
  });

  return results;
}

export function getShowtimeById(showtimeId: string): Showtime | undefined {
  const parts = showtimeId.split('__');
  if (parts.length !== 4) return undefined;
  const [movieId, theaterId, dPart] = parts;
  const dateOffset = parseInt(dPart.replace('d', ''), 10);
  const theater = THEATERS.find((t) => t.id === theaterId);
  if (!theater || Number.isNaN(dateOffset)) return undefined;
  const list = getShowtimesForMovie(movieId, theater.city, dateOffset);
  return list.find((s) => s.id === showtimeId);
}

export function getDateTabs(): { offset: number; dayName: string; dateNum: string; month: string; fullLabel: string }[] {
  const base = new Date();
  const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  return Array.from({ length: 5 }, (_, offset) => {
    const d = new Date(base);
    d.setDate(base.getDate() + offset);
    const dayName = offset === 0 ? 'TODAY' : offset === 1 ? 'TOM' : days[d.getDay()];
    const dateNum = String(d.getDate()).padStart(2, '0');
    const month = months[d.getMonth()];
    return {
      offset,
      dayName,
      dateNum,
      month,
      fullLabel: `${dayName === 'TODAY' ? 'Today' : dayName}, ${dateNum} ${month}`,
    };
  });
}
