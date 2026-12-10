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
    // Tembak ke endpoint Codashop region Singapura (mendukung akun PUBG Global)
    const bodyData = new URLSearchParams({
      'voucherPricePoint.id': '19505',
      'voucherPricePoint.price': '1.49',
      'voucherPricePoint.variablePrice': '0',
      'user.userId': id,
      'user.zoneId': '',
      'voucherTypeName': 'PUBG_MOBILE',
      'shopLang': 'en_SG'
    });

    const response = await fetch('https://order-sg.codashop.com/initPayment.action', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Origin': 'https://www.codashop.com',
        'Referer': 'https://www.codashop.com/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      },
      body: bodyData.toString()
    });

    const result = await response.json();

    // Ambil nickname dari hasil konfirmasi Codashop
    const nickname =
      result?.confirmationFields?.username ||
      result?.confirmationFields?.roles?.[0]?.role;

    if (nickname) {
      const cleanName = decodeURIComponent(nickname.replace(/\+/g, ' '));
      return res.status(200).json({
        status: true,
        nickname: cleanName,
        data: {
          username: cleanName,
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
      message: 'Gagal terhubung ke server checker'
    });
  }
}
