import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Sofa, Crown, Check } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';

export default function SeatSelection() {
  const { showId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [show, setShow] = useState(null);
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeats, setSelectedSeats] = useState([]);

  const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
  const seatsPerRow = 10;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [showRes, seatsRes] = await Promise.all([
          fetch(`/api/shows?id=${showId}`),
          fetch(`/api/seats?show_id=${showId}`)
        ]);
        const showData = await showRes.json();
        const seatsData = await seatsRes.json();
        setShow(showData);
        setSeats(seatsData);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [showId]);

  const getSeatStatus = (row, seatNum) => {
    const seat = seats.find(s => s.row === row && s.seat_number === seatNum);
    return seat;
  };

  const handleSeatClick = (seat) => {
    if (seat.status === 'booked') return;
    
    const isSelected = selectedSeats.find(s => s.id === seat.id);
    if (isSelected) {
      setSelectedSeats(prev => prev.filter(s => s.id !== seat.id));
    } else {
      if (selectedSeats.length < 10) {
        setSelectedSeats(prev => [...prev, seat]);
      }
    }
  };

  const generateSeats = () => {
    const allSeats = [];
    rows.forEach(row => {
      for (let i = 1; i <= seatsPerRow; i++) {
        const existingSeat = getSeatStatus(row, i);
        allSeats.push({
          id: existingSeat?.id || `${row}${i}`,
          row,
          seat_number: i,
          status: existingSeat?.status || 'available',
          is_vip: existingSeat?.is_vip || ['D', 'E'].includes(row),
          price: existingSeat?.is_vip || ['D', 'E'].includes(row) 
            ? (show?.vip_price || 350) 
            : (show?.price || 250)
        });
      }
    });
    return allSeats;
  };

  const allSeats = generateSeats();
  const totalPrice = selectedSeats.reduce((sum, seat) => sum + seat.price, 0);
  const convenienceFee = selectedSeats.length * 30;
  const grandTotal = totalPrice + convenienceFee;

  const handleContinue = () => {
    if (selectedSeats.length === 0) return;
    
    const bookingData = {
      showId,
      seats: selectedSeats,
      movie: show.movies,
      theater: show.theaters,
      showTime: show.show_time,
      totalPrice: grandTotal
    };
    
    sessionStorage.setItem('bookingData', JSON.stringify(bookingData));
    navigate('/payment');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" /> Back
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Seat Layout */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
            >
              <h2 className="text-xl font-bold text-white mb-6">Select Seats</h2>
              
              {/* Screen */}
              <div className="relative mb-8">
                <div className="h-2 bg-gradient-to-r from-transparent via-red-500 to-transparent rounded-full" />
                <p className="text-center text-gray-500 text-sm mt-2">SCREEN</p>
              </div>

              {/* Seats Grid */}
              <div className="space-y-2">
                {rows.map(row => (
                  <div key={row} className="flex items-center justify-center gap-1 sm:gap-2">
                    <span className="w-6 text-center text-gray-500 text-sm font-medium">{row}</span>
                    <div className="flex gap-1 sm:gap-2">
                      {Array.from({ length: seatsPerRow }, (_, i) => {
                        const seat = allSeats.find(s => s.row === row && s.seat_number === i + 1);
                        const isSelected = selectedSeats.find(s => s.id === seat.id);
                        const isBooked = seat.status === 'booked';
                        const isVIP = seat.is_vip;
                        
                        return (
                          <button
                            key={i}
                            disabled={isBooked}
                            onClick={() => handleSeatClick(seat)}
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center transition-all duration-300 ${
                              isBooked
                                ? 'bg-red-600/50 text-red-300 cursor-not-allowed'
                                : isSelected
                                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30'
                                  : isVIP
                                    ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30 border border-yellow-500/30'
                                    : 'bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30'
                            }`}
                          >
                            {isSelected && <Check className="w-4 h-4" />}
                            {!isSelected && (
                              <span className="text-xs">{i + 1}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                    <span className="w-6 text-center text-gray-500 text-sm font-medium">{row}</span>
                  </div>
                ))}
              </div>

              {/* Legend */}
              <div className="flex flex-wrap items-center justify-center gap-6 mt-8 pt-6 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-green-500/20 border border-green-500/30" />
                  <span className="text-gray-400 text-sm">Available</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-blue-500" />
                  <span className="text-gray-400 text-sm">Selected</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-red-600/50" />
                  <span className="text-gray-400 text-sm">Booked</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-yellow-500/20 border border-yellow-500/30" />
                  <span className="text-gray-400 text-sm flex items-center gap-1">
                    <Crown className="w-3 h-3" /> VIP
                  </span>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Booking Summary */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 sticky top-24"
            >
              <h3 className="text-lg font-bold text-white mb-4">Booking Summary</h3>
              
              {show && (
                <div className="space-y-4 mb-6">
                  <div>
                    <p className="text-gray-400 text-sm">Movie</p>
                    <p className="text-white font-medium">{show.movies?.title}</p>
                  </div>
                  <div>
                    <p className="text-gray-400 text-sm">Theater</p>
                    <p className="text-white font-medium">{show.theaters?.name}</p>
                  </div>
                  <div className="flex gap-4">
                    <div>
                      <p className="text-gray-400 text-sm">Date</p>
                      <p className="text-white font-medium">
                        {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-sm">Time</p>
                      <p className="text-white font-medium">{show.show_time}</p>
                    </div>
                  </div>
                </div>
              )}

              {selectedSeats.length > 0 && (
                <div className="mb-6">
                  <p className="text-gray-400 text-sm mb-2">Selected Seats</p>
                  <div className="flex flex-wrap gap-2">
                    {selectedSeats.map(seat => (
                      <span
                        key={seat.id}
                        className={`px-2 py-1 rounded text-sm font-medium ${
                          seat.is_vip
                            ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                            : 'bg-white/10 text-white'
                        }`}
                      >
                        {seat.row}{seat.seat_number}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex justify-between text-gray-400">
                  <span>Ticket Price ({selectedSeats.length})</span>
                  <span>₹{totalPrice}</span>
                </div>
                <div className="flex justify-between text-gray-400">
                  <span>Convenience Fee</span>
                  <span>₹{convenienceFee}</span>
                </div>
                <div className="flex justify-between text-white text-lg font-bold pt-3 border-t border-white/10">
                  <span>Total</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>

              <button
                onClick={handleContinue}
                disabled={selectedSeats.length === 0}
                className={`w-full mt-6 py-4 rounded-xl font-medium transition-all duration-300 ${
                  selectedSeats.length > 0
                    ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-lg shadow-red-500/20'
                    : 'bg-gray-700 text-gray-400 cursor-not-allowed'
                }`}
              >
                {selectedSeats.length > 0 ? 'Continue to Payment' : 'Select Seats'}
              </button>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
