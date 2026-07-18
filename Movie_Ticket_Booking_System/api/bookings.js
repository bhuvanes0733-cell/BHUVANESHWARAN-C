import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { user_id, id } = req.query;
      
      if (id) {
        const { data, error } = await supabase
          .from('bookings')
          .select('*, shows(*, movies(*), theaters(*))')
          .eq('id', id)
          .single();
        if (error) throw error;
        return res.status(200).json(data);
      }
      
      if (user_id) {
        const { data, error } = await supabase
          .from('bookings')
          .select('*, shows(*, movies(*), theaters(*))')
          .eq('user_id', user_id)
          .order('booking_date', { ascending: false });
        if (error) throw error;
        return res.status(200).json(data);
      }
      
      const { data, error } = await supabase
        .from('bookings')
        .select('*, shows(*, movies(*), theaters(*))');
      if (error) throw error;
      return res.status(200).json(data);
    }
    
    if (req.method === 'POST') {
      const { user_id, show_id, seats, total_amount, payment_method } = req.body;
      const { data, error } = await supabase
        .from('bookings')
        .insert({
          user_id,
          show_id,
          seats,
          total_amount,
          payment_method,
          status: 'confirmed'
        })
        .select()
        .single();
      if (error) throw error;
      
      // Update seats status
      const seatIds = seats.map(s => s.id);
      await supabase
        .from('seats')
        .update({ status: 'booked', booking_id: data.id })
        .in('id', seatIds);
      
      return res.status(201).json(data);
    }
    
    if (req.method === 'PUT') {
      const { id, status } = req.body;
      const { data, error } = await supabase
        .from('bookings')
        .update({ status })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return res.status(200).json(data);
    }
    
    if (req.method === 'DELETE') {
      const { id } = req.body;
      const { error } = await supabase
        .from('bookings')
        .delete()
        .eq('id', id);
      if (error) throw error;
      return res.status(200).json({ ok: true });
    }
    
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ error: err.message });
  }
}
