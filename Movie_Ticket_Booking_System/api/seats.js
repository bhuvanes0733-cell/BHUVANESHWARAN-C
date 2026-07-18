import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { show_id } = req.query;
      if (!show_id) {
        return res.status(400).json({ error: 'show_id required' });
      }
      const { data, error } = await supabase
        .from('seats')
        .select('*')
        .eq('show_id', show_id)
        .order('row', { ascending: true })
        .order('seat_number', { ascending: true });
      if (error) throw error;
      return res.status(200).json(data);
    }
    
    if (req.method === 'POST') {
      const { show_id, seat_ids, booking_id } = req.body;
      const { data, error } = await supabase
        .from('seats')
        .update({ status: 'booked', booking_id })
        .in('id', seat_ids)
        .select();
      if (error) throw error;
      return res.status(200).json(data);
    }
    
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
