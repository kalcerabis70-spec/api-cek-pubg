import crypto from 'crypto';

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

  // Isi dengan Merchant ID & Secret Key dari Apigames Anda
  const MERCHANT_ID = 'M261210QBPS1842IY';
  const SECRET_KEY = '5ebcabadbc4115cae59ee301ed30ef0de12b575c51b8d390d984fb6397a5c9bd';
  
  // Kode game di Apigames (cek di Dokumentasi API Apigames, umumnya 'pubgm' atau 'pubg')
  const GAME_CODE = 'pubgm';

  // Signature standar Apigames: md5(merchant_id:secret_key)
  const signature = crypto
    .createHash('md5')
    .update(`${MERCHANT_ID}:${SECRET_KEY}`)
    .digest('hex');

  try {
    const url = `https://v1.apigames.id/merchant/${MERCHANT_ID}/cek-username/${GAME_CODE}?user_id=${encodeURIComponent(id)}&signature=${signature}`;

    const response = await fetch(url);
    const result = await response.json();

    // Jika sukses dan username ditemukan
    if (result && (result.status === 1 || result.rc === 0) && result.data?.username) {
      return res.status(200).json({
        status: true,
        nickname: result.data.username,
        data: {
          username: result.data.username,
          user_id: id
        }
      });
    } else {
      return res.status(200).json({
        status: false,
        message: result?.message || 'ID PUBG tidak ditemukan',
        debug: result
      });
    }
  } catch (error) {
    return res.status(500).json({
      status: false,
      message: 'Gagal terhubung ke server Apigames'
    });
  }
}
