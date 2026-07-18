import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { movie_id, theater_id, id } = req.query;
      
      if (id) {
        const { data, error } = await supabase
          .from('shows')
          .select('*, movies(*), theaters(*)')
          .eq('id', id)
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      
      let query = supabase.from('shows').select('*, movies(*), theaters(*)');
      
      if (movie_id) {
        query = query.eq('movie_id', movie_id);
      }
      if (theater_id) {
        query = query.eq('theater_id', theater_id);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return res.status(200).json(data);
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
