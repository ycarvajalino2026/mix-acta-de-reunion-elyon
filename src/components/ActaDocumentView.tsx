/**
 * =======================================================================
 * VISTA OFICIAL DE DOCUMENTO DE ACTA - PLANTILLA ELYON YIREH
 * "Tu proyecto de Universidad"
 * 
 * Estructura estricta:
 * - Membrete Institucional
 * - Encabezado (Fecha, Horario, Lugar, Estado, Objetivo)
 * - 1. Asistentes y Participantes
 * - 2. Orden del Día / Agenda
 * - 3. Desarrollo de Temas Tratados
 * - 4. Matriz de Compromisos y Responsabilidades
 * - 5. Bloque Oficial de Firmas
 * 
 * Autoría: Desarrollado por Yesith Carvajalino
 * =======================================================================
 */

import React, { useState } from 'react';
import {
  FileDown,
  Printer,
  Edit3,
  Copy,
  Check,
  Share2,
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  Target,
  Users,
  ListOrdered,
  FileText,
  ClipboardList,
  PenTool,
} from 'lucide-react';
import { ActaOficial } from '../types';
import { InstitutionalHeader } from './InstitutionalHeader';
import { generateDocxBlob } from '../utils/docxExport';

interface ActaDocumentViewProps {
  acta: ActaOficial;
  onEdit: () => void;
}

export const ActaDocumentView: React.FC<ActaDocumentViewProps> = ({
  acta,
  onEdit,
}) => {
  const [copied, setCopied] = useState(false);
  const [isExportingDocx, setIsExportingDocx] = useState(false);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadWord = async () => {
    try {
      setIsExportingDocx(true);
      const blob = await generateDocxBlob(acta);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Acta_Elyon_Yireh_${acta.encabezado.numeroActa.replace(/\s+/g, '_')}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Error generando archivo Word:', err);
      alert('Hubo un error al generar el archivo Word (.docx).');
    } finally {
      setIsExportingDocx(false);
    }
  };

  const handleCopyText = () => {
    let text = `INSTITUCIÓN DE EDUCACIÓN PARA EL TRABAJO Y DESARROLLO HUMANO ELYON YIREH\n"Tu proyecto de Universidad"\n`;
    text += `ACTA DE REUNIÓN N° ${acta.encabezado.numeroActa}\n\n`;
    text += `FECHA: ${acta.encabezado.fecha} | HORARIO: ${acta.encabezado.horario} | LUGAR: ${acta.encabezado.lugar} | ESTADO: ${acta.encabezado.estado}\n`;
    text += `OBJETIVO: ${acta.encabezado.objetivo}\n\n`;

    text += `1. ASISTENTES Y PARTICIPANTES\n`;
    acta.asistentes.forEach((a, idx) => {
      text += `${idx + 1}. ${a.nombreCompleto} - ${a.cargoRol}\n`;
    });
    text += `\n2. ORDEN DEL DÍA / AGENDA\n`;
    acta.ordenDelDia.forEach((item, idx) => {
      text += `${idx + 1}. ${item}\n`;
    });
    text += `\n3. DESARROLLO DE TEMAS TRATADOS\n`;
    acta.desarrolloTemas.forEach((tema, idx) => {
      text += `3.${idx + 1}. ${tema.titulo}\n${tema.desarrollo}\n\n`;
    });
    text += `4. MATRIZ DE COMPROMISOS Y RESPONSABILIDADES\n`;
    acta.matrizCompromisos.forEach((item, idx) => {
      text += `${idx + 1}. [${item.responsable}] ${item.compromisoAccion} (Límite: ${item.fechaLimite})\n`;
    });
    text += `\n5. BLOQUE OFICIAL DE FIRMAS\n${acta.pieConstancia}\n`;
    acta.asistentes.forEach((a) => {
      text += `_____________________\n${a.nombreCompleto}\n${a.cargoRol}\n\n`;
    });
    text += `\nDocumento oficial institucional. Desarrollado por Yesith Carvajalino`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Top Action Toolbar (Hidden during print) */}
      <div
        id="acta-actions-toolbar"
        className="no-print bg-white rounded-xl border border-neutral-200 p-3 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2 text-xs font-semibold text-neutral-800">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
          <span>Acta N° {acta.encabezado.numeroActa}</span>
          <span className="text-neutral-400">•</span>
          <span className="text-neutral-500 font-normal">Estado: Aprobada</span>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            id="edit-acta-btn"
            onClick={onEdit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-medium transition-colors cursor-pointer"
            title="Modificar campos del acta"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#1e3a8a]" />
            <span>Editar</span>
          </button>

          <button
            type="button"
            id="copy-acta-text-btn"
            onClick={handleCopyText}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-medium transition-colors cursor-pointer"
            title="Copiar texto formal"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Copiado</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar</span>
              </>
            )}
          </button>

          <button
            type="button"
            id="print-pdf-acta-btn"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-black text-white text-xs font-medium transition-colors shadow-xs cursor-pointer"
            title="Exportar a PDF o Imprimir"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Exportar PDF / Imprimir</span>
          </button>

          <button
            type="button"
            id="download-word-acta-btn"
            onClick={handleDownloadWord}
            disabled={isExportingDocx}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1e3a8a] hover:bg-[#172554] text-white text-xs font-medium transition-colors shadow-xs cursor-pointer"
            title="Descargar archivo en formato Word oficial .docx"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>{isExportingDocx ? 'Generando Word...' : 'Descargar Word (.docx)'}</span>
          </button>
        </div>
      </div>

      {/* Main Printable Document Sheet (Letterhead / Hoja A4 / Carta) */}
      <div
        id="official-acta-paper"
        className="bg-white rounded-2xl border border-neutral-200 shadow-md p-6 sm:p-10 md:p-12 max-w-4xl mx-auto w-full text-neutral-900 font-sans print:shadow-none print:border-0 print:p-0"
      >
        {/* MEMBRETE INSTITUCIONAL EXACTO (Formato de Reuniones: Logo | FORMATO DE REUNIONES | EY-FO 55 version: 04 23/09/2025) */}
        <InstitutionalHeader
          numeroActa={acta.encabezado.numeroActa}
          codigoFormato={acta.codigoFormato || 'EY-FO 55'}
          version={acta.versionFormato || 'version: 04'}
          fechaVersion={acta.fechaVersionFormato || '23/09/2025'}
        />

        {/* ENCABEZADO: FECHA, HORARIO, LUGAR, ESTADO, OBJETIVO */}
        <div className="mb-6 border border-neutral-300 rounded-xl overflow-hidden shadow-2xs">
          <div className="grid grid-cols-2 sm:grid-cols-4 bg-neutral-50/90 border-b border-neutral-300 text-xs">
            <div className="p-3 border-r border-b sm:border-b-0 border-neutral-300">
              <span className="block text-[10px] uppercase font-bold text-[#1e3a8a] mb-0.5 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-[#1e3a8a]" /> Fecha:
              </span>
              <span className="font-semibold text-neutral-800">{acta.encabezado.fecha}</span>
            </div>

            <div className="p-3 border-b sm:border-b-0 sm:border-r border-neutral-300">
              <span className="block text-[10px] uppercase font-bold text-[#1e3a8a] mb-0.5 flex items-center gap-1">
                <Clock className="w-3 h-3 text-[#1e3a8a]" /> Horario:
              </span>
              <span className="font-semibold text-neutral-800">{acta.encabezado.horario}</span>
            </div>

            <div className="p-3 border-r border-neutral-300">
              <span className="block text-[10px] uppercase font-bold text-[#1e3a8a] mb-0.5 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-[#1e3a8a]" /> Lugar:
              </span>
              <span className="font-semibold text-neutral-800">{acta.encabezado.lugar}</span>
            </div>

            <div className="p-3">
              <span className="block text-[10px] uppercase font-bold text-[#1e3a8a] mb-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Estado:
              </span>
              <span className="inline-block px-2 py-0.5 text-[11px] font-bold text-emerald-800 bg-emerald-100 rounded-md">
                {acta.encabezado.estado}
              </span>
            </div>
          </div>

          <div className="p-3.5 bg-white text-xs">
            <span className="font-bold text-[#1e3a8a] uppercase text-[11px] tracking-wide block sm:inline mr-2">
              Objetivo de la Reunión:
            </span>
            <span className="text-neutral-700 leading-relaxed font-medium">
              {acta.encabezado.objetivo}
            </span>
          </div>
        </div>

        {/* 1. ASISTENTES Y PARTICIPANTES */}
        <section className="mb-7">
          <div className="flex items-center gap-2 pb-1.5 mb-2.5 border-b border-neutral-200">
            <Users className="w-4 h-4 text-[#1e3a8a]" />
            <h3 className="text-xs sm:text-sm font-bold text-[#1e3a8a] uppercase tracking-wide">
              1. Asistentes y Participantes
            </h3>
          </div>

          <div className="border border-neutral-300 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#1e3a8a] text-white">
                <tr>
                  <th className="py-2 px-3 font-semibold text-center w-12 border-r border-blue-900">
                    N°
                  </th>
                  <th className="py-2 px-4 font-semibold border-r border-blue-900">
                    Nombre Completo
                  </th>
                  <th className="py-2 px-4 font-semibold">
                    Cargo / Rol
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {acta.asistentes.map((asistente, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50/60'}>
                    <td className="py-2 px-3 text-center text-neutral-600 font-mono text-[11px] border-r border-neutral-200">
                      {asistente.numero || idx + 1}
                    </td>
                    <td className="py-2 px-4 font-semibold text-neutral-900 border-r border-neutral-200">
                      {asistente.nombreCompleto}
                    </td>
                    <td className="py-2 px-4 text-neutral-700">
                      {asistente.cargoRol}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 2. ORDEN DEL DÍA / AGENDA */}
        <section className="mb-7">
          <div className="flex items-center gap-2 pb-1.5 mb-2.5 border-b border-neutral-200">
            <ListOrdered className="w-4 h-4 text-[#1e3a8a]" />
            <h3 className="text-xs sm:text-sm font-bold text-[#1e3a8a] uppercase tracking-wide">
              2. Orden del Día / Agenda
            </h3>
          </div>

          <div className="bg-neutral-50/80 border border-neutral-200 rounded-lg p-3.5">
            <ol className="space-y-1.5 text-xs text-neutral-800">
              {acta.ordenDelDia.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="font-bold text-[#1e3a8a] shrink-0">{idx + 1}.</span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* 3. DESARROLLO DE TEMAS TRATADOS */}
        <section className="mb-7">
          <div className="flex items-center gap-2 pb-1.5 mb-2.5 border-b border-neutral-200">
            <FileText className="w-4 h-4 text-[#1e3a8a]" />
            <h3 className="text-xs sm:text-sm font-bold text-[#1e3a8a] uppercase tracking-wide">
              3. Desarrollo de Temas Tratados
            </h3>
          </div>

          <div className="space-y-4">
            {acta.desarrolloTemas.map((tema, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg border border-neutral-200 bg-white"
              >
                <h4 className="text-xs font-bold text-[#1e3a8a] mb-1.5">
                  3.{idx + 1}. {tema.titulo}
                </h4>
                <p className="text-xs text-neutral-700 leading-relaxed text-justify">
                  {tema.desarrollo}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. MATRIZ DE COMPROMISOS Y RESPONSABILIDADES */}
        <section className="mb-8">
          <div className="flex items-center gap-2 pb-1.5 mb-2.5 border-b border-neutral-200">
            <ClipboardList className="w-4 h-4 text-[#1e3a8a]" />
            <h3 className="text-xs sm:text-sm font-bold text-[#1e3a8a] uppercase tracking-wide">
              4. Matriz de Compromisos y Responsabilidades
            </h3>
          </div>

          <div className="border border-neutral-300 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-[#1e3a8a] text-white">
                <tr>
                  <th className="py-2 px-3 font-semibold text-center w-10 border-r border-blue-900">
                    N°
                  </th>
                  <th className="py-2 px-4 font-semibold border-r border-blue-900">
                    Compromiso / Acción
                  </th>
                  <th className="py-2 px-4 font-semibold border-r border-blue-900 w-44">
                    Responsable
                  </th>
                  <th className="py-2 px-3 font-semibold text-center w-28">
                    Fecha Límite
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {acta.matrizCompromisos.map((comp, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-neutral-50/60'}>
                    <td className="py-2.5 px-3 text-center text-neutral-600 font-mono text-[11px] border-r border-neutral-200">
                      {comp.numero || idx + 1}
                    </td>
                    <td className="py-2.5 px-4 text-neutral-900 border-r border-neutral-200 leading-relaxed">
                      {comp.compromisoAccion}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-neutral-800 border-r border-neutral-200">
                      {comp.responsable}
                    </td>
                    <td className="py-2.5 px-3 text-center text-neutral-700 font-mono text-[11px]">
                      {comp.fechaLimite}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 5. BLOQUE OFICIAL DE FIRMAS */}
        <section className="mb-4 page-break-inside-avoid">
          <div className="flex items-center gap-2 pb-1.5 mb-2.5 border-b border-neutral-200">
            <PenTool className="w-4 h-4 text-[#1e3a8a]" />
            <h3 className="text-xs sm:text-sm font-bold text-[#1e3a8a] uppercase tracking-wide">
              5. Bloque Oficial de Firmas
            </h3>
          </div>

          <p className="text-xs italic text-neutral-600 mb-8 font-medium">
            "{acta.pieConstancia || 'En constancia de lo actuado, firman los presentes:'}"
          </p>

          {/* Signature Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-y-10 gap-x-6">
            {acta.asistentes.map((asistente, idx) => (
              <div key={idx} className="flex flex-col items-center text-center">
                <div className="w-40 sm:w-48 border-b-2 border-neutral-700 mb-2" />
                <span className="text-xs font-bold text-neutral-900 leading-tight">
                  {asistente.nombreCompleto}
                </span>
                <span className="text-[11px] text-neutral-500 mt-0.5">
                  {asistente.cargoRol}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* Institutional Document Footer */}
        <div className="mt-12 pt-4 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between text-[10px] text-neutral-400 gap-2">
          <span>INSTITUCIÓN ELYON YIREH · Sistema Oficial de Actas</span>
          <span className="font-semibold text-neutral-500">
            Desarrollado por Yesith Carvajalino
          </span>
          <span>Página 1 de 1</span>
        </div>
      </div>
    </div>
  );
};
