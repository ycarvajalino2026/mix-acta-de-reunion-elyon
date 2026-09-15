/**
 * =======================================================================
 * SERVICIO BACKEND DE PROCESAMIENTO CON INTELIGENCIA ARTIFICIAL (GEMINI)
 * INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH
 * "Tu proyecto de Universidad"
 * 
 * Ubicado en /lib para total compatibilidad con Vercel Serverless Functions
 * y Express Server sin dependencias cruzadas con el cliente (src/).
 * 
 * Autoría y Desarrollo: Yesith Carvajalino
 * =======================================================================
 */

import { GoogleGenAI, Type } from '@google/genai';
import fs from 'fs';
import { execSync } from 'child_process';
import dotenv from 'dotenv';

dotenv.config();

let aiClient: GoogleGenAI | null = null;

export function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error(
        'GEMINI_API_KEY no está configurada en Vercel. Por favor ve a Vercel > Settings > Environment Variables, agrega GEMINI_API_KEY y haz un Redeploy.'
      );
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Strict schema for the official Elyon Yireh Institutional Acta
export const actaSchema = {
  type: Type.OBJECT,
  properties: {
    encabezado: {
      type: Type.OBJECT,
      properties: {
        numeroActa: { type: Type.STRING, description: 'Número consecutivo, ej. 005-2026' },
        fecha: { type: Type.STRING, description: 'Fecha en formato DD/MM/YYYY' },
        horario: { type: Type.STRING, description: 'Horario, ej. 09:00 AM - 10:30 AM' },
        lugar: { type: Type.STRING, description: 'Lugar físico o virtual de la sesión' },
        estado: { type: Type.STRING, description: 'Siempre "Aprobada"' },
        objetivo: { type: Type.STRING, description: 'Objetivo institucional claro y formal de la reunión' },
      },
      required: ['numeroActa', 'fecha', 'horario', 'lugar', 'estado', 'objetivo'],
    },
    asistentes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          numero: { type: Type.INTEGER },
          nombreCompleto: { type: Type.STRING },
          cargoRol: { type: Type.STRING },
        },
        required: ['numero', 'nombreCompleto', 'cargoRol'],
      },
    },
    ordenDelDia: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    desarrolloTemas: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          numero: { type: Type.INTEGER },
          titulo: { type: Type.STRING },
          desarrollo: { type: Type.STRING, description: 'Redacción en prosa formal y ejecutiva' },
        },
        required: ['numero', 'titulo', 'desarrollo'],
      },
    },
    matrizCompromisos: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          numero: { type: Type.INTEGER },
          compromisoAccion: { type: Type.STRING },
          responsable: { type: Type.STRING },
          fechaLimite: { type: Type.STRING },
        },
        required: ['numero', 'compromisoAccion', 'responsable', 'fechaLimite'],
      },
    },
  },
  required: ['encabezado', 'asistentes', 'ordenDelDia', 'desarrolloTemas', 'matrizCompromisos'],
};

// Check if ffmpeg binary exists safely without throwing or delaying
let cachedHasFFmpeg: boolean | null = null;
function hasFFmpegBinary(): boolean {
  if (cachedHasFFmpeg !== null) return cachedHasFFmpeg;
  try {
    execSync('which ffmpeg', { stdio: 'ignore', timeout: 1000 });
    cachedHasFFmpeg = true;
  } catch {
    cachedHasFFmpeg = false;
  }
  return cachedHasFFmpeg;
}

/**
 * Normalizes audio if ffmpeg is present in the runtime
 */
export function normalizeAudioWithFFmpeg(inputBase64: string): { base64: string; mimeType: string } | null {
  if (!hasFFmpegBinary()) {
    return null;
  }

  const timestamp = Date.now() + Math.random().toString(36).substring(2, 7);
  const tempInput = `/tmp/raw_audio_${timestamp}.bin`;
  const tempOutput = `/tmp/clean_audio_${timestamp}.mp3`;

  try {
    const rawBuffer = Buffer.from(inputBase64, 'base64');
    if (rawBuffer.length < 100) return null;
    fs.writeFileSync(tempInput, rawBuffer);

    execSync(
      `ffmpeg -y -i "${tempInput}" -ar 16000 -ac 1 -b:a 48k "${tempOutput}" 2>/dev/null`,
      { timeout: 20000 }
    );

    if (fs.existsSync(tempOutput) && fs.statSync(tempOutput).size > 200) {
      const outBuf = fs.readFileSync(tempOutput);
      return {
        base64: outBuf.toString('base64'),
        mimeType: 'audio/mp3',
      };
    }
  } catch (err: any) {
    // Graceful fallback
  } finally {
    try { if (fs.existsSync(tempInput)) fs.unlinkSync(tempInput); } catch (e) {}
    try { if (fs.existsSync(tempOutput)) fs.unlinkSync(tempOutput); } catch (e) {}
  }
  return null;
}

/**
 * Guarantees that any parsed object conforms 100% to Elyon Yireh institutional standards
 */
export function sanitizeActaData(parsed: any, contextText?: string): any {
  const today = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  const formattedToday = `${pad(today.getDate())}/${pad(today.getMonth() + 1)}/${today.getFullYear()}`;

  const defaultEncabezado = {
    numeroActa: `00${today.getDate()}-${today.getFullYear()}`,
    fecha: formattedToday,
    horario: '08:00 AM - 09:30 AM',
    lugar: 'Sede Institucional Elyon Yireh / Modalidad Presencial',
    estado: 'Aprobada',
    objetivo: 'Reunión de coordinación institucional, seguimiento de metas y acuerdos académicos y administrativos.',
  };

  const encabezado = parsed?.encabezado || parsed?.datos_generales || parsed?.datosGenerales || defaultEncabezado;

  encabezado.numeroActa = encabezado.numeroActa || defaultEncabezado.numeroActa;
  encabezado.fecha = encabezado.fecha || defaultEncabezado.fecha;
  encabezado.horario = encabezado.horario || defaultEncabezado.horario;
  encabezado.lugar = encabezado.lugar || defaultEncabezado.lugar;
  encabezado.estado = 'Aprobada';
  encabezado.objetivo = encabezado.objetivo || defaultEncabezado.objetivo;

  // Normalize asistentes
  let asistentes: any[] = [];
  const rawAsistentes = parsed?.asistentes || parsed?.participantes || parsed?.asistencia;
  if (Array.isArray(rawAsistentes) && rawAsistentes.length > 0) {
    asistentes = rawAsistentes.map((a: any, i: number) => {
      if (typeof a === 'string') {
        return { numero: i + 1, nombreCompleto: a, cargoRol: 'Funcionario / Docente' };
      }
      return {
        numero: a.numero || i + 1,
        nombreCompleto: a.nombreCompleto || a.nombre || 'Funcionario Institucional',
        cargoRol: a.cargoRol || a.cargo || a.rol || 'Participante',
      };
    });
  } else {
    asistentes = [
      { numero: 1, nombreCompleto: 'Rectoría / Dirección Institucional', cargoRol: 'Rector(a)' },
      { numero: 2, nombreCompleto: 'Coordinación Académica y Administrativa', cargoRol: 'Coordinador(a)' },
    ];
  }

  // Normalize ordenDelDia
  let ordenDelDia: string[] = [];
  const rawOrden = parsed?.ordenDelDia || parsed?.agenda || parsed?.puntosTratados;
  if (Array.isArray(rawOrden) && rawOrden.length > 0) {
    ordenDelDia = rawOrden.map((o: any, i: number) => {
      const text = typeof o === 'string' ? o : o.titulo || o.punto || JSON.stringify(o);
      return text.match(/^\d+\./) ? text : `${i + 1}. ${text}`;
    });
  } else {
    ordenDelDia = [
      '1. Verificación del quórum e instalación de la sesión.',
      '2. Revisión y seguimiento de compromisos previos.',
      '3. Desarrollo de los temas acordados y directrices institucionales.',
      '4. Definición y asignación de nuevos compromisos y cierre.',
    ];
  }

  // Normalize desarrolloTemas
  let desarrolloTemas: any[] = [];
  const rawTemas = parsed?.desarrolloTemas || parsed?.temas || parsed?.desarrollo;
  if (Array.isArray(rawTemas) && rawTemas.length > 0) {
    desarrolloTemas = rawTemas.map((t: any, i: number) => {
      if (typeof t === 'string') {
        return { numero: i + 1, titulo: `Tema ${i + 1}`, desarrollo: t };
      }
      return {
        numero: t.numero || i + 1,
        titulo: t.titulo || `Punto ${i + 1}`,
        desarrollo: t.desarrollo || t.descripcion || 'Se trataron los lineamientos correspondientes con aprobación unánime de los asistentes.',
      };
    });
  } else {
    desarrolloTemas = [
      {
        numero: 1,
        titulo: 'Seguimiento y directrices institucionales',
        desarrollo: contextText
          ? `En la reunión se abordaron los siguientes puntos: ${contextText.slice(0, 300)}... Se concertaron acuerdos orientados al fortalecimiento de los procesos institucionales.`
          : 'Se evaluaron los temas programados en el orden del día, estableciendo las acciones necesarias para el cumplimiento de los objetivos misionales de la institución Elyon Yireh.',
      },
    ];
  }

  // Normalize matrizCompromisos
  let matrizCompromisos: any[] = [];
  const rawCompromisos = parsed?.matrizCompromisos || parsed?.compromisos || parsed?.acuerdos;
  if (Array.isArray(rawCompromisos) && rawCompromisos.length > 0) {
    matrizCompromisos = rawCompromisos.map((c: any, i: number) => {
      if (typeof c === 'string') {
        return {
          numero: i + 1,
          compromisoAccion: c,
          responsable: 'Comité Institucional',
          fechaLimite: formattedToday,
        };
      }
      return {
        numero: c.numero || i + 1,
        compromisoAccion: c.compromisoAccion || c.accion || c.compromiso || 'Cumplir con las directrices asignadas.',
        responsable: c.responsable || c.encargado || 'Equipo designado',
        fechaLimite: c.fechaLimite || c.fecha || formattedToday,
      };
    });
  } else {
    matrizCompromisos = [
      {
        numero: 1,
        compromisoAccion: 'Socializar las conclusiones y dar seguimiento a los acuerdos concertados en la reunión.',
        responsable: 'Coordinación Institucional',
        fechaLimite: formattedToday,
      },
    ];
  }

  return {
    id: `acta-${Date.now()}`,
    fechaCreacion: new Date().toISOString(),
    institucion: {
      nombre: 'INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH',
      subtitulo: 'Tu proyecto de Universidad',
    },
    codigoFormato: 'EY-FO 55',
    versionFormato: 'version: 04',
    fechaVersionFormato: '23/09/2025',
    autor: 'Desarrollado por Yesith Carvajalino',
    encabezado,
    asistentes,
    ordenDelDia,
    desarrolloTemas,
    matrizCompromisos,
    pieConstancia: 'En constancia de lo actuado, firman los presentes:',
  };
}

export interface GenerateActaPayload {
  audioBase64?: string;
  audioMimeType?: string;
  transcriptText?: string;
  contextNotes?: string;
}

export async function processGenerateActa(payload: GenerateActaPayload) {
  const { audioBase64, audioMimeType, transcriptText, contextNotes } = payload;

  const hasAudio = Boolean(audioBase64 && audioBase64.length > 50);
  const hasTranscript = Boolean(transcriptText && transcriptText.trim().length > 15);

  if (!hasAudio && !hasTranscript) {
    throw new Error('Se requiere una grabación de audio o texto de transcripción para generar el acta.');
  }

  const ai = getAIClient();

  const systemInstruction = `
Eres un redactor y secretario institucional de alta dirección para la INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH ("Tu proyecto de Universidad").
Tu tarea es analizar la reunión o transcripción y rellenar ESTRICTAMENTE los apartados de la plantilla oficial de acta de reunión institucional de Elyon Yireh (Código EY-FO 55).

REGLAS INSTITUCIONALES OBLIGATORIAS:
1. ENCABEZADO:
   - numeroActa: número consecutivo en formato tipo "005-2026".
   - fecha: formato DD/MM/YYYY.
   - horario: horario de inicio y fin (ejemplo "09:00 AM - 10:30 AM").
   - lugar: lugar físico o virtual especificado.
   - estado: siempre "Aprobada".
   - objetivo: frase ejecutiva, directa e institucional, libre de saludos conversacionales o introducciones largas.
2. ASISTENTES Y PARTICIPANTES:
   - Extraer o estructurar los participantes con numero, nombreCompleto y cargoRol formal.
3. ORDEN DEL DÍA:
   - Lista puntual, numerada y formal de los temas tratados.
4. DESARROLLO DE TEMAS TRATADOS:
   - Cada tema tratado debe tener numero, titulo y desarrollo redactado en prosa ejecutiva profesional y formal, eliminando divagaciones.
5. MATRIZ DE COMPROMISOS Y RESPONSABILIDADES:
   - Tareas y acuerdos accionables con numero, compromisoAccion, responsable y fechaLimite (DD/MM/YYYY o plazo formal).
`;

  let effectiveTranscript = hasTranscript ? transcriptText!.trim() : '';

  // Helper to extract transcription from Gemini response (handles both text parts and audioTranscription parts)
  const extractTranscription = (res: any): string => {
    if (!res) return '';
    const parts = res.candidates?.[0]?.content?.parts || [];
    let textOut = '';
    for (const p of parts) {
      if (p.audioTranscription?.text) {
        textOut += p.audioTranscription.text + ' ';
      } else if (p.audio_transcription?.text) {
        textOut += p.audio_transcription.text + ' ';
      } else if (typeof p.text === 'string') {
        textOut += p.text + ' ';
      }
    }
    if (!textOut.trim() && typeof res.text === 'string') {
      textOut = res.text;
    }
    return textOut.trim();
  };

  // Helper to parse JSON safely from model output
  const parseJsonSafe = (rawText: string): any => {
    if (!rawText) return null;
    let clean = rawText.trim();
    if (clean.startsWith('```json')) {
      clean = clean.replace(/^```json\s*/, '').replace(/```\s*$/, '').trim();
    } else if (clean.startsWith('```')) {
      clean = clean.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
    }
    try {
      return JSON.parse(clean);
    } catch {
      const first = clean.indexOf('{');
      const last = clean.lastIndexOf('}');
      if (first !== -1 && last > first) {
        try {
          return JSON.parse(clean.substring(first, last + 1));
        } catch {}
      }
      return null;
    }
  };

  // Helper to format Gemini API error messages cleanly without raw JSON dumps
  const cleanGeminiErrorMessage = (err: any): string => {
    const raw = err?.message || String(err);
    try {
      const parsed = JSON.parse(raw);
      if (parsed?.error?.message) {
        if (parsed.error.code === 503 || parsed.error.status === 'UNAVAILABLE') {
          return 'Los servidores de Google Gemini están experimentando alta demanda momentánea. Por favor intenta de nuevo en unos segundos.';
        }
        if (parsed.error.code === 429 || parsed.error.status === 'RESOURCE_EXHAUSTED') {
          return 'Límite de solicitudes de la API alcanzado temporalmente. Por favor espera unos momentos e intenta de nuevo.';
        }
        return parsed.error.message;
      }
    } catch {}
    if (raw.includes('503') || raw.includes('high demand') || raw.includes('UNAVAILABLE')) {
      return 'Los servidores de Google Gemini están experimentando alta demanda momentánea. Por favor intenta de nuevo en unos segundos.';
    }
    if (raw.includes('429') || raw.includes('RESOURCE_EXHAUSTED') || raw.includes('quota')) {
      return 'Límite de solicitudes de la API de Gemini alcanzado. Por favor espera unos momentos e intenta nuevamente.';
    }
    return raw;
  };

  // Step 1: Transcribe audio using resilient model cascade
  if (!effectiveTranscript && hasAudio && audioBase64) {
    let effectiveMime = (audioMimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
    if (effectiveMime === 'audio/x-m4a') effectiveMime = 'audio/mp4';

    let effectiveAudio = audioBase64;
    const normalized = normalizeAudioWithFFmpeg(audioBase64);
    if (normalized) {
      effectiveAudio = normalized.base64;
      effectiveMime = normalized.mimeType;
    }

    const transcriptionModels = ['gemini-3.5-flash', 'gemini-3.5-transcribe', 'gemini-3.5-flash-lite', 'gemini-3.6-flash'];
    for (const modelName of transcriptionModels) {
      try {
        console.log(`[actaService] Transcribiendo audio (${effectiveMime}) con ${modelName}...`);
        const transcribeRes = await ai.models.generateContent({
          model: modelName,
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType: effectiveMime,
                  data: effectiveAudio,
                },
              },
              {
                text: 'Transcribe fielmente las intervenciones, participantes, decisiones y compromisos en este audio de la reunión en español.',
              },
            ],
          },
        });

        const extracted = extractTranscription(transcribeRes);
        if (extracted && extracted.length > 5) {
          console.log(`[actaService] Audio transcrito exitosamente con ${modelName} (${extracted.length} caracteres).`);
          effectiveTranscript = extracted;
          break;
        }
      } catch (transcribeErr: any) {
        console.warn(`[actaService] Modelo de transcripción ${modelName} no disponible:`, transcribeErr?.message || transcribeErr);
      }
    }
  }

  // Step 2: Structure the official acta with fallback models
  let parsedActa: any = null;
  let lastError: any = null;
  const structuringModels = [
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-3.6-flash',
    'gemini-flash-lite-latest',
    'gemini-3.1-flash-lite',
    'gemini-3.8-flash',
  ];

  if (effectiveTranscript) {
    const userPrompt = `Transcripción completa de la reunión institucional de Elyon Yireh:\n"""\n${effectiveTranscript}\n"""${
      contextNotes ? `\n\nNotas o contexto adicional:\n"""\n${contextNotes}\n"""` : ''
    }\n\nGenera el acta oficial de Elyon Yireh completando estrictamente todos los campos del formato institucional en formato JSON.`;

    for (const modelName of structuringModels) {
      try {
        console.log(`[actaService] Estructurando acta oficial con ${modelName}...`);
        const structRes = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [{ text: userPrompt }],
            },
          ],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: actaSchema,
            temperature: 0.1,
          },
        });

        if (structRes && structRes.text) {
          const parsed = parseJsonSafe(structRes.text);
          if (parsed && typeof parsed === 'object') {
            parsedActa = parsed;
            console.log(`[actaService] Acta estructurada exitosamente con ${modelName}.`);
            break;
          }
        }
      } catch (err: any) {
        console.warn(`[actaService] Modelo ${modelName} no disponible:`, err?.message || err);
        lastError = err;
      }
    }
  }

  // Step 3: Direct Multimodal fallback (if transcription didn't produce text, e.g. short audio clip)
  if (!parsedActa && hasAudio && audioBase64) {
    let cleanMime = (audioMimeType || 'audio/webm').split(';')[0].trim().toLowerCase();
    if (cleanMime === 'audio/x-m4a') cleanMime = 'audio/mp4';

    for (const modelName of structuringModels) {
      try {
        console.log(`[actaService] Intentando análisis multimodal directo con ${modelName}...`);
        const response = await ai.models.generateContent({
          model: modelName,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: cleanMime,
                    data: audioBase64,
                  },
                },
                {
                  text: `Escucha el audio adjunto de la reunión institucional y genera el acta oficial conforme a los lineamientos de Elyon Yireh.\n${
                    contextNotes ? `Contexto:\n${contextNotes}` : ''
                  }`,
                },
              ],
            },
          ],
          config: {
            systemInstruction,
            responseMimeType: 'application/json',
            responseSchema: actaSchema,
            temperature: 0.1,
          },
        });

        if (response && response.text) {
          const parsed = parseJsonSafe(response.text);
          if (parsed && typeof parsed === 'object') {
            parsedActa = parsed;
            console.log(`[actaService] Análisis multimodal directo exitoso con ${modelName}.`);
            break;
          }
        }
      } catch (directErr: any) {
        console.warn(`[actaService] Multimodal falló con ${modelName}:`, directErr?.message || directErr);
        lastError = directErr;
      }
    }
  }

  // If we still don't have an acta, check if we had any error and throw it
  if (!parsedActa) {
    if (lastError) {
      throw new Error(`Error en el servicio de IA (Gemini): ${cleanGeminiErrorMessage(lastError)}`);
    }
    throw new Error('No se detectó voz o audio claro en la grabación. Por favor habla cerca del micrófono e intenta nuevamente.');
  }

  return sanitizeActaData(parsedActa, effectiveTranscript || contextNotes);
}
