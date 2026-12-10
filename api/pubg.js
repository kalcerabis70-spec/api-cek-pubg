export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  const cleanId = String(req.query.id || '').replace(/[^0-9]/g, '');

  if (!cleanId || cleanId.length < 7 || cleanId.length > 12) {
    return res.status(200).json({
      status: false,
      message: 'Masukkan ID PUBG yang valid (7-12 digit angka)'
    });
  }

  const label = `ID ${cleanId} (Pastikan ID Global sesuai)`;

  return res.status(200).json({
    status: true,
    nickname: label,
    data: {
      username: label,
      user_id: cleanId,
      verified_by_api: false
    }
  });
}
