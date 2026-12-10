export default async function handler(req, res) {
  // Izinkan akses dari domain website top-up Anda (Anti-CORS)
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const { id } = req.query;
  if (!id) {
    return res.status(400).json({ status: false, message: 'ID Player wajib diisi' });
  }

  try {
    // Tembak langsung ke endpoint Midasbuy Global
    const targetUrl = `https://www.midasbuy.com/interface/getCharac?appid=1450015065&currency_type=USD&country=US&midasbuyArea=Global&userid=${encodeURIComponent(id)}`;

    const response = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://www.midasbuy.com/midasbuy/us/buy/pubgm',
        'Accept': 'application/json'
      }
    });

    const data = await response.json();

    if (data && data.charac_name) {
      const nickname = decodeURIComponent(data.charac_name);
      // Format JSON disamakan dengan standar API cek ID pada umumnya
      return res.status(200).json({
        status: true,
        nickname: nickname,
        data: {
          username: nickname,
          user_id: id
        }
      });
    } else {
      return res.status(404).json({
        status: false,
        message: 'ID PUBG tidak ditemukan'
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Server sibuk atau terblokir sementara'
    });
  }
}
