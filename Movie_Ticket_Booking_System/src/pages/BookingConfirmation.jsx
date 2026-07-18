import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Download, Share2, Calendar, Clock, MapPin, Ticket, QrCode } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function BookingConfirmation() {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBooking = async () => {
      try {
        const res = await fetch(`/api/bookings?id=${bookingId}`);
        const data = await res.json();
        setBooking(data);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBooking();
  }, [bookingId]);

  const generateQRCode = (text) => {
    // Simple QR code placeholder - in production, use a real QR library
    return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(text)}`;
  };

  const handleDownload = () => {
    // In production, generate a PDF ticket
    alert('Ticket download feature coming soon!');
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'CineMax Ticket',
          text: `I booked tickets for ${booking?.shows?.movies?.title} at ${booking?.shows?.theaters?.name}!`,
          url: window.location.href
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      alert('Sharing is not supported on this browser');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center">
        <p className="text-white">Booking not found</p>
      </div>
    );
  }

  const movie = booking.shows?.movies;
  const theater = booking.shows?.theaters;
  const showTime = booking.shows?.show_time;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900">
      <Navbar />
      
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        {/* Success Animation */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="flex justify-center mb-8"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-green-500 rounded-full blur-xl opacity-30 animate-pulse" />
            <div className="relative w-24 h-24 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-lg shadow-green-500/30">
              <CheckCircle className="w-12 h-12 text-white" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center mb-8"
        >
          <h1 className="text-3xl font-bold text-white mb-2">Booking Confirmed!</h1>
          <p className="text-gray-400">Your tickets have been booked successfully</p>
        </motion.div>

        {/* Ticket Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden"
        >
          {/* Ticket Header */}
          <div className="relative p-6 bg-gradient-to-r from-red-600/20 to-red-900/20 border-b border-white/10">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/10 rounded-full blur-3xl" />
            <div className="relative flex items-start gap-4">
              <img
                src={movie?.poster_url || `https://picsum.photos/seed/${movie?.id}/80/120`}
                alt={movie?.title}
                className="w-20 h-28 object-cover rounded-lg shadow-lg"
              />
              <div className="flex-1">
                <h2 className="text-xl font-bold text-white">{movie?.title}</h2>
                <p className="text-gray-400 mt-1">{movie?.genre} • {movie?.language}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="px-2 py-1 bg-white/10 rounded text-xs text-white">
                    {movie?.duration}
                  </span>
                  <span className="px-2 py-1 bg-yellow-500/20 rounded text-xs text-yellow-400">
                    IMDb {movie?.imdb_rating}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Ticket Details */}
          <div className="p-6">
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
                  <MapPin className="w-4 h-4" />
                  Theater
                </div>
                <p className="text-white font-medium">{theater?.name}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
                  <Calendar className="w-4 h-4" />
                  Date
                </div>
                <p className="text-white font-medium">
                  {new Date(booking.booking_date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric'
                  })}
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
                  <Clock className="w-4 h-4" />
                  Show Time
                </div>
                <p className="text-white font-medium">{showTime}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 text-gray-400 text-sm mb-1">
                  <Ticket className="w-4 h-4" />
                  Seats
                </div>
                <p className="text-white font-medium">
                  {booking.seats?.map(s => `${s.row}${s.seat_number}`).join(', ')}
                </p>
              </div>
            </div>

            {/* QR Code */}
            <div className="flex items-center justify-center py-6 border-t border-b border-white/10">
              <div className="text-center">
                <div className="bg-white p-3 rounded-xl inline-block">
                  <img
                    src={generateQRCode(`CineMax-Booking-${booking.id}`)}
                    alt="QR Code"
                    className="w-32 h-32"
                  />
                </div>
                <p className="text-gray-400 text-sm mt-2">Scan at cinema entrance</p>
              </div>
            </div>

            {/* Booking ID */}
            <div className="text-center py-4">
              <p className="text-gray-400 text-sm">Booking ID</p>
              <p className="text-white font-mono text-lg">{booking.id}</p>
            </div>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="flex gap-4 mt-6"
        >
          <button
            onClick={handleDownload}
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-medium transition-all duration-300"
          >
            <Download className="w-5 h-5" />
            Download Ticket
          </button>
          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-2 py-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white rounded-xl font-medium transition-all duration-300 shadow-lg shadow-red-500/20"
          >
            <Share2 className="w-5 h-5" />
            Share Ticket
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center mt-8"
        >
          <Link
            to="/bookings"
            className="text-red-400 hover:text-red-300 font-medium transition-colors"
          >
            View all my bookings →
          </Link>
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
