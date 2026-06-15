import { kv } from '@vercel/kv';
import fs from 'fs';
import path from 'path';

// Helper to determine if Vercel KV environment variables are configured
const isKvConfigured = () => {
  return !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
};

// File database helper for local fallback development
const localDbPath = '/home/guerzoniansus/codes/daily_tracker/.local_db.json';

const readLocalDb = (user) => {
  try {
    if (!fs.existsSync(localDbPath)) {
      return { tasks: [], habits: [] };
    }
    const rawData = fs.readFileSync(localDbPath, 'utf8');
    const json = JSON.parse(rawData);
    return json[user] || { tasks: [], habits: [] };
  } catch (err) {
    console.error('Error reading local db:', err);
    return { tasks: [], habits: [] };
  }
};

const writeLocalDb = (user, data) => {
  try {
    let json = {};
    if (fs.existsSync(localDbPath)) {
      const rawData = fs.readFileSync(localDbPath, 'utf8');
      json = JSON.parse(rawData);
    }
    json[user] = data;
    fs.writeFileSync(localDbPath, JSON.stringify(json, null, 2), 'utf8');
    return true;
  } catch (err) {
    console.error('Error writing local db:', err);
    return false;
  }
};

export default async function handler(req, res) {
  // CORS setup for local development ease
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,DELETE,PATCH,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, X-User'
  );

  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // Retrieve user name from query or headers
  const user = req.query.user || req.headers['x-user'];

  if (!user) {
    return res.status(400).json({ error: 'Username (user query param or x-user header) is required' });
  }

  const normalizedUser = user.trim().toLowerCase();

  // Route: GET
  if (req.method === 'GET') {
    if (isKvConfigured()) {
      try {
        const rawData = await kv.get(`aura_tracker_user_${normalizedUser}`);
        const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
        return res.status(200).json(data || { tasks: [], habits: [] });
      } catch (err) {
        console.error('Vercel KV GET error:', err);
        return res.status(500).json({ 
          error: 'Failed to fetch data from Vercel KV database', 
          details: err.message,
          env: { hasUrl: !!process.env.KV_REST_API_URL, hasToken: !!process.env.KV_REST_API_TOKEN }
        });
      }
    } else {
      // Local fallback mode
      const data = readLocalDb(normalizedUser);
      return res.status(200).json(data);
    }
  }

  // Route: POST
  if (req.method === 'POST') {
    const { tasks, habits } = req.body;

    if (!Array.isArray(tasks) || !Array.isArray(habits)) {
      return res.status(400).json({ error: 'Invalid data format. Tasks and habits arrays are required' });
    }

    const payload = { tasks, habits, lastUpdated: new Date().toISOString() };

    if (isKvConfigured()) {
      try {
        await kv.set(`aura_tracker_user_${normalizedUser}`, JSON.stringify(payload));
        return res.status(200).json({ success: true, storage: 'vercel-kv' });
      } catch (err) {
        console.error('Vercel KV SET error:', err);
        return res.status(500).json({ 
          error: 'Failed to write data to Vercel KV database', 
          details: err.message,
          env: { hasUrl: !!process.env.KV_REST_API_URL, hasToken: !!process.env.KV_REST_API_TOKEN }
        });
      }
    } else {
      // Local fallback mode
      const success = writeLocalDb(normalizedUser, payload);
      if (success) {
        return res.status(200).json({ success: true, storage: 'local-file' });
      } else {
        return res.status(500).json({ 
          error: 'Failed to write data to local disk fallback',
          details: 'Write operation failed. Note: filesystem is read-only on production Vercel environments; verify Vercel KV settings are linked.'
        });
      }
    }
  }

  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}
