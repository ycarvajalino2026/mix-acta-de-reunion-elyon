/**
 * =======================================================================
 * SERVIDOR EXPRESS DE PROCESAMIENTO CON INTELIGENCIA ARTIFICIAL
 * INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH
 * "Tu proyecto de Universidad"
 * 
 * Autoría: Desarrollado por Yesith Carvajalino
 * =======================================================================
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { processGenerateActa } from './lib/actaService';

dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();

  // Support large audio base64 uploads (up to 70mb)
  app.use(express.json({ limit: '70mb' }));
  app.use(express.urlencoded({ extended: true, limit: '70mb' }));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      institucion: 'Elyon Yireh - Tu proyecto de Universidad',
      autor: 'Desarrollado por Yesith Carvajalino',
      hasApiKey: !!process.env.GEMINI_API_KEY,
    });
  });

  // Generate structured Acta strictly adhering to the Elyon Yireh official template
  app.post('/api/generate-acta', async (req, res) => {
    try {
      const { audioBase64, audioMimeType, transcriptText, contextNotes } = req.body;

      if (!audioBase64 && (!transcriptText || !transcriptText.trim())) {
        return res.status(400).json({
          error: 'Se requiere una grabación de audio o texto de transcripción.',
        });
      }

      console.log(
        `[API /generate-acta] Procesando reunión. Audio: ${audioBase64 ? 'Sí' : 'No'}, Texto: ${transcriptText ? 'Sí' : 'No'}`
      );

      const finalActa = await processGenerateActa({
        audioBase64,
        audioMimeType,
        transcriptText,
        contextNotes,
      });

      console.log(`[API /generate-acta] Acta ${finalActa.encabezado.numeroActa} generada con éxito.`);

      return res.json({
        success: true,
        acta: finalActa,
      });
    } catch (err: any) {
      console.error('Error generando acta:', err);
      return res.status(500).json({
        success: false,
        error: err.message || 'Error procesando el acta oficial.',
      });
    }
  });

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Elyon Yireh Actas PWA] Servidor activo en http://0.0.0.0:${PORT}`);
    console.log(`Desarrollado por Yesith Carvajalino`);
  });
}

startServer().catch((err) => {
  console.error('Error fatal iniciando el servidor:', err);
});
