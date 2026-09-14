/**
 * =======================================================================
 * MEMBRETE INSTITUCIONAL OFICIAL - ELYON YIREH
 * Formato de Reuniones Oficial (Código: EY-FO 55 | version: 04 | 23/09/2025)
 * 
 * Recreación idéntica según lineamientos de calidad institucional:
 * - Columna 1 (Izquierda): Logotipo oficial institucional con isotipo águila,
 *   ELYON YIREH y subtítulo "Tu proyecto de Universidad".
 * - Columna 2 (Centro): "FORMATO DE REUNIONES" centrado, en negrita y mayúsculas.
 * - Columna 3 (Derecha): Metadatos oficiales del formato (EY-FO 55, version: 04, 23/09/2025).
 * 
 * Desarrollado por Yesith Carvajalino
 * =======================================================================
 */

import React from 'react';
import { ElyonLogo } from './ElyonLogo';

interface InstitutionalHeaderProps {
  numeroActa?: string;
  codigoFormato?: string;
  version?: string;
  fechaVersion?: string;
}

export const InstitutionalHeader: React.FC<InstitutionalHeaderProps> = ({
  numeroActa,
  codigoFormato = 'EY-FO 55',
  version = 'version: 04',
  fechaVersion = '23/09/2025',
}) => {
  return (
    <header id="institutional-official-header" className="w-full mb-6">
      {/* Exact 3-column boxed header from Image 1 */}
      <div className="w-full border-2 border-black bg-white grid grid-cols-12 min-h-[95px] sm:min-h-[110px] items-stretch">
        
        {/* ===================================================================
            COLUMN 1 (LEFT, ~33%): LOGO ELYON YIREH (Image 2)
            =================================================================== */}
        <div className="col-span-4 p-1.5 sm:p-2.5 flex items-center justify-center border-r-2 border-black bg-white">
          <ElyonLogo
            id="header-elyon-logo"
            className="w-full max-h-[80px] sm:max-h-[92px] object-contain"
          />
        </div>

        {/* ===================================================================
            COLUMN 2 (CENTER, ~45%): "FORMATO DE REUNIONES" (Image 1)
            =================================================================== */}
        <div className="col-span-5 p-1.5 sm:p-3 flex flex-col items-center justify-center text-center border-r-2 border-black bg-white px-1 sm:px-2">
          <h1 className="text-xs sm:text-base md:text-lg lg:text-xl font-black tracking-tight text-black uppercase font-sans">
            FORMATO DE REUNIONES
          </h1>
          {numeroActa && (
            <span className="text-[10px] sm:text-xs font-bold text-neutral-700 font-mono mt-0.5 sm:mt-1">
              ACTA N° {numeroActa}
            </span>
          )}
        </div>

        {/* ===================================================================
            COLUMN 3 (RIGHT, ~22%): CÓDIGO Y VERSIÓN (Image 1)
            EY-FO 55
            version: 04
            23/09/2025
            =================================================================== */}
        <div className="col-span-3 p-1.5 sm:p-3.5 flex flex-col justify-center items-center sm:items-start text-center sm:text-left bg-white font-sans">
          <div className="text-[10px] sm:text-xs md:text-sm font-bold text-black leading-tight space-y-0.5 sm:space-y-1">
            <p className="tracking-wide">{codigoFormato}</p>
            <p className="tracking-wide font-semibold">{version}</p>
            <p className="tracking-wide">{fechaVersion}</p>
          </div>
        </div>
      </div>
    </header>
  );
};
