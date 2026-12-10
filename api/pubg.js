export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { id } = req.query;
  if (!id) {
    return res.status(400).json({ status: false, message: 'ID Player wajib diisi' });
  }

  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://kuropedia.id/',
    'Origin': 'https://kuropedia.id',
    'Accept': 'application/json, text/plain, */*'
  };

  // Daftar variasi endpoint/slug yang umum dipakai di cekid.kuropedia.id
  const endpoints = [
    `https://cekid.kuropedia.id/api/game/pubg-mobile?id=${encodeURIComponent(id)}`,
    `https://cekid.kuropedia.id/api/game/pubg-mobile-global?id=${encodeURIComponent(id)}`,
    `https://cekid.kuropedia.id/api/game/pubgm?id=${encodeURIComponent(id)}`,
    `https://cekid.kuropedia.id/api/game/pubg?id=${encodeURIComponent(id)}`,
    `https://cekid.kuropedia.id/api/game/pubg-mobile-vc?user_id=${encodeURIComponent(id)}`
  ];

  try {
    const results = await Promise.all(
      endpoints.map(async (url) => {
        try {
          const r = await fetch(url, { headers });
          const text = await r.text();
          return { url, status: r.status, response: text.slice(0, 300) };
        } catch (e) {
          return { url, error: e.message };
        }
      })
    );

    return res.status(200).json({ results });
  } catch (error) {
    return res.status(500).json({ status: false, message: error.message });
  }
}
