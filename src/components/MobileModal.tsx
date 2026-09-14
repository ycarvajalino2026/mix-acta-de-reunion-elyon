import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Smartphone, QrCode, Copy, Check, X, ExternalLink } from 'lucide-react';

interface MobileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileModal: React.FC<MobileModalProps> = ({ isOpen, onClose }) => {
  const [currentUrl, setCurrentUrl] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const url = window.location.href;
      setCurrentUrl(url);
      QRCode.toDataURL(url, {
        width: 260,
        margin: 2,
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      })
        .then((dataUri) => {
          setQrDataUrl(dataUri);
        })
        .catch((err) => {
          console.error('Error generating QR code:', err);
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      id="mobile-access-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 text-neutral-900 border border-neutral-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#1e3a8a] flex items-center justify-center">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900 leading-tight">
                Abrir en tu Celular
              </h3>
              <p className="text-[11px] text-neutral-500">
                Acceso móvil a Actas Elyon Yireh
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-4 flex flex-col items-center text-center space-y-4">
          {/* QR Code Container */}
          <div className="p-3 bg-white border-2 border-neutral-200 rounded-2xl shadow-inner flex items-center justify-center">
            {qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt="Código QR para abrir en celular"
                className="w-48 h-48 sm:w-56 sm:h-56 rounded-lg"
              />
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-neutral-400">
                <QrCode className="w-12 h-12 animate-pulse" />
              </div>
            )}
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-neutral-800">
              Escanea con la cámara de tu celular
            </p>
            <p className="text-[11px] text-neutral-500 max-w-xs mx-auto">
              Apunta la cámara de tu teléfono al código QR para abrir la app al instante sin escribir la URL.
            </p>
          </div>

          {/* Direct Link & Copy */}
          <div className="w-full bg-neutral-50 p-2.5 rounded-xl border border-neutral-200 flex items-center gap-2 text-left">
            <input
              type="text"
              readOnly
              value={currentUrl}
              className="bg-transparent text-[11px] font-mono text-neutral-700 flex-1 truncate outline-hidden select-all"
            />
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1e3a8a] hover:bg-blue-900 text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors shadow-2xs"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span>¡Copiado!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar</span>
                </>
              )}
            </button>
          </div>

          {/* Quick instructions & Google Cloud Security Notice */}
          <div className="w-full text-left bg-amber-50/80 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-950 space-y-1.5">
            <p className="font-bold text-amber-900 flex items-center gap-1">
              ⚠️ ¿Por qué pide acceso o no entra desde el celular?
            </p>
            <p className="text-neutral-700 leading-relaxed">
              Google Cloud protege este entorno de desarrollo. Para abrirlo en el celular:
            </p>
            <ul className="list-disc pl-4 space-y-1 text-neutral-700">
              <li>
                <strong>Opción A:</strong> Abre el enlace en el celular usando Google Chrome con tu misma cuenta de Google iniciada (<strong>ycarvajalino2026@gmail.com</strong>).
              </li>
              <li>
                <strong>Opción B (Enlace público):</strong> En la parte superior de esta pantalla en tu computadora, haz clic en el botón <strong>"Share" (Compartir)</strong> de Google AI Studio para crear un enlace 100% público que cualquiera puede abrir.
              </li>
            </ul>
          </div>

          <div className="w-full text-left bg-blue-50/60 border border-blue-100 rounded-xl p-3 text-[11px] text-blue-950 space-y-1">
            <p className="font-bold text-[#1e3a8a] flex items-center gap-1">
              📱 Cómo instalarla como App en el teléfono:
            </p>
            <p className="text-neutral-700">
              • <strong>Android</strong>: En Chrome presiona los tres puntos arriba a la derecha y selecciona <em>"Instalar aplicación"</em>.
            </p>
            <p className="text-neutral-700">
              • <strong>iPhone</strong>: En Safari presiona el botón de compartir y selecciona <em>"Agregar a pantalla de inicio"</em>.
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-neutral-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-semibold text-xs cursor-pointer"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
