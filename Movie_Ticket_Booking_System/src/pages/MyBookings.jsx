import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Clock, MapPin, Ticket, XCircle, Download, Eye } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MyBookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user) return;
      
      try {
        const res = await fetch(`/api/bookings?user_id=${user.id}`);
        const data = await res.json();
        setBookings(data);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, [user]);

  const handleCancelBooking = async (bookingId) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    try {
      await fetch('/api/bookings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: bookingId, status: 'cancelled' })
      });
      
      setBookings(prev =>
        prev.map(b => b.id === bookingId ? { ...b, status: 'cancelled' } : b)
      );
    } catch (err) {
      console.error('Cancel error:', err);
    }
  };

  const upcomingBookings = bookings.filter(b => b.status === 'confirmed');
  const completedBookings = bookings.filter(b => b.status === 'completed' || b.status === 'cancelled');

  const BookingCard = ({ booking, index }) => {
    const movie = booking.shows?.movies;
    const theater = booking.shows?.theaters;
    const showTime = booking.shows?.show_time;
    const isCancelled = booking.status === 'cancelled';

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.1 }}
        className={`bg-white/5 backdrop-blur-xl rounded-2xl border overflow-hidden ${
          isCancelled ? 'border-red-500/30 opacity-60' : 'border-white/10'
        }`}
      >
        <div className="flex flex-col sm:flex-row">
          <div className="sm:w-32 flex-shrink-0">
            <img
              src={movie?.poster_url || `https://picsum.photos/seed/${movie?.id}/200/300`}
              alt={movie?.title}
              className="w-full h-48 sm:h-full object-cover"
            />
          </div>
          
          <div className="flex-1 p-4 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-lg font-semibold text-white">{movie?.title}</h3>
                <p className="text-gray-400 text-sm mt-1">{movie?.genre} • {movie?.language}</p>
              </div>
              {isCancelled && (
                <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-sm font-medium">
                  Cancelled
                </span>
              )}
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
              <div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <MapPin className="w-3 h-3" />
                  Theater
                </div>
                <p className="text-white text-sm mt-1">{theater?.name}</p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Calendar className="w-3 h-3" />
                  Date
                </div>
                <p className="text-white text-sm mt-1">
                  {new Date(booking.booking_date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Clock className="w-3 h-3" />
                  Time
                </div>
                <p className="text-white text-sm mt-1">{showTime}</p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-gray-500 text-sm">
                  <Ticket className="w-3 h-3" />
                  Seats
                </div>
                <p className="text-white text-sm mt-1">
                  {booking.seats?.map(s => `${s.row}${s.seat_number}`).join(', ')}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/10">
              <div>
                <p className="text-gray-500 text-sm">Booking ID</p>
                <p className="text-white font-mono">{booking.id}</p>
              </div>
              
              <div className="flex gap-2">
                {!isCancelled && (
                  <>
                    <Link
                      to={`/confirmation/${booking.id}`}
                      className="flex items-center gap-1 px-3 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-white text-sm transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </Link>
                    <button
                      onClick={() => handleCancelBooking(booking.id)}
                      className="flex items-center gap-1 px-3 py-2 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-red-400 text-sm transition-colors"
                    >
                      <XCircle className="w-4 h-4" />
                      Cancel
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900">
      <Navbar />
      
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">My Bookings</h1>
          <p className="text-gray-400">View and manage your movie tickets</p>
        </motion.div>

        {/* Tabs */}
        <div className="flex gap-2 mb-8">
          <button
            onClick={() => setActiveTab('upcoming')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              activeTab === 'upcoming'
                ? 'bg-red-600 text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            Upcoming ({upcomingBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
              activeTab === 'completed'
                ? 'bg-red-600 text-white'
                : 'bg-white/5 text-gray-400 hover:bg-white/10'
            }`}
          >
            Completed ({completedBookings.length})
          </button>
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-48 bg-gray-800 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : (activeTab === 'upcoming' ? upcomingBookings : completedBookings).length === 0 ? (
          <div className="text-center py-20">
            <Ticket className="w-16 h-16 text-gray-700 mx-auto mb-4" />
            <p className="text-gray-400 text-lg">No {activeTab} bookings</p>
            <Link
              to="/movies"
              className="inline-block mt-4 px-6 py-3 bg-red-600 hover:bg-red-500 text-white rounded-xl font-medium transition-colors"
            >
              Browse Movies
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {(activeTab === 'upcoming' ? upcomingBookings : completedBookings).map((booking, index) => (
              <BookingCard key={booking.id} booking={booking} index={index} />
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}
