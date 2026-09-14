import { processGenerateActa } from '../lib/actaService.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '4.5mb',
    },
  },
  maxDuration: 60,
};

export default async function handler(req: any, res: any) {
  // CORS support
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido. Use POST.' });
  }

  try {
    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const finalActa = await processGenerateActa(payload);

    return res.status(200).json({
      success: true,
      acta: finalActa,
    });
  } catch (err: any) {
    console.error('[Vercel API /generate-acta] Error:', err);
    return res.status(500).json({
      success: false,
      error: err.message || 'Error procesando el acta oficial en Vercel.',
    });
  }
}
