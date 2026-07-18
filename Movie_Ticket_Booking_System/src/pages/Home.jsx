import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Star, Clock, Calendar, Percent, ChevronRight, Play } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Home() {
  const [searchQuery, setSearchQuery] = useState('');
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [upcomingMovies, setUpcomingMovies] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trendingRes, upcomingRes, offersRes] = await Promise.all([
          fetch('/api/movies?trending=true'),
          fetch('/api/movies?upcoming=true'),
          fetch('/api/offers')
        ]);
        const trending = await trendingRes.json();
        const upcoming = await upcomingRes.json();
        const offersData = await offersRes.json();
        setTrendingMovies(trending.slice(0, 6));
        setUpcomingMovies(upcoming.slice(0, 4));
        setOffers(offersData);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/movies?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  const MovieCard = ({ movie, index }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="group relative"
    >
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900 shadow-xl group-hover:shadow-red-500/20 transition-all duration-500">
          <img
            src={movie.poster_url || `https://picsum.photos/seed/${movie.id}/300/450`}
            alt={movie.title}
            className="w-full aspect-[2/3] object-cover group-hover:scale-110 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <button className="w-full flex items-center justify-center gap-2 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg font-medium text-sm transition-colors">
              <Play className="w-4 h-4" /> Book Now
            </button>
          </div>
        </div>
        <div className="mt-3">
          <h3 className="text-white font-semibold truncate">{movie.title}</h3>
          <div className="flex items-center gap-3 mt-1">
            <span className="flex items-center gap-1 text-yellow-400 text-sm">
              <Star className="w-4 h-4 fill-current" /> {movie.imdb_rating}
            </span>
            <span className="text-gray-400 text-sm">{movie.genre}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-red-600/10 via-transparent to-transparent" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Book Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-red-600">Cinema Experience</span>
            </h1>
            <p className="mt-6 text-lg text-gray-300 leading-relaxed">
              Discover the latest blockbusters, find your favorite theaters, and book premium seats for an unforgettable movie experience.
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mt-10">
              <div className="relative max-w-2xl mx-auto">
                <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-700 rounded-2xl blur-xl opacity-30" />
                <div className="relative flex items-center bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden">
                  <Search className="w-5 h-5 text-gray-400 ml-5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search movies, theaters, or cities..."
                    className="flex-1 px-4 py-4 bg-transparent text-white placeholder-gray-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-6 py-4 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-medium transition-all duration-300"
                  >
                    Search
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      </section>

      {/* Trending Movies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-600 rounded-lg">
              <Star className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Trending Now</h2>
          </div>
          <Link to="/movies" className="flex items-center gap-1 text-red-400 hover:text-red-300 text-sm font-medium transition-colors">
            View All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-[2/3] bg-gray-800 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
            {trendingMovies.map((movie, index) => (
              <MovieCard key={movie.id} movie={movie} index={index} />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming Movies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Calendar className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-2xl font-bold text-white">Coming Soon</h2>
          </div>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="aspect-video bg-gray-800 rounded-2xl" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {upcomingMovies.map((movie, index) => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="group"
              >
                <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-800 to-gray-900">
                  <img
                    src={movie.poster_url || `https://picsum.photos/seed/upcoming${movie.id}/400/200`}
                    alt={movie.title}
                    className="w-full aspect-video object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-4">
                    <div className="flex items-center gap-2 text-blue-400 text-sm mb-1">
                      <Calendar className="w-4 h-4" />
                      {new Date(movie.release_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </div>
                    <h3 className="text-white font-semibold">{movie.title}</h3>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Offers Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-center gap-3 mb-8">
          <div className="p-2 bg-green-600 rounded-lg">
            <Percent className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-white">Special Offers</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {offers.length > 0 ? offers.map((offer, index) => (
            <motion.div
              key={offer.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-xl border border-white/10 p-6 group hover:border-red-500/50 transition-all duration-300"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-600/20 rounded-full blur-3xl group-hover:bg-red-600/30 transition-colors" />
              <div className="relative">
                <div className="text-4xl font-bold text-red-500 mb-2">{offer.discount_percent}% OFF</div>
                <h3 className="text-white font-semibold text-lg mb-2">{offer.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{offer.description}</p>
                <div className="flex items-center justify-between">
                  <code className="px-3 py-1 bg-white/10 rounded-lg text-red-400 font-mono text-sm">{offer.code}</code>
                  <span className="text-gray-500 text-xs">Valid till {new Date(offer.valid_until).toLocaleDateString()}</span>
                </div>
              </div>
            </motion.div>
          )) : (
            <>
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-600/20 to-red-900/20 backdrop-blur-xl border border-red-500/30 p-6">
                <div className="text-4xl font-bold text-red-500 mb-2">20% OFF</div>
                <h3 className="text-white font-semibold text-lg mb-2">First Booking Offer</h3>
                <p className="text-gray-400 text-sm mb-4">Get 20% off on your first movie ticket booking!</p>
                <code className="px-3 py-1 bg-white/10 rounded-lg text-red-400 font-mono text-sm">FIRST20</code>
              </div>
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600/20 to-blue-900/20 backdrop-blur-xl border border-blue-500/30 p-6">
                <div className="text-4xl font-bold text-blue-500 mb-2">15% OFF</div>
                <h3 className="text-white font-semibold text-lg mb-2">Weekend Special</h3>
                <p className="text-gray-400 text-sm mb-4">Enjoy 15% off on all weekend shows!</p>
                <code className="px-3 py-1 bg-white/10 rounded-lg text-blue-400 font-mono text-sm">WEEKEND15</code>
              </div>
              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-600/20 to-green-900/20 backdrop-blur-xl border border-green-500/30 p-6">
                <div className="text-4xl font-bold text-green-500 mb-2">₹100 OFF</div>
                <h3 className="text-white font-semibold text-lg mb-2">Student Discount</h3>
                <p className="text-gray-400 text-sm mb-4">Flat ₹100 off for students with valid ID!</p>
                <code className="px-3 py-1 bg-white/10 rounded-lg text-green-400 font-mono text-sm">STUDENT100</code>
              </div>
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
