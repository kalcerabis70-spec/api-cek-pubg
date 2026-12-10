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

  try {
    // Menggunakan endpoint publik checker game (mendukung PUBG Global)
    const response = await fetch(`https://api.isan.eu.org/nickname/pubgm?id=${encodeURIComponent(id)}`);
    const result = await response.json();

    if (result && result.success && result.name) {
      return res.status(200).json({
        status: true,
        nickname: result.name,
        data: {
          username: result.name,
          user_id: id
        }
      });
    } else {
      return res.status(200).json({
        status: false,
        message: 'ID PUBG tidak ditemukan',
        debug: result
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Server checker sedang sibuk'
    });
  }
}
