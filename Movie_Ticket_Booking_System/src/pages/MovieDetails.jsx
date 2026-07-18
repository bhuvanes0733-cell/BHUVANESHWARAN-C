import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Clock, Calendar, Globe, Play, ArrowLeft, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function MovieDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [shows, setShows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(0);
  const [selectedTime, setSelectedTime] = useState(null);
  const [selectedTheater, setSelectedTheater] = useState(null);

  const dates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date;
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [movieRes, showsRes] = await Promise.all([
          fetch(`/api/movies?id=${id}`),
          fetch(`/api/shows?movie_id=${id}`)
        ]);
        const movieData = await movieRes.json();
        const showsData = await showsRes.json();
        setMovie(movieData);
        setShows(showsData);
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleBookTickets = () => {
    if (selectedTime && selectedTheater) {
      navigate(`/seat-selection/${selectedTime}`);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-red-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900 flex items-center justify-center">
        <p className="text-white">Movie not found</p>
      </div>
    );
  }

  const cast = movie.cast ? movie.cast.split(',') : ['Actor 1', 'Actor 2', 'Actor 3'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-950 to-gray-900">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative">
        <div className="absolute inset-0 h-96 bg-gradient-to-b from-gray-900/50 to-transparent z-10" />
        <div 
          className="h-96 bg-cover bg-center"
          style={{ backgroundImage: `url(${movie.poster_url || `https://picsum.photos/seed/bg${movie.id}/1920/600`})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-48 z-20">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" /> Back
          </button>
          
          <div className="flex flex-col md:flex-row gap-8">
            {/* Poster */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-shrink-0"
            >
              <img
                src={movie.poster_url || `https://picsum.photos/seed/${movie.id}/300/450`}
                alt={movie.title}
                className="w-64 rounded-2xl shadow-2xl shadow-red-500/20"
              />
            </motion.div>
            
            {/* Details */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="flex-1"
            >
              <h1 className="text-3xl sm:text-4xl font-bold text-white mb-4">{movie.title}</h1>
              
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <span className="flex items-center gap-1 px-3 py-1 bg-yellow-500/20 rounded-lg text-yellow-400">
                  <Star className="w-4 h-4 fill-current" /> {movie.imdb_rating}
                </span>
                <span className="flex items-center gap-2 text-gray-400">
                  <Clock className="w-4 h-4" /> {movie.duration}
                </span>
                <span className="px-3 py-1 bg-white/10 rounded-lg text-gray-300">{movie.genre}</span>
                <span className="px-3 py-1 bg-white/10 rounded-lg text-gray-300">{movie.language}</span>
              </div>
              
              <p className="text-gray-300 leading-relaxed mb-6 max-w-2xl">
                {movie.synopsis || 'An exciting cinematic experience awaits you. Book your tickets now to enjoy this amazing movie in theaters.'}
              </p>
              
              <div className="flex items-center gap-4 mb-8">
                <button className="flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 rounded-xl text-white font-medium transition-all duration-300">
                  <Play className="w-5 h-5" /> Watch Trailer
                </button>
              </div>
              
              {/* Cast */}
              <div className="mb-6">
                <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
                  <Users className="w-5 h-5 text-red-500" /> Cast
                </h3>
                <div className="flex flex-wrap gap-2">
                  {cast.map((actor, i) => (
                    <span key={i} className="px-3 py-1 bg-white/5 rounded-lg text-gray-400 text-sm">
                      {actor.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Show Timings */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6"
        >
          <h2 className="text-xl font-bold text-white mb-6">Book Tickets</h2>
          
          {/* Date Selection */}
          <div className="mb-6">
            <label className="block text-gray-400 text-sm mb-3">Select Date</label>
            <div className="flex gap-3 overflow-x-auto pb-2">
              {dates.map((date, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedDate(i)}
                  className={`flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-xl transition-all duration-300 ${
                    selectedDate === i
                      ? 'bg-red-600 text-white'
                      : 'bg-white/5 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  <span className="text-xs">
                    {date.toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                  <span className="text-lg font-semibold">
                    {date.getDate()}
                  </span>
                  <span className="text-xs">
                    {date.toLocaleDateString('en-US', { month: 'short' })}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Shows */}
          {shows.length > 0 ? (
            <div className="space-y-4">
              {shows.reduce((acc, show) => {
                const theaterName = show.theaters?.name || 'Cinema Hall';
                if (!acc.find(t => t.name === theaterName)) {
                  acc.push({
                    name: theaterName,
                    id: show.theater_id,
                    shows: shows.filter(s => s.theater_id === show.theater_id)
                  });
                }
                return acc;
              }, []).map((theater) => (
                <div
                  key={theater.id}
                  className={`p-4 rounded-xl transition-all duration-300 ${
                    selectedTheater === theater.id
                      ? 'bg-white/10 border border-red-500/50'
                      : 'bg-white/5 border border-transparent'
                  }`}
                >
                  <h3 className="text-white font-medium mb-3">{theater.name}</h3>
                  <div className="flex flex-wrap gap-3">
                    {theater.shows.map((show) => (
                      <button
                        key={show.id}
                        onClick={() => {
                          setSelectedTime(show.id);
                          setSelectedTheater(theater.id);
                        }}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                          selectedTime === show.id
                            ? 'bg-red-600 text-white'
                            : 'bg-white/10 text-gray-300 hover:bg-white/20'
                        }`}
                      >
                        {show.show_time}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400">
              No shows available for this movie.
            </div>
          )}

          {shows.length > 0 && (
            <button
              onClick={handleBookTickets}
              disabled={!selectedTime}
              className={`mt-6 w-full py-4 rounded-xl font-medium transition-all duration-300 ${
                selectedTime
                  ? 'bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white shadow-lg shadow-red-500/20'
                  : 'bg-gray-700 text-gray-400 cursor-not-allowed'
              }`}
            >
              {selectedTime ? 'Select Seats' : 'Select a Show Time'}
            </button>
          )}
        </motion.div>
      </div>

      <Footer />
    </div>
  );
}
