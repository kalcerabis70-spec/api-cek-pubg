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

  const baseHeaders = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://www.midasbuy.com/midasbuy/us/buy/pubgm',
    'Accept': 'application/json, text/plain, */*'
  };

  try {
    // 1. Ambil halaman Midasbuy untuk mendapatkan cookie & ctoken
    const pageRes = await fetch('https://www.midasbuy.com/midasbuy/us/buy/pubgm', {
      headers: baseHeaders
    });

    const html = await pageRes.text();
    const setCookie = pageRes.headers.get('set-cookie') || '';

    // Cari ctoken di HTML atau di cookie
    const tokenMatch =
      html.match(/["']?ctoken["']?\s*[:=]\s*["']([^"']+)["']/i) ||
      setCookie.match(/ctoken=([^;]+)/i);

    const ctoken = tokenMatch ? tokenMatch[1] : '';

    if (!ctoken) {
      return res.status(200).json({
        status: false,
        message: 'Gagal mendapatkan ctoken otomatis dari Midasbuy'
      });
    }

    // 2. Panggil getCharac dengan menyertakan ctoken
    const targetUrl = `https://www.midasbuy.com/interface/getCharac?appid=1450015065&currency_type=USD&country=US&midasbuyArea=Global&userid=${encodeURIComponent(id)}&ctoken=${encodeURIComponent(ctoken)}`;

    const response = await fetch(targetUrl, {
      headers: {
        ...baseHeaders,
        'Cookie': setCookie
      }
    });

    const rawText = await response.text();
    let parsed;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      return res.status(200).json({
        status: false,
        message: 'Respons bukan JSON',
        raw_preview: rawText.slice(0, 300)
      });
    }

    const nickname = parsed?.charac_name || parsed?.data?.charac_name;
    if (nickname) {
      const decoded = decodeURIComponent(nickname);
      return res.status(200).json({
        status: true,
        nickname: decoded,
        data: {
          username: decoded,
          user_id: id
        }
      });
    }

    return res.status(200).json({
      status: false,
      message: parsed?.msg || 'ID PUBG tidak ditemukan',
      debug: parsed
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message
    });
  }
}
