import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, Star } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Theaters() {
  const [theaters, setTheaters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchCity, setSearchCity] = useState('');

  useEffect(() => {
    fetchTheaters();
  }, []);

  const fetchTheaters = async (city = '') => {
    setLoading(true);
    try {
      const url = city ? `/api/theaters?city=${city}` : '/api/theaters';
      const res = await fetch(url);
      const data = await res.json();
      setTheaters(data);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchTheaters(searchCity);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900">
      <Navbar />
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Our Theaters</h1>
            <p className="text-gray-400">Find premium cinema experiences near you</p>
          </motion.div>

          {/* Search */}
          <form onSubmit={handleSearch} className="mb-8">
            <div className="relative max-w-md">
              <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
              <input
                type="text"
                value={searchCity}
                onChange={(e) => setSearchCity(e.target.value)}
                placeholder="Search by city..."
                className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-red-500 transition-colors"
              />
            </div>
          </form>

          {/* Theaters Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-64 bg-gray-800 rounded-2xl" />
                </div>
              ))}
            </div>
          ) : theaters.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-gray-400 text-lg">No theaters found in this area.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {theaters.map((theater, index) => (
                <motion.div
                  key={theater.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="group bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden hover:border-red-500/30 transition-all duration-300"
                >
                  <div className="relative h-40 bg-gradient-to-br from-gray-800 to-gray-900">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-6xl font-bold text-white/10">CINEMA</div>
                    </div>
                    <div className="absolute top-4 right-4 px-3 py-1 bg-red-600 rounded-lg text-white text-sm font-medium">
                      Premium
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-white mb-2">{theater.name}</h3>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <MapPin className="w-4 h-4 text-red-500" />
                        {theater.address || 'Cinema Complex, Downtown'}
                      </div>
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Phone className="w-4 h-4 text-red-500" />
                        {theater.phone || '+1 (800) 123-4567'}
                      </div>
                      <div className="flex items-center gap-2 text-gray-400 text-sm">
                        <Clock className="w-4 h-4 text-red-500" />
                        {theater.timings || '10:00 AM - 11:00 PM'}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex items-center gap-1">
                        <Star className="w-4 h-4 text-yellow-400 fill-current" />
                        <span className="text-white font-medium">{theater.rating || '4.5'}</span>
                      </div>
                      <div className="px-2 py-1 bg-white/10 rounded text-gray-400 text-xs">
                        {theater.total_seats || '200'} seats
                      </div>
                    </div>
                    
                    <div className="flex flex-wrap gap-2">
                        <span className="px-2 py-1 bg-white/5 rounded text-gray-400 text-xs">
                          Dolby Atmos
                        </span>
                        <span className="px-2 py-1 bg-white/5 rounded text-gray-400 text-xs">
                          4K Laser
                        </span>
                        <span className="px-2 py-1 bg-white/5 rounded text-gray-400 text-xs">
                          Recliner
                        </span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      <Footer />
    </div>
  );
}
