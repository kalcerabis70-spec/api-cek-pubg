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

  try {
    // Tes 1: Kirim sebagai GET query (?id=...)
    const getRes = await fetch(`https://cekid.kuropedia.id/api/game/pubg-mobile-vc?id=${encodeURIComponent(id)}`, {
      method: 'GET',
      headers
    });
    const getText = await getRes.text();

    // Tes 2: Kirim sebagai POST form-urlencoded (id=...)
    const postRes = await fetch('https://cekid.kuropedia.id/api/game/pubg-mobile-vc', {
      method: 'POST',
      headers: {
        ...headers,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({ id }).toString()
    });
    const postText = await postRes.text();

    return res.status(200).json({
      get_test: { status: getRes.status, body: getText.slice(0, 500) },
      post_test: { status: postRes.status, body: postText.slice(0, 500) }
    });
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: error.message
    });
  }
}
