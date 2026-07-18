import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, CreditCard, Wallet, Building2, Smartphone, Tag, Check, Loader2 } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';

export default function Payment() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [bookingData, setBookingData] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [couponError, setCouponError] = useState('');
  const [processing, setProcessing] = useState(false);

  const paymentMethods = [
    { id: 'upi', name: 'UPI', icon: Smartphone, description: 'Pay via UPI apps' },
    { id: 'card', name: 'Credit/Debit Card', icon: CreditCard, description: 'Visa, Mastercard, RuPay' },
    { id: 'netbanking', name: 'Net Banking', icon: Building2, description: 'All major banks' },
    { id: 'wallet', name: 'Wallet', icon: Wallet, description: 'Paytm, PhonePe, etc.' },
  ];

  useEffect(() => {
    const data = sessionStorage.getItem('bookingData');
    if (data) {
      setBookingData(JSON.parse(data));
    } else {
      navigate('/movies');
    }
  }, [navigate]);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    
    setCouponError('');
    try {
      const res = await fetch(`/api/offers?code=${couponCode}`);
      if (!res.ok) {
        setCouponError('Invalid coupon code');
        return;
      }
      const offer = await res.json();
      setAppliedCoupon(offer);
    } catch (err) {
      setCouponError('Failed to apply coupon');
    }
  };

  const calculateTotal = () => {
    if (!bookingData) return { subtotal: 0, discount: 0, total: 0 };
    
    const subtotal = bookingData.totalPrice;
    const discount = appliedCoupon 
      ? Math.round(subtotal * (appliedCoupon.discount_percent / 100))
      : 0;
    const total = subtotal - discount;
    
    return { subtotal, discount, total };
  };

  const { subtotal, discount, total } = calculateTotal();

  const handlePayment = async () => {
    if (!bookingData || !user) return;
    
    setProcessing(true);
    
    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create booking
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.id,
          show_id: bookingData.showId,
          seats: bookingData.seats,
          total_amount: total,
          payment_method: paymentMethod
        })
      });
      
      const booking = await res.json();
      
      sessionStorage.removeItem('bookingData');
      navigate(`/confirmation/${booking.id}`);
    } catch (err) {
      console.error('Payment error:', err);
      setProcessing(false);
    }
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" /> Back
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Payment Methods */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h2 className="text-xl font-bold text-white mb-6">Payment Method</h2>
            
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setPaymentMethod(method.id)}
                  className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all duration-300 ${
                    paymentMethod === method.id
                      ? 'bg-red-600/20 border border-red-500/50'
                      : 'bg-white/5 border border-white/10 hover:bg-white/10'
                  }`}
                >
                  <div className={`p-3 rounded-lg ${
                    paymentMethod === method.id ? 'bg-red-600' : 'bg-white/10'
                  }`}>
                    <method.icon className={`w-5 h-5 ${
                      paymentMethod === method.id ? 'text-white' : 'text-gray-400'
                    }`} />
                  </div>
                  <div className="text-left flex-1">
                    <p className="text-white font-medium">{method.name}</p>
                    <p className="text-gray-500 text-sm">{method.description}</p>
                  </div>
                  {paymentMethod === method.id && (
                    <Check className="w-5 h-5 text-red-500" />
                  )}
                </button>
              ))}
            </div>

            {/* Coupon Code */}
            <div className="mt-8">
              <h3 className="text-white font-medium mb-3 flex items-center gap-2">
                <Tag className="w-4 h-4 text-red-500" /> Apply Coupon
              </h3>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  placeholder="Enter coupon code"
                  className="flex-1 px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
                />
                <button
                  onClick={applyCoupon}
                  disabled={!couponCode.trim() || appliedCoupon}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 disabled:bg-gray-700 text-white rounded-xl font-medium transition-all duration-300"
                >
                  Apply
                </button>
              </div>
              {couponError && (
                <p className="mt-2 text-red-400 text-sm">{couponError}</p>
              )}
              {appliedCoupon && (
                <div className="mt-3 p-3 bg-green-500/10 border border-green-500/30 rounded-xl flex items-center justify-between">
                  <div>
                    <p className="text-green-400 font-medium">{appliedCoupon.code}</p>
                    <p className="text-green-400/70 text-sm">{appliedCoupon.discount_percent}% discount applied</p>
                  </div>
                  <Check className="w-5 h-5 text-green-400" />
                </div>
              )}
            </div>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
              <h2 className="text-xl font-bold text-white mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6">
                <div className="flex gap-4">
                  <img
                    src={bookingData.movie?.poster_url || `https://picsum.photos/seed/${bookingData.movie?.id}/80/120`}
                    alt={bookingData.movie?.title}
                    className="w-20 h-28 object-cover rounded-lg"
                  />
                  <div>
                    <h3 className="text-white font-semibold">{bookingData.movie?.title}</h3>
                    <p className="text-gray-400 text-sm mt-1">{bookingData.theater?.name}</p>
                    <p className="text-gray-500 text-sm">{bookingData.showTime}</p>
                  </div>
                </div>
                
                <div className="pt-4 border-t border-white/10">
                  <p className="text-gray-400 text-sm mb-2">Seats</p>
                  <div className="flex flex-wrap gap-2">
                    {bookingData.seats?.map(seat => (
                      <span
                        key={seat.id}
                        className="px-2 py-1 bg-white/10 rounded text-sm text-white"
                      >
                        {seat.row}{seat.seat_number}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                <div className="flex justify-between text-gray-400">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-green-400">
                    <span>Discount ({appliedCoupon.discount_percent}%)</span>
                    <span>-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-white text-xl font-bold pt-3 border-t border-white/10">
                  <span>Total</span>
                  <span>₹{total}</span>
                </div>
              </div>

              <button
                onClick={handlePayment}
                disabled={processing}
                className="w-full mt-6 py-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 disabled:from-gray-600 disabled:to-gray-700 text-white rounded-xl font-medium transition-all duration-300 shadow-lg shadow-red-500/20 disabled:shadow-none flex items-center justify-center gap-2"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Pay ₹${total}`
                )}
              </button>

              <p className="mt-4 text-center text-gray-500 text-sm">
                Secure payment powered by CineMax
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
