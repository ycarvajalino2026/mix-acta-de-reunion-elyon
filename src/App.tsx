/**
 * =======================================================================
 * SISTEMA PWA DE ACTAS DE REUNIÓN INSTITUCIONALES
 * INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH
 * "Tu proyecto de Universidad"
 * 
 * Requerimientos Definitivos:
 * 1. Autoría y Créditos: Desarrollado por Yesith Carvajalino (visible en barra, pie de página, comentarios y metadatos).
 * 2. Membrete Institucional Exacto: Logotipo institucional a la izquierda, nombre completo "INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH", subtítulo "Tu proyecto de Universidad" con Flexbox CSS.
 * 3. Estructura Estricta: Encabezado, 1. Asistentes (Tabla), 2. Orden del día, 3. Desarrollo de temas, 4. Matriz de compromisos (Tabla), 5. Bloque oficial de firmas.
 * 4. Grabación continua sin límite de tiempo y exportación directa a Word (.docx) y PDF.
 * 
 * Desarrollado por Yesith Carvajalino
 * =======================================================================
 */

import { useState, useEffect } from 'react';
import {
  FileCheck2,
  Sparkles,
  Download,
  Share2,
  Smartphone,
  PlusCircle,
  FileText,
  HelpCircle,
  CheckCircle,
  ChevronDown,
  Info,
  QrCode,
} from 'lucide-react';
import { ActaOficial } from './types';
import { getOfficialTemplateActa } from './utils/sampleData';
import { AudioRecorder } from './components/AudioRecorder';
import { ActaDocumentView } from './components/ActaDocumentView';
import { ActaEditorModal } from './components/ActaEditorModal';
import { MobileModal } from './components/MobileModal';
import { ElyonLogo } from './components/ElyonLogo';

export default function App() {
  // Initialize with official template so users immediately see the strict Elyon Yireh layout
  const [acta, setActa] = useState<ActaOficial>(getOfficialTemplateActa());
  const [isProcessingAI, setIsProcessingAI] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
  const [showRecorder, setShowRecorder] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [notification, setNotification] = useState<{
    type: 'success' | 'error' | 'info';
    message: string;
  } | null>(null);

  // Register service worker and handle PWA installation prompt
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then(() => console.log('PWA Service Worker registrado con éxito.'))
        .catch((err) => console.log('SW registration error:', err));
    }

    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    });

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallPWA = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setInstallPrompt(null);
    } else {
      alert(
        'Para instalar en iPhone: presiona el botón Compartir de Safari y selecciona "Agregar a pantalla de inicio".\nEn Android: abre el menú de opciones del navegador y selecciona "Instalar aplicación".'
      );
    }
  };

  const showToast = (type: 'success' | 'error' | 'info', message: string) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification(null);
    }, 4500);
  };

  // Generate acta with server-side Gemini AI
  const handleGenerateWithAI = async (payload: {
    audioBlob?: Blob;
    audioBase64?: string;
    audioMimeType?: string;
    transcriptText?: string;
    contextNotes?: string;
  }) => {
    setIsProcessingAI(true);
    setNotification({
      type: 'info',
      message: 'Procesando con IA conforme al formato oficial de Elyon Yireh...',
    });

    try {
      // If audio payload is larger than 3.5MB (Vercel has a hard limit of 4.5MB for serverless),
      // and we have real-time live transcript text, prioritize the text to guarantee instant success in Vercel.
      let requestPayload: any = payload;
      const audioSize = payload.audioBase64 ? payload.audioBase64.length : 0;

      if (audioSize > 3500000 && payload.transcriptText && payload.transcriptText.trim().length > 20) {
        showToast('info', 'Audio extenso detectado: procesando mediante transcripción en vivo para optimizar la velocidad en Vercel...');
        requestPayload = {
          transcriptText: payload.transcriptText,
          contextNotes: payload.contextNotes,
        };
      }

      let response = await fetch('/api/generate-acta', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestPayload),
      });

      let responseText = await response.text();
      let data: any = null;
      try {
        data = JSON.parse(responseText);
      } catch (parseErr) {
        // If Vercel returned HTML (e.g. 413 Payload Too Large or 504 Timeout)
        if (response.status === 413) {
          throw new Error('El archivo de audio supera el límite permitido por Vercel (máximo 4.5 MB). Intenta con una grabación más corta o utiliza la transcripción en vivo.');
        } else if (response.status === 504) {
          throw new Error('Tiempo de espera agotado en Vercel (Gateway Timeout). Utiliza la transcripción en vivo para procesar en menos de 5 segundos.');
        } else {
          throw new Error(`Error en el servidor de Vercel (${response.status}): ${responseText.slice(0, 150)}`);
        }
      }

      // If failed on audio, but we have live transcript text, automatically retry using transcript text
      if ((!response.ok || !data.success) && requestPayload.audioBase64 && payload.transcriptText && payload.transcriptText.trim().length > 10) {
        showToast('info', 'Reintentando con transcripción en vivo optimizada para Vercel...');
        response = await fetch('/api/generate-acta', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            transcriptText: payload.transcriptText,
            contextNotes: payload.contextNotes,
          }),
        });

        responseText = await response.text();
        try {
          data = JSON.parse(responseText);
        } catch (e) {
          throw new Error('No se pudo procesar la transcripción en Vercel.');
        }
      }

      if (!response.ok || !data.success) {
        throw new Error(data?.error || 'Error procesando la reunión.');
      }

      setActa(data.acta);
      setShowRecorder(false);
      showToast('success', '¡Acta oficial generada con éxito según la plantilla!');
    } catch (err: any) {
      console.error('Error generando acta:', err);
      let errorMsg = err.message || 'No se pudo generar el acta. Por favor verifica los datos o intenta de nuevo.';
      if (errorMsg.includes('503') || errorMsg.includes('high demand') || errorMsg.includes('UNAVAILABLE')) {
        errorMsg = 'Los servidores de Google Gemini están experimentando alta demanda momentánea. Por favor intenta de nuevo en unos segundos.';
      } else if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
        errorMsg = 'Límite de solicitudes de la API alcanzado temporalmente. Por favor espera unos momentos e intenta de nuevo.';
      }
      showToast('error', errorMsg);
    } finally {
      setIsProcessingAI(false);
    }
  };

  const handleLoadOfficialSample = () => {
    setActa(getOfficialTemplateActa());
    showToast('info', 'Plantilla oficial de Elyon Yireh cargada.');
  };

  const handleCreateNewBlank = () => {
    const today = new Date();
    const day = String(today.getDate()).padStart(2, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const year = today.getFullYear();

    const newActa: ActaOficial = {
      id: `acta-${Date.now()}`,
      institucion: {
        nombre: 'INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH',
        subtitulo: 'Tu proyecto de Universidad',
      },
      autor: 'Desarrollado por Yesith Carvajalino',
      encabezado: {
        numeroActa: `00${Math.floor(Math.random() * 50 + 5)}-${year}`,
        fecha: `${day}/${month}/${year}`,
        horario: '09:00 AM - 10:30 AM',
        lugar: 'Sala de Juntas',
        estado: 'Aprobada',
        objetivo: 'Establecer los lineamientos y acuerdos de la presente sesión institucional.',
      },
      asistentes: [
        { numero: 1, nombreCompleto: 'Dr. Roberto Mendoza', cargoRol: 'Rector General' },
        { numero: 2, nombreCompleto: 'Ing. Yesith Carvajalino', cargoRol: 'Director de Innovación y Tecnología' },
      ],
      ordenDelDia: [
        'Aprobación de la agenda y verificación de quórum.',
        'Revisión de temas centrales y prioridades operativas.',
        'Acuerdos y compromisos finales.',
      ],
      desarrolloTemas: [
        {
          numero: 1,
          titulo: 'Aprobación de la agenda y verificación de quórum',
          desarrollo: 'Se comprobó el quórum reglamentario y se aprobó por consenso la agenda de trabajo sin novedades.',
        },
        {
          numero: 2,
          titulo: 'Revisión de temas centrales y prioridades operativas',
          desarrollo: 'Se debatieron las acciones estratégicas institucionales garantizando la alineación con las metas formativas de Elyon Yireh.',
        },
      ],
      matrizCompromisos: [
        {
          numero: 1,
          compromisoAccion: 'Implementar el seguimiento a los planes de mejoramiento.',
          responsable: 'Comité de Calidad',
          fechaLimite: '30/09/2026',
        },
      ],
      pieConstancia: 'En constancia de lo actuado, firman los presentes:',
      fechaCreacion: new Date().toISOString(),
    };

    setActa(newActa);
    setShowRecorder(true);
    showToast('info', 'Nueva acta preparada. Puedes grabar o ingresar los datos.');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/90 text-neutral-900 font-sans selection:bg-blue-200">
      {/* =======================================================================
          TOP INSTITUTIONAL NAVBAR
          Includes Authorship: "Desarrollado por Yesith Carvajalino"
          ======================================================================= */}
      <header
        id="app-main-navbar"
        className="no-print sticky top-0 z-40 bg-[#1e3a8a] text-white shadow-md border-b border-blue-950"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
          {/* Logo & Brand Name */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="h-10 sm:h-11 px-2 py-0.5 rounded-xl bg-white shadow-xs flex items-center justify-center shrink-0 border border-white/20">
              <ElyonLogo
                id="navbar-elyon-logo"
                className="h-full w-auto max-w-[120px] object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-tight truncate font-sans">
                  Gestión de Actas
                </span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#76b82a] text-white">
                  EY-FO 55
                </span>
              </div>
              <p className="text-[11px] text-blue-200 truncate hidden md:block">
                INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH
              </p>
            </div>
          </div>

          {/* Center/Right: Visible Author Credit & Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Open on Mobile / QR Code Button */}
            <button
              type="button"
              id="open-mobile-qr-btn"
              onClick={() => setIsMobileModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
              title="Abrir en el celular con código QR"
            >
              <QrCode className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Ver en Celular</span>
              <span className="sm:hidden">Móvil</span>
            </button>

            {/* Explicit Author Credit Header Badge (Visible on Mobile & Desktop) */}
            <div
              id="header-author-badge"
              className="bg-white/10 hover:bg-white/15 border border-white/20 px-2.5 py-1 rounded-lg text-right flex flex-col"
            >
              <span className="text-[9px] uppercase tracking-wider text-amber-300 font-semibold leading-none">
                Autoría Oficial
              </span>
              <span className="text-[11px] sm:text-xs font-bold text-white leading-tight">
                Desarrollado por Yesith Carvajalino
              </span>
            </div>

            {/* PWA Install Button for mobile/desktop */}
            {installPrompt && !isInstalled && (
              <button
                type="button"
                id="pwa-install-nav-btn"
                onClick={handleInstallPWA}
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shadow-xs cursor-pointer transition-all"
                title="Instalar en tu teléfono o computadora"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Instalar App</span>
              </button>
            )}

            {/* New Recording / Open Recorder toggle */}
            <button
              type="button"
              id="toggle-recorder-btn"
              onClick={() => setShowRecorder((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold shadow-xs transition-all cursor-pointer ${
                showRecorder
                  ? 'bg-amber-400 text-neutral-900 hover:bg-amber-300'
                  : 'bg-white text-[#1e3a8a] hover:bg-neutral-100'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>{showRecorder ? 'Ocultar Grabador' : 'Grabar Reunión'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-3 sm:px-6 py-6 space-y-6">
        {/* Floating Notification Toast */}
        {notification && (
          <div
            id="app-notification-toast"
            className={`no-print p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-3 shadow-lg transition-all animate-in fade-in slide-in-from-top-2 ${
              notification.type === 'success'
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : notification.type === 'error'
                  ? 'bg-red-50 border-red-300 text-red-900'
                  : 'bg-blue-50 border-blue-300 text-blue-900'
            }`}
          >
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              <span>{notification.message}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotification(null)}
              className="text-neutral-500 hover:text-neutral-800 text-xs font-bold cursor-pointer"
            >
              Cerrar
            </button>
          </div>
        )}

        {/* Action Header Banner (Templates & Recording Access) */}
        <div
          id="app-sub-banner"
          className="no-print bg-white rounded-2xl border border-neutral-200 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-[#1e3a8a]">
              Generador Oficial de Actas · Elyon Yireh
            </h2>
            <p className="text-xs text-neutral-600 mt-0.5">
              Cumple estrictamente con los 5 apartados de la plantilla institucional, exportación en Word (.docx) y PDF.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              id="banner-mobile-qr-btn"
              onClick={() => setIsMobileModalOpen(true)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-[#1e3a8a] border border-blue-200 text-xs font-bold cursor-pointer transition-colors"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#1e3a8a]" />
              <span>Abrir en Celular (QR)</span>
            </button>

            <button
              type="button"
              id="load-sample-template-btn"
              onClick={handleLoadOfficialSample}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold cursor-pointer transition-colors"
            >
              <FileText className="w-3.5 h-3.5 text-[#1e3a8a]" />
              <span>Cargar Plantilla Ejemplo</span>
            </button>

            <button
              type="button"
              id="create-new-acta-btn"
              onClick={handleCreateNewBlank}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-neutral-900 hover:bg-black text-white text-xs font-bold cursor-pointer transition-colors shadow-xs"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Nueva Sesión</span>
            </button>
          </div>
        </div>

        {/* Audio Recording / Upload Module (Collapsible or directly accessible) */}
        {showRecorder && (
          <div className="no-print">
            <AudioRecorder
              onGenerateWithAI={handleGenerateWithAI}
              isProcessing={isProcessingAI}
            />
          </div>
        )}

        {/* Official Document Sheet & Export Controls */}
        <div id="acta-view-wrapper">
          <ActaDocumentView
            acta={acta}
            onEdit={() => setIsEditModalOpen(true)}
          />
        </div>
      </main>

      {/* Interactive Editor Modal */}
      {isEditModalOpen && (
        <ActaEditorModal
          acta={acta}
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onSave={(updated) => {
            setActa(updated);
            showToast('success', 'Acta actualizada con los nuevos cambios.');
          }}
        />
      )}

      {/* Mobile QR & Link Modal */}
      <MobileModal
        isOpen={isMobileModalOpen}
        onClose={() => setIsMobileModalOpen(false)}
      />

      {/* =======================================================================
          OFFICIAL FOOTER (MANDATORY AUTHORSHIP & BRANDING)
          "Desarrollado por Yesith Carvajalino"
          ======================================================================= */}
      <footer
        id="app-main-footer"
        className="no-print bg-white border-t border-neutral-200 py-6 mt-12 text-center text-xs text-neutral-600"
      >
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-left">
            <div className="h-11 px-2.5 py-0.5 rounded-lg bg-neutral-50 border border-neutral-200 flex items-center justify-center">
              <ElyonLogo
                id="footer-elyon-logo"
                className="h-full w-auto max-w-[125px] object-contain"
              />
            </div>
            <div>
              <p className="font-bold text-[#1e3a8a] text-xs">
                INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH
              </p>
              <p className="text-[11px] text-[#76b82a] font-semibold italic">
                "Tu proyecto de Universidad"
              </p>
            </div>
          </div>

          {/* Definite Authorship Notice */}
          <div
            id="footer-author-credit"
            className="flex items-center gap-2 bg-blue-50/80 px-4 py-2 rounded-xl border border-blue-100"
          >
            <span className="w-2 h-2 rounded-full bg-[#1e3a8a]" />
            <span className="font-semibold text-neutral-800 text-xs">
              Desarrollado por <span className="text-[#1e3a8a] font-extrabold">Yesith Carvajalino</span>
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
