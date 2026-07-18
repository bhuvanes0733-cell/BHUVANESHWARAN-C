import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { trending, upcoming, id, search, genre, language } = req.query;
      
      if (id) {
        const { data, error } = await supabase
          .from('movies')
          .select('*')
          .eq('id', id)
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      
      let query = supabase.from('movies').select('*');
      
      if (trending === 'true') {
        query = query.eq('is_trending', true);
      }
      if (upcoming === 'true') {
        query = query.eq('is_upcoming', true);
      }
      if (search) {
        query = query.ilike('title', `%${search}%`);
      }
      if (genre) {
        query = query.eq('genre', genre);
      }
      if (language) {
        query = query.eq('language', language);
      }
      
      const { data, error } = await query.order('release_date', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
