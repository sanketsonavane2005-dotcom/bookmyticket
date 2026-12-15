import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { City } from './types';
import { getAllBookings, getStoredCity, setStoredCity } from './utils/storage';
import { Navbar } from './components/Navbar';
import { HomePage } from './pages/HomePage';
import { MovieDetailPage } from './pages/MovieDetailPage';
import { SeatBookingPage } from './pages/SeatBookingPage';
import { TicketPage } from './pages/TicketPage';
import { MyTicketsPage } from './pages/MyTicketsPage';

export function App() {
  const [city, setCity] = useState<City>(() => getStoredCity());
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingCount, setBookingCount] = useState(
    () => getAllBookings().filter((b) => b.status === 'confirmed').length
  );

  const handleCityChange = (nextCity: City) => {
    setCity(nextCity);
    setStoredCity(nextCity);
  };

  const refreshBookingCount = () => {
    setBookingCount(getAllBookings().filter((b) => b.status === 'confirmed').length);
  };

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0B0F19] text-slate-100 flex flex-col">
        <Navbar
          city={city}
          onCityChange={handleCityChange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          bookingCount={bookingCount}
        />
        <div className="flex-1">
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  city={city}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                />
              }
            />
            <Route path="/movie/:id" element={<MovieDetailPage city={city} />} />
            <Route path="/book/:showtimeId" element={<SeatBookingPage />} />
            <Route
              path="/ticket/:bookingId"
              element={<TicketPage onBookingsChange={refreshBookingCount} />}
            />
            <Route path="/tickets" element={<MyTicketsPage />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
