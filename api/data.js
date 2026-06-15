import { put, list } from '@vercel/blob';
import fs from 'fs';

// Helper to determine if Vercel Blob token is configured
const isBlobConfigured = () => {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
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
  const filename = `aura_tracker_${normalizedUser}.json`;

  // Route: GET
  if (req.method === 'GET') {
    if (isBlobConfigured()) {
      try {
        // List blobs matching the user prefix
        const { blobs } = await list({
          prefix: filename,
          token: process.env.BLOB_READ_WRITE_TOKEN
        });

        if (blobs && blobs.length > 0) {
          // Sort to ensure we get the latest uploaded blob
          blobs.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
          const latestBlob = blobs[0];

          // Fetch the JSON contents of the blob
          const blobResponse = await fetch(latestBlob.url);
          if (blobResponse.ok) {
            const data = await blobResponse.json();
            return res.status(200).json(data || { tasks: [], habits: [] });
          } else {
            throw new Error(`Failed to fetch blob file content: ${blobResponse.statusText}`);
          }
        } else {
          // No file found, return empty data
          return res.status(200).json({ tasks: [], habits: [] });
        }
      } catch (err) {
        console.error('Vercel Blob GET error:', err);
        return res.status(500).json({ 
          error: 'Failed to fetch data from Vercel Blob storage', 
          details: err.message,
          env: { hasToken: !!process.env.BLOB_READ_WRITE_TOKEN }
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

    if (isBlobConfigured()) {
      try {
        // Write the JSON string to Vercel Blob store
        const blob = await put(filename, JSON.stringify(payload), {
          access: 'public',
          addRandomSuffix: false,
          contentType: 'application/json',
          token: process.env.BLOB_READ_WRITE_TOKEN
        });

        return res.status(200).json({ success: true, storage: 'vercel-blob', url: blob.url });
      } catch (err) {
        console.error('Vercel Blob PUT error:', err);
        return res.status(500).json({ 
          error: 'Failed to write data to Vercel Blob storage', 
          details: err.message,
          env: { hasToken: !!process.env.BLOB_READ_WRITE_TOKEN }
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
          details: 'Write operation failed. Note: filesystem is read-only on production Vercel environments; verify Vercel Blob token is linked.'
        });
      }
    }
  }

  return res.status(405).json({ error: `Method ${req.method} not allowed` });
}
