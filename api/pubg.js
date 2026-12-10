export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const cleanId = String(req.query.id || '').replace(/[^0-9]/g, '');
  if (!cleanId) {
    return res.status(400).json({ status: false, message: 'ID Player wajib diisi' });
  }

  const headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://kuropedia.id/',
    'Origin': 'https://kuropedia.id',
    'Accept': 'application/json, text/plain, */*'
  };

  const paths = [
    '/api/game/pubg-mobile-global-1-g',
    '/api/game/pubg-mobile-global-vc',
    '/api/game/pubg-mobile-tp'
  ];

  try {
    for (const path of paths) {
      const url = `https://cekid.kuropedia.id${path}?id=${encodeURIComponent(cleanId)}`;
      const response = await fetch(url, { headers });
      const text = await response.text();

      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch {
        continue;
      }

      const nickname =
        parsed?.nickname ||
        parsed?.username ||
        parsed?.name ||
        parsed?.data?.nickname ||
        parsed?.data?.username ||
        parsed?.data?.name;

      if (nickname) {
        return res.status(200).json({
          status: true,
          nickname: String(nickname),
          data: {
            username: String(nickname),
            user_id: cleanId
          }
        });
      }
    }

    return res.status(200).json({
      status: false,
      message: 'Nickname PUBG Global tidak ditemukan atau endpoint sedang gangguan'
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Gagal terhubung ke server checker'
    });
  }
}
